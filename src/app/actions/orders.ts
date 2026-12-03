"use server";

import { MovementType, OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOrderStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateOrderStatus(form: FormData) {
  await requireOrderStaff();
  const id = z.string().parse(form.get("id")); const status = z.nativeEnum(OrderStatus).parse(form.get("status"));
  const note = z.string().trim().max(300).parse(form.get("note") || "تم تحديث حالة الطلب من لوحة الإدارة");
  await prisma.$transaction([prisma.order.update({ where: { id }, data: { status } }), prisma.orderStatusHistory.create({ data: { orderId: id, status, note } })]);
  revalidatePath("/admin/orders"); revalidatePath(`/admin/orders/${id}`); redirect(`/admin/orders/${id}?success=${encodeURIComponent("تم تحديث حالة الطلب")}`);
}

async function restoreAndDeleteOrder(id: string, actorId: string) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    for (const item of order.items) {
      if (!item.productId) continue;
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;
      await tx.product.update({ where: { id: product.id }, data: { stock: { increment: item.quantity } } });
      await tx.inventoryMovement.create({ data: { productId: product.id, actorId, previousQuantity: product.stock, newQuantity: product.stock + item.quantity, type: MovementType.ORDER_RESTORATION, note: `Order ${order.number} deleted` } });
    }
    await tx.order.delete({ where: { id } });
  });
}

export async function deleteOrder(form: FormData) {
  const staff = await requireOrderStaff();
  const id = z.string().parse(form.get("id"));
  await restoreAndDeleteOrder(id, staff.id);
  revalidatePath("/"); revalidatePath("/products"); revalidatePath("/admin/orders");
  redirect(`/admin/orders?success=${encodeURIComponent("تم حذف الطلب وإعادة الكمية للمخزون")}`);
}

export async function clearAllOrders() {
  const staff = await requireOrderStaff();
  const orders = await prisma.order.findMany({ select: { id: true } });
  for (const order of orders) await restoreAndDeleteOrder(order.id, staff.id);
  revalidatePath("/"); revalidatePath("/products"); revalidatePath("/admin/orders");
  redirect(`/admin/orders?success=${encodeURIComponent("تم حذف كل طلبات التجربة وإعادة الكميات للمخزون")}`);
}

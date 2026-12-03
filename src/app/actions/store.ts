"use server";

import { ProductStatus, Storefront } from "@prisma/client";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getCartWhere, getOrCreateCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

export async function addToCart(form: FormData) {
  const storefront = form.get("storefront") === Storefront.IM_ACCESSORIES ? Storefront.IM_ACCESSORIES : Storefront.GLOWY;
  const productId = z.string().parse(form.get("productId")); const quantity = z.coerce.number().int().min(1).max(50).parse(form.get("quantity") ?? 1);
  const product = await prisma.product.findFirst({ where: { id: productId, status: ProductStatus.ACTIVE } }); if (!product || product.stock < quantity) redirect("/products?error=Product%20is%20unavailable");
  const cart = await getOrCreateCart(storefront);
  const item = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId } }); const next = (item?.quantity ?? 0) + quantity;
  if (next > product.stock) redirect("/products?error=Requested%20quantity%20exceeds%20stock");
  if (item) await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: next } }); else await prisma.cartItem.create({ data: { cartId: cart.id, productId, quantity } });
  const cartPath = storefront === Storefront.IM_ACCESSORIES ? "/im/cart" : "/cart";
  revalidatePath(cartPath); redirect(cartPath);
}
export async function updateCart(form: FormData) { const storefront = form.get("storefront") === Storefront.IM_ACCESSORIES ? Storefront.IM_ACCESSORIES : Storefront.GLOWY; const cartPath = storefront === Storefront.IM_ACCESSORIES ? "/im/cart" : "/cart"; const where = await getCartWhere(storefront); if (!where) redirect(cartPath); const id = z.string().parse(form.get("id")); const quantity = z.coerce.number().int().min(0).parse(form.get("quantity")); const item = await prisma.cartItem.findFirstOrThrow({ where: { id, cart: where }, include: { product: true } }); if (quantity === 0) await prisma.cartItem.delete({ where: { id } }); else { if (quantity > item.product.stock) redirect(`${cartPath}?error=Quantity%20exceeds%20available%20stock`); await prisma.cartItem.update({ where: { id }, data: { quantity } }); } revalidatePath(cartPath); }
const normalizeDigits = (value: unknown) => String(value ?? "").replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).trim();
const checkoutSchema = z.object({
  name: z.preprocess(normalizeDigits, z.string().min(2, "اكتب الاسم بالكامل.")),
  phone: z.preprocess((value) => normalizeDigits(value).replace(/[\s()-]/g, ""), z.string().regex(/^(?:\+20|0020|0)?1[0-25][0-9]{8}$/, "اكتب رقم موبايل مصري صحيح، مثل 01234567890.")),
  email: z.preprocess((value) => String(value ?? "").trim(), z.union([z.literal(""), z.string().email("اكتب بريدًا إلكترونيًا صحيحًا أو اتركه فارغًا.")])),
  governorate: z.preprocess(normalizeDigits, z.string().min(2, "اكتب المحافظة.")),
  city: z.preprocess(normalizeDigits, z.string().min(2, "اكتب المدينة أو المنطقة.")),
  address: z.preprocess(normalizeDigits, z.string().min(8, "اكتب العنوان بالتفصيل (8 حروف على الأقل).")),
  notes: z.preprocess((value) => String(value ?? "").trim(), z.string().max(500, "الملاحظات يجب ألا تزيد عن 500 حرف.")),
});
export async function checkout(form: FormData) {
  const storefront = form.get("storefront") === Storefront.IM_ACCESSORIES ? Storefront.IM_ACCESSORIES : Storefront.GLOWY; const cartPath = storefront === Storefront.IM_ACCESSORIES ? "/im/cart" : "/cart"; const checkoutPath = storefront === Storefront.IM_ACCESSORIES ? "/im/checkout" : "/checkout"; const s = await getSession(); const cartWhere = await getCartWhere(storefront); if (!cartWhere) redirect(cartPath); const parsed = checkoutSchema.safeParse(Object.fromEntries(form)); if (!parsed.success) redirect(`${checkoutPath}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "راجعي بيانات التوصيل ثم حاولي مرة أخرى.")}`);
  const [cart, settings] = await Promise.all([prisma.cart.findUnique({ where: cartWhere, include: { items: { include: { product: true } } } }), prisma.storeSettings.findUnique({ where: { id: "main" } })]); if (!cart?.items.length) redirect(cartPath);
  const order = await prisma.$transaction(async (tx) => {
    let subtotal = 0; for (const item of cart.items) { const product = await tx.product.findFirst({ where: { id: item.productId, status: ProductStatus.ACTIVE } }); if (!product || product.stock < item.quantity) throw new Error(`Insufficient stock for ${item.product.nameEn}`); const price = Number(product.salePrice ?? product.price); subtotal += price * item.quantity; await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: item.quantity } } }); await tx.inventoryMovement.create({ data: { productId: product.id, actorId: s?.id, previousQuantity: product.stock, newQuantity: product.stock - item.quantity, type: "ORDER_RESERVATION", note: "Order checkout" } }); }
    const shippingFee = settings?.freeShippingThreshold && subtotal >= Number(settings.freeShippingThreshold) ? 0 : Number(settings?.shippingFee ?? 75); const number = `${storefront === Storefront.IM_ACCESSORIES ? "IMA" : "GLW"}-${Date.now().toString().slice(-8)}`; const o = await tx.order.create({ data: { number, accessToken: randomBytes(24).toString("hex"), storefront, userId: s?.id, customerName: parsed.data.name, phone: parsed.data.phone, email: parsed.data.email || null, governorate: parsed.data.governorate, city: parsed.data.city, address: parsed.data.address, notes: parsed.data.notes || null, paymentMethod: "Cash on delivery", shippingMethod: "Standard delivery", subtotal, shippingFee, total: subtotal + shippingFee, items: { create: cart.items.map((i) => ({ productId: i.productId, productName: i.product.nameEn, sku: i.product.sku, unitPrice: i.product.salePrice ?? i.product.price, quantity: i.quantity })) }, history: { create: { status: "PENDING_CONFIRMATION", note: "Order created" } } } }); await tx.cartItem.deleteMany({ where: { cartId: cart.id } }); return o;
  });
  revalidatePath("/"); revalidatePath("/products"); redirect(`/orders/${order.number}?token=${order.accessToken}`);
}

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Storefront } from "@prisma/client";

const guestCartCookie = (storefront: Storefront) => storefront === Storefront.IM_ACCESSORIES ? "im_guest_cart" : "glowy_guest_cart";

export async function getCartWhere(storefront: Storefront = Storefront.GLOWY) {
  const session = await getSession();
  if (session) return { userId: session.id, storefront };
  const token = (await cookies()).get(guestCartCookie(storefront))?.value;
  return token ? { guestToken: token, storefront } : null;
}

export async function getOrCreateCart(storefront: Storefront = Storefront.GLOWY) {
  const session = await getSession();
  if (session) return prisma.cart.upsert({ where: { userId: session.id }, update: { storefront }, create: { userId: session.id, storefront } });
  const store = await cookies();
  let token = store.get(guestCartCookie(storefront))?.value;
  if (!token) {
    token = randomBytes(24).toString("hex");
    store.set(guestCartCookie(storefront), token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return prisma.cart.upsert({ where: { guestToken: token }, update: { storefront }, create: { guestToken: token, storefront } });
}

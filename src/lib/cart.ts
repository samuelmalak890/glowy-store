import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const guestCartCookie = "glowy_guest_cart";

export async function getCartWhere() {
  const session = await getSession();
  if (session) return { userId: session.id };
  const token = (await cookies()).get(guestCartCookie)?.value;
  return token ? { guestToken: token } : null;
}

export async function getOrCreateCart() {
  const session = await getSession();
  if (session) return prisma.cart.upsert({ where: { userId: session.id }, update: {}, create: { userId: session.id } });
  const store = await cookies();
  let token = store.get(guestCartCookie)?.value;
  if (!token) {
    token = randomBytes(24).toString("hex");
    store.set(guestCartCookie, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return prisma.cart.upsert({ where: { guestToken: token }, update: {}, create: { guestToken: token } });
}

"use server";

import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, endSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const credentials = z.object({ email: z.string().email(), password: z.string().min(8), name: z.string().trim().min(2).max(100).optional() });
export async function register(form: FormData) {
  redirect("/login?error=Customer%20accounts%20are%20not%20available.");
}
export async function login(form: FormData) {
  const parsed = credentials.pick({ email: true, password: true }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/login?error=Invalid%20email%20or%20password.");
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || user.role === Role.CUSTOMER || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) redirect("/login?error=Admin%20email%20or%20password%20is%20incorrect.");
  await createSession({ id: user.id, role: user.role, name: user.name });
  const next = form.get("next")?.toString();
  redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin");
}
export async function logout() { await endSession(); redirect("/"); }

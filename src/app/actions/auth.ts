"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSessionToken, setSessionCookie, clearSessionCookie } from "@/lib/session";
import type { SystemRoleValue } from "@/lib/constants";

export async function loginAction(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const employee = await prisma.employee.findUnique({ where: { email } });
  if (!employee || employee.employmentStatus === "INACTIVE") {
    return { error: "Invalid email or password." };
  }

  const valid = await verifyPassword(password, employee.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  const token = await createSessionToken({
    sub: employee.id,
    name: employee.name,
    email: employee.email,
    role: employee.systemAccessRole as SystemRoleValue,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}

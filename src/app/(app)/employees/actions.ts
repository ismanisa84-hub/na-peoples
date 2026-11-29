"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canManageUsers } from "@/lib/rbac";
import { employeeSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import type { ActionState } from "@/components/forms/EntityForm";

function readForm(formData: FormData) {
  return employeeSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    employeeNo: formData.get("employeeNo"),
    contactNo: formData.get("contactNo"),
    employmentType: formData.get("employmentType"),
    employmentStatus: formData.get("employmentStatus") || "ACTIVE",
    joiningDate: formData.get("joiningDate"),
    systemAccessRole: formData.get("systemAccessRole") || "EMPLOYEE",
    password: formData.get("password"),
  });
}

export async function createEmployee(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to create an employee." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  if (!parsed.data.password || parsed.data.password.length < 8) {
    return { error: "A password of at least 8 characters is required for a new employee." };
  }
  // Only a Super Admin may grant elevated system roles (anyone else creating
  // an employee can only create plain Employee accounts).
  if (parsed.data.systemAccessRole !== "EMPLOYEE" && !canManageUsers(session.role)) {
    return { error: "Only a Super Admin can assign a system access role above Employee." };
  }

  const employeeNo = parsed.data.employeeNo ?? (await nextCode("employee"));
  const passwordHash = await hashPassword(parsed.data.password);

  await prisma.employee.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      employeeNo,
      contactNo: parsed.data.contactNo,
      employmentType: parsed.data.employmentType,
      employmentStatus: parsed.data.employmentStatus,
      joiningDate: parsed.data.joiningDate ? new Date(parsed.data.joiningDate) : undefined,
      systemAccessRole: parsed.data.systemAccessRole,
      passwordHash,
    },
  });

  revalidatePath("/employees");
  redirect("/employees");
}

export async function updateEmployee(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to edit this employee." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  if (parsed.data.systemAccessRole !== "EMPLOYEE" && !canManageUsers(session.role)) {
    return { error: "Only a Super Admin can assign a system access role above Employee." };
  }

  const passwordHash = parsed.data.password && parsed.data.password.length >= 8
    ? await hashPassword(parsed.data.password)
    : undefined;
  if (parsed.data.password && parsed.data.password.length < 8) {
    return { error: "The new password must be at least 8 characters." };
  }

  await prisma.employee.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      contactNo: parsed.data.contactNo,
      employmentType: parsed.data.employmentType,
      employmentStatus: parsed.data.employmentStatus,
      joiningDate: parsed.data.joiningDate ? new Date(parsed.data.joiningDate) : undefined,
      systemAccessRole: parsed.data.systemAccessRole,
      ...(passwordHash ? { passwordHash } : {}),
    },
  });

  revalidatePath("/employees");
  redirect("/employees");
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { departmentSchema } from "@/lib/validators";
import type { ActionState } from "@/components/forms/EntityForm";

function readForm(formData: FormData) {
  return departmentSchema.safeParse({
    name: formData.get("name"),
    companyId: formData.get("companyId"),
    purpose: formData.get("purpose"),
    objectives: formData.get("objectives"),
    functions: formData.get("functions"),
    responsibilities: formData.get("responsibilities"),
    reportingStructure: formData.get("reportingStructure"),
    internalRelationships: formData.get("internalRelationships"),
    externalRelationships: formData.get("externalRelationships"),
    effectiveDate: formData.get("effectiveDate"),
    status: formData.get("status") || "ACTIVE",
  });
}

export async function createDepartment(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to create a department." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const code = await nextCode("department");
  await prisma.department.create({
    data: { ...parsed.data, code, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/departments");
  redirect("/departments");
}

export async function updateDepartment(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to edit this department." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  await prisma.department.update({
    where: { id },
    data: { ...parsed.data, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/departments");
  redirect("/departments");
}

export async function archiveDepartment(id: string): Promise<void> {
  const session = await requireSession();
  if (!canArchiveMasters(session.role)) throw new Error("You do not have permission to archive this department.");

  await prisma.department.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidatePath("/departments");
  redirect("/departments");
}

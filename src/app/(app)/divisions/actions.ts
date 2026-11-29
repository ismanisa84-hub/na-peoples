"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { divisionSchema } from "@/lib/validators";
import type { ActionState } from "@/components/forms/EntityForm";

function readForm(formData: FormData) {
  return divisionSchema.safeParse({
    name: formData.get("name"),
    departmentId: formData.get("departmentId"),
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

async function resolveCompanyId(departmentId: string): Promise<string> {
  const department = await prisma.department.findUnique({ where: { id: departmentId } });
  if (!department) throw new Error("Selected department no longer exists.");
  return department.companyId;
}

export async function createDivision(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to create a division." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const companyId = await resolveCompanyId(parsed.data.departmentId);
  const code = await nextCode("division");
  await prisma.division.create({
    data: { ...parsed.data, companyId, code, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/divisions");
  redirect("/divisions");
}

export async function updateDivision(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to edit this division." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const companyId = await resolveCompanyId(parsed.data.departmentId);
  await prisma.division.update({
    where: { id },
    data: { ...parsed.data, companyId, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/divisions");
  redirect("/divisions");
}

export async function archiveDivision(id: string): Promise<void> {
  const session = await requireSession();
  if (!canArchiveMasters(session.role)) throw new Error("You do not have permission to archive this division.");

  await prisma.division.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidatePath("/divisions");
  redirect("/divisions");
}

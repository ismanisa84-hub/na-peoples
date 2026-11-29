"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { unitSchema } from "@/lib/validators";
import type { ActionState } from "@/components/forms/EntityForm";

function readForm(formData: FormData) {
  return unitSchema.safeParse({
    name: formData.get("name"),
    divisionId: formData.get("divisionId"),
    purpose: formData.get("purpose"),
    objectives: formData.get("objectives"),
    functions: formData.get("functions"),
    responsibilities: formData.get("responsibilities"),
    reportingStructure: formData.get("reportingStructure"),
    effectiveDate: formData.get("effectiveDate"),
    status: formData.get("status") || "ACTIVE",
  });
}

async function resolveParents(divisionId: string) {
  const division = await prisma.division.findUnique({ where: { id: divisionId } });
  if (!division) throw new Error("Selected division no longer exists.");
  return { departmentId: division.departmentId, companyId: division.companyId };
}

export async function createUnit(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to create a unit." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const parents = await resolveParents(parsed.data.divisionId);
  const code = await nextCode("unit");
  await prisma.unit.create({
    data: { ...parsed.data, ...parents, code, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/units");
  redirect("/units");
}

export async function updateUnit(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to edit this unit." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const parents = await resolveParents(parsed.data.divisionId);
  await prisma.unit.update({
    where: { id },
    data: { ...parsed.data, ...parents, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/units");
  redirect("/units");
}

export async function archiveUnit(id: string): Promise<void> {
  const session = await requireSession();
  if (!canArchiveMasters(session.role)) throw new Error("You do not have permission to archive this unit.");

  await prisma.unit.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidatePath("/units");
  redirect("/units");
}

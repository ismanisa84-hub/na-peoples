"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { positionSchema } from "@/lib/validators";
import type { ActionState } from "@/components/forms/EntityForm";

function readForm(formData: FormData) {
  return positionSchema.safeParse({
    title: formData.get("title"),
    companyId: formData.get("companyId"),
    departmentId: formData.get("departmentId"),
    divisionId: formData.get("divisionId"),
    unitId: formData.get("unitId"),
    reportsToPositionId: formData.get("reportsToPositionId"),
    effectiveDate: formData.get("effectiveDate"),
    status: formData.get("status") || "ACTIVE",
  });
}

// A position attaches to the lowest level chosen (Unit > Division >
// Department > Company) — see the position-parent-ambiguity mitigation in
// the architecture proposal. Whichever is most specific wins; the levels
// above it are derived, never independently selected.
async function resolveParentChain(input: {
  companyId?: string;
  departmentId?: string;
  divisionId?: string;
  unitId?: string;
}) {
  if (input.unitId) {
    const unit = await prisma.unit.findUnique({ where: { id: input.unitId } });
    if (!unit) throw new Error("Selected unit no longer exists.");
    return { companyId: unit.companyId, departmentId: unit.departmentId, divisionId: unit.divisionId, unitId: unit.id };
  }
  if (input.divisionId) {
    const division = await prisma.division.findUnique({ where: { id: input.divisionId } });
    if (!division) throw new Error("Selected division no longer exists.");
    return { companyId: division.companyId, departmentId: division.departmentId, divisionId: division.id, unitId: null };
  }
  if (input.departmentId) {
    const department = await prisma.department.findUnique({ where: { id: input.departmentId } });
    if (!department) throw new Error("Selected department no longer exists.");
    return { companyId: department.companyId, departmentId: department.id, divisionId: null, unitId: null };
  }
  if (input.companyId) {
    return { companyId: input.companyId, departmentId: null, divisionId: null, unitId: null };
  }
  throw new Error("Select at least a Company for this position.");
}

export async function createPosition(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to create a position." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const { companyId, departmentId, divisionId, unitId, ...rest } = parsed.data;
  const chain = await resolveParentChain({ companyId, departmentId, divisionId, unitId });
  const code = await nextCode("position");

  await prisma.position.create({
    data: {
      ...rest,
      ...chain,
      code,
      isVacant: true,
      effectiveDate: new Date(rest.effectiveDate),
    },
  });

  revalidatePath("/positions");
  redirect("/positions");
}

export async function updatePosition(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) return { error: "You do not have permission to edit this position." };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  if (parsed.data.reportsToPositionId === id) {
    return { error: "A position cannot report to itself." };
  }

  const { companyId, departmentId, divisionId, unitId, ...rest } = parsed.data;
  const chain = await resolveParentChain({ companyId, departmentId, divisionId, unitId });
  const isVacant = formData.get("isVacant") !== "false";

  await prisma.position.update({
    where: { id },
    data: { ...rest, ...chain, isVacant, effectiveDate: new Date(rest.effectiveDate) },
  });

  revalidatePath("/positions");
  redirect("/positions");
}

export async function archivePosition(id: string): Promise<void> {
  const session = await requireSession();
  if (!canArchiveMasters(session.role)) throw new Error("You do not have permission to archive this position.");

  await prisma.position.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidatePath("/positions");
  redirect("/positions");
}

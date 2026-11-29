"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { nextCode } from "@/lib/codes";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { companySchema } from "@/lib/validators";
import type { ActionState } from "@/components/forms/EntityForm";

function readCompanyForm(formData: FormData) {
  return companySchema.safeParse({
    name: formData.get("name"),
    regNo: formData.get("regNo"),
    address: formData.get("address"),
    logoUrl: formData.get("logoUrl"),
    profile: formData.get("profile"),
    history: formData.get("history"),
    vision: formData.get("vision"),
    mission: formData.get("mission"),
    brandDna: formData.get("brandDna"),
    coreValues: formData.get("coreValues"),
    strategicDirection: formData.get("strategicDirection"),
    objectives: formData.get("objectives"),
    policies: formData.get("policies"),
    migRef: formData.get("migRef"),
    effectiveDate: formData.get("effectiveDate"),
    status: formData.get("status") || "ACTIVE",
  });
}

export async function createCompany(_prevState: ActionState | undefined, formData: FormData): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) {
    return { error: "You do not have permission to create a company." };
  }

  const parsed = readCompanyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const code = await nextCode("company");
  await prisma.company.create({
    data: { ...parsed.data, code, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/companies");
  redirect("/companies");
}

export async function updateCompany(
  id: string,
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) {
    return { error: "You do not have permission to edit this company." };
  }

  const parsed = readCompanyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.company.update({
    where: { id },
    data: { ...parsed.data, effectiveDate: new Date(parsed.data.effectiveDate) },
  });

  revalidatePath("/companies");
  redirect("/companies");
}

export async function archiveCompany(id: string): Promise<void> {
  const session = await requireSession();
  if (!canArchiveMasters(session.role)) {
    throw new Error("You do not have permission to archive this company.");
  }

  await prisma.company.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidatePath("/companies");
  redirect("/companies");
}

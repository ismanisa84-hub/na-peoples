import "server-only";
import { prisma } from "@/lib/prisma";

export interface Option {
  id: string;
  label: string;
}

export async function getCompanyOptions(): Promise<Option[]> {
  const rows = await prisma.company.findMany({
    where: { status: { not: "ARCHIVED" } },
    orderBy: { name: "asc" },
  });
  return rows.map((r) => ({ id: r.id, label: `${r.code} — ${r.name}` }));
}

export async function getDepartmentOptions(companyId?: string): Promise<Option[]> {
  const rows = await prisma.department.findMany({
    where: { status: { not: "ARCHIVED" }, ...(companyId ? { companyId } : {}) },
    orderBy: { name: "asc" },
  });
  return rows.map((r) => ({ id: r.id, label: `${r.code} — ${r.name}` }));
}

export async function getDivisionOptions(departmentId?: string): Promise<Option[]> {
  const rows = await prisma.division.findMany({
    where: { status: { not: "ARCHIVED" }, ...(departmentId ? { departmentId } : {}) },
    orderBy: { name: "asc" },
  });
  return rows.map((r) => ({ id: r.id, label: `${r.code} — ${r.name}` }));
}

export async function getUnitOptions(divisionId?: string): Promise<Option[]> {
  const rows = await prisma.unit.findMany({
    where: { status: { not: "ARCHIVED" }, ...(divisionId ? { divisionId } : {}) },
    orderBy: { name: "asc" },
  });
  return rows.map((r) => ({ id: r.id, label: `${r.code} — ${r.name}` }));
}

export async function getPositionOptions(excludeId?: string): Promise<Option[]> {
  const rows = await prisma.position.findMany({
    where: { status: { not: "ARCHIVED" }, ...(excludeId ? { id: { not: excludeId } } : {}) },
    orderBy: { title: "asc" },
  });
  return rows.map((r) => ({ id: r.id, label: `${r.code} — ${r.title}` }));
}

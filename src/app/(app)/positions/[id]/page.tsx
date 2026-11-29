import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { ArchiveButton } from "@/components/ArchiveButton";
import { STATUS_OPTIONS } from "@/lib/constants";
import {
  getCompanyOptions,
  getDepartmentOptions,
  getDivisionOptions,
  getUnitOptions,
  getPositionOptions,
} from "@/lib/data/options";
import { updatePosition, archivePosition } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));
const vacantOptions = [
  { id: "true", label: "Yes — Vacant" },
  { id: "false", label: "No — Occupied" },
];

export default async function EditPositionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/positions");

  const [position, companies, departments, divisions, units, reportsToOptions] = await Promise.all([
    prisma.position.findUnique({ where: { id } }),
    getCompanyOptions(),
    getDepartmentOptions(),
    getDivisionOptions(),
    getUnitOptions(),
    getPositionOptions(id),
  ]);
  if (!position) notFound();

  const fields: FieldConfig[] = [
    { kind: "text", name: "title", label: "Position Title", required: true, defaultValue: position.title },
    { kind: "select", name: "companyId", label: "Company", options: companies, required: true, defaultValue: position.companyId },
    {
      kind: "select",
      name: "departmentId",
      label: "Department (if this sits directly under a Department)",
      options: departments,
      placeholder: "— Not under a Department directly —",
      defaultValue: position.departmentId ?? "",
    },
    {
      kind: "select",
      name: "divisionId",
      label: "Division (if this sits directly under a Division)",
      options: divisions,
      placeholder: "— Not under a Division directly —",
      defaultValue: position.divisionId ?? "",
    },
    {
      kind: "select",
      name: "unitId",
      label: "Unit (if this sits under a Unit)",
      options: units,
      placeholder: "— Not under a Unit —",
      defaultValue: position.unitId ?? "",
    },
    {
      kind: "select",
      name: "reportsToPositionId",
      label: "Reports To",
      options: reportsToOptions,
      placeholder: "— No direct superior —",
      defaultValue: position.reportsToPositionId ?? "",
    },
    {
      kind: "select",
      name: "isVacant",
      label: "Vacancy",
      options: vacantOptions,
      required: true,
      defaultValue: String(position.isVacant),
    },
    {
      kind: "date",
      name: "effectiveDate",
      label: "Effective Date",
      required: true,
      defaultValue: position.effectiveDate.toISOString().slice(0, 10),
    },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: position.status },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={position.title} description={position.code} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updatePosition.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
      {canArchiveMasters(session.role) && position.status !== "ARCHIVED" ? (
        <ArchiveButton action={archivePosition.bind(null, id)} label="Archive Position" />
      ) : null}
    </div>
  );
}

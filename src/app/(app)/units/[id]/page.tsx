import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { ArchiveButton } from "@/components/ArchiveButton";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getDivisionOptions } from "@/lib/data/options";
import { updateUnit, archiveUnit } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function EditUnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/units");

  const [unit, divisions] = await Promise.all([
    prisma.unit.findUnique({ where: { id } }),
    getDivisionOptions(),
  ]);
  if (!unit) notFound();

  const fields: FieldConfig[] = [
    {
      kind: "select",
      name: "divisionId",
      label: "Parent Division",
      options: divisions,
      required: true,
      defaultValue: unit.divisionId,
    },
    { kind: "text", name: "name", label: "Unit Name", required: true, defaultValue: unit.name },
    {
      kind: "date",
      name: "effectiveDate",
      label: "Effective Date",
      required: true,
      defaultValue: unit.effectiveDate.toISOString().slice(0, 10),
    },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: unit.status },
    { kind: "textarea", name: "purpose", label: "Unit Purpose", defaultValue: unit.purpose ?? "" },
    { kind: "textarea", name: "objectives", label: "Unit Objectives", defaultValue: unit.objectives ?? "" },
    { kind: "textarea", name: "functions", label: "Unit Functions", defaultValue: unit.functions ?? "" },
    { kind: "textarea", name: "responsibilities", label: "Unit Responsibilities", defaultValue: unit.responsibilities ?? "" },
    { kind: "textarea", name: "reportingStructure", label: "Reporting Structure", defaultValue: unit.reportingStructure ?? "" },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={unit.name} description={unit.code} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updateUnit.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
      {canArchiveMasters(session.role) && unit.status !== "ARCHIVED" ? (
        <ArchiveButton action={archiveUnit.bind(null, id)} label="Archive Unit" />
      ) : null}
    </div>
  );
}

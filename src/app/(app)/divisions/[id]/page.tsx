import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { ArchiveButton } from "@/components/ArchiveButton";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getDepartmentOptions } from "@/lib/data/options";
import { updateDivision, archiveDivision } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function EditDivisionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/divisions");

  const [division, departments] = await Promise.all([
    prisma.division.findUnique({ where: { id } }),
    getDepartmentOptions(),
  ]);
  if (!division) notFound();

  const fields: FieldConfig[] = [
    {
      kind: "select",
      name: "departmentId",
      label: "Parent Department",
      options: departments,
      required: true,
      defaultValue: division.departmentId,
    },
    { kind: "text", name: "name", label: "Division Name", required: true, defaultValue: division.name },
    {
      kind: "date",
      name: "effectiveDate",
      label: "Effective Date",
      required: true,
      defaultValue: division.effectiveDate.toISOString().slice(0, 10),
    },
    {
      kind: "select",
      name: "status",
      label: "Status",
      options: statusOptions,
      required: true,
      defaultValue: division.status,
    },
    { kind: "textarea", name: "purpose", label: "Division Purpose", defaultValue: division.purpose ?? "" },
    { kind: "textarea", name: "objectives", label: "Division Objectives", defaultValue: division.objectives ?? "" },
    { kind: "textarea", name: "functions", label: "Division Functions", defaultValue: division.functions ?? "" },
    {
      kind: "textarea",
      name: "responsibilities",
      label: "Division Responsibilities",
      defaultValue: division.responsibilities ?? "",
    },
    {
      kind: "textarea",
      name: "reportingStructure",
      label: "Reporting Structure",
      defaultValue: division.reportingStructure ?? "",
    },
    {
      kind: "textarea",
      name: "internalRelationships",
      label: "Internal Work Relationships",
      defaultValue: division.internalRelationships ?? "",
    },
    {
      kind: "textarea",
      name: "externalRelationships",
      label: "External Work Relationships",
      defaultValue: division.externalRelationships ?? "",
    },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={division.name} description={division.code} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updateDivision.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
      {canArchiveMasters(session.role) && division.status !== "ARCHIVED" ? (
        <ArchiveButton action={archiveDivision.bind(null, id)} label="Archive Division" />
      ) : null}
    </div>
  );
}

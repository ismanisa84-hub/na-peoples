import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { ArchiveButton } from "@/components/ArchiveButton";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getCompanyOptions } from "@/lib/data/options";
import { updateDepartment, archiveDepartment } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function EditDepartmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/departments");

  const [department, companies] = await Promise.all([
    prisma.department.findUnique({ where: { id } }),
    getCompanyOptions(),
  ]);
  if (!department) notFound();

  const fields: FieldConfig[] = [
    {
      kind: "select",
      name: "companyId",
      label: "Parent Company",
      options: companies,
      required: true,
      defaultValue: department.companyId,
    },
    { kind: "text", name: "name", label: "Department Name", required: true, defaultValue: department.name },
    {
      kind: "date",
      name: "effectiveDate",
      label: "Effective Date",
      required: true,
      defaultValue: department.effectiveDate.toISOString().slice(0, 10),
    },
    {
      kind: "select",
      name: "status",
      label: "Status",
      options: statusOptions,
      required: true,
      defaultValue: department.status,
    },
    { kind: "textarea", name: "purpose", label: "Department Purpose", defaultValue: department.purpose ?? "" },
    { kind: "textarea", name: "objectives", label: "Department Objectives", defaultValue: department.objectives ?? "" },
    { kind: "textarea", name: "functions", label: "Department Functions", defaultValue: department.functions ?? "" },
    {
      kind: "textarea",
      name: "responsibilities",
      label: "Department Responsibilities",
      defaultValue: department.responsibilities ?? "",
    },
    {
      kind: "textarea",
      name: "reportingStructure",
      label: "Department Reporting Structure",
      defaultValue: department.reportingStructure ?? "",
    },
    {
      kind: "textarea",
      name: "internalRelationships",
      label: "Internal Work Relationships",
      defaultValue: department.internalRelationships ?? "",
    },
    {
      kind: "textarea",
      name: "externalRelationships",
      label: "External Work Relationships",
      defaultValue: department.externalRelationships ?? "",
    },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={department.name} description={department.code} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updateDepartment.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
      {canArchiveMasters(session.role) && department.status !== "ARCHIVED" ? (
        <ArchiveButton action={archiveDepartment.bind(null, id)} label="Archive Department" />
      ) : null}
    </div>
  );
}

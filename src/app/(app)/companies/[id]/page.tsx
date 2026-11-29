import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canArchiveMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { ArchiveButton } from "@/components/ArchiveButton";
import { STATUS_OPTIONS } from "@/lib/constants";
import { updateCompany, archiveCompany } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/companies");

  const company = await prisma.company.findUnique({ where: { id } });
  if (!company) notFound();

  const fields: FieldConfig[] = [
    { kind: "text", name: "name", label: "Company Name", required: true, defaultValue: company.name },
    { kind: "text", name: "regNo", label: "Registration Number", defaultValue: company.regNo ?? "" },
    { kind: "text", name: "address", label: "Company Address", defaultValue: company.address ?? "" },
    { kind: "text", name: "logoUrl", label: "Company Logo (URL)", defaultValue: company.logoUrl ?? "" },
    {
      kind: "date",
      name: "effectiveDate",
      label: "Effective Date",
      required: true,
      defaultValue: company.effectiveDate.toISOString().slice(0, 10),
    },
    {
      kind: "select",
      name: "status",
      label: "Status",
      options: statusOptions,
      required: true,
      defaultValue: company.status,
    },
    { kind: "textarea", name: "profile", label: "Company Profile", defaultValue: company.profile ?? "" },
    { kind: "textarea", name: "history", label: "Company History", defaultValue: company.history ?? "" },
    { kind: "textarea", name: "vision", label: "Vision", defaultValue: company.vision ?? "" },
    { kind: "textarea", name: "mission", label: "Mission", defaultValue: company.mission ?? "" },
    { kind: "textarea", name: "brandDna", label: "Brand DNA", defaultValue: company.brandDna ?? "" },
    { kind: "textarea", name: "coreValues", label: "Core Values", defaultValue: company.coreValues ?? "" },
    {
      kind: "textarea",
      name: "strategicDirection",
      label: "Strategic Direction",
      defaultValue: company.strategicDirection ?? "",
    },
    { kind: "textarea", name: "objectives", label: "Company Objectives", defaultValue: company.objectives ?? "" },
    { kind: "textarea", name: "policies", label: "Company Policies", defaultValue: company.policies ?? "" },
    { kind: "text", name: "migRef", label: "Company MIG", defaultValue: company.migRef ?? "" },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={company.name} description={company.code} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updateCompany.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
      {canArchiveMasters(session.role) && company.status !== "ARCHIVED" ? (
        <ArchiveButton action={archiveCompany.bind(null, id)} label="Archive Company" />
      ) : null}
    </div>
  );
}

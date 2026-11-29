import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { STATUS_OPTIONS } from "@/lib/constants";
import { createCompany } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

const fields: FieldConfig[] = [
  { kind: "text", name: "name", label: "Company Name", required: true },
  { kind: "text", name: "regNo", label: "Registration Number" },
  { kind: "text", name: "address", label: "Company Address" },
  { kind: "text", name: "logoUrl", label: "Company Logo (URL)" },
  { kind: "date", name: "effectiveDate", label: "Effective Date", required: true },
  { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: "ACTIVE" },
  { kind: "textarea", name: "profile", label: "Company Profile" },
  { kind: "textarea", name: "history", label: "Company History" },
  { kind: "textarea", name: "vision", label: "Vision" },
  { kind: "textarea", name: "mission", label: "Mission" },
  { kind: "textarea", name: "brandDna", label: "Brand DNA" },
  { kind: "textarea", name: "coreValues", label: "Core Values" },
  { kind: "textarea", name: "strategicDirection", label: "Strategic Direction" },
  { kind: "textarea", name: "objectives", label: "Company Objectives" },
  { kind: "textarea", name: "policies", label: "Company Policies" },
  { kind: "text", name: "migRef", label: "Company MIG" },
];

export default async function NewCompanyPage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/companies");

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Company" />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createCompany} fields={fields} submitLabel="Create Company" />
      </div>
    </div>
  );
}

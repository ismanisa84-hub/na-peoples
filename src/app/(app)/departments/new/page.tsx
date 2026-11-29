import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getCompanyOptions } from "@/lib/data/options";
import { createDepartment } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function NewDepartmentPage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/departments");

  const companies = await getCompanyOptions();

  const fields: FieldConfig[] = [
    { kind: "select", name: "companyId", label: "Parent Company", options: companies, required: true },
    { kind: "text", name: "name", label: "Department Name", required: true },
    { kind: "date", name: "effectiveDate", label: "Effective Date", required: true },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: "ACTIVE" },
    { kind: "textarea", name: "purpose", label: "Department Purpose" },
    { kind: "textarea", name: "objectives", label: "Department Objectives" },
    { kind: "textarea", name: "functions", label: "Department Functions" },
    { kind: "textarea", name: "responsibilities", label: "Department Responsibilities" },
    { kind: "textarea", name: "reportingStructure", label: "Department Reporting Structure" },
    { kind: "textarea", name: "internalRelationships", label: "Internal Work Relationships" },
    { kind: "textarea", name: "externalRelationships", label: "External Work Relationships" },
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Department" />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createDepartment} fields={fields} submitLabel="Create Department" />
      </div>
    </div>
  );
}

import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getDepartmentOptions } from "@/lib/data/options";
import { createDivision } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function NewDivisionPage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/divisions");

  const departments = await getDepartmentOptions();

  const fields: FieldConfig[] = [
    { kind: "select", name: "departmentId", label: "Parent Department", options: departments, required: true },
    { kind: "text", name: "name", label: "Division Name", required: true },
    { kind: "date", name: "effectiveDate", label: "Effective Date", required: true },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: "ACTIVE" },
    { kind: "textarea", name: "purpose", label: "Division Purpose" },
    { kind: "textarea", name: "objectives", label: "Division Objectives" },
    { kind: "textarea", name: "functions", label: "Division Functions" },
    { kind: "textarea", name: "responsibilities", label: "Division Responsibilities" },
    { kind: "textarea", name: "reportingStructure", label: "Reporting Structure" },
    { kind: "textarea", name: "internalRelationships", label: "Internal Work Relationships" },
    { kind: "textarea", name: "externalRelationships", label: "External Work Relationships" },
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Division" />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createDivision} fields={fields} submitLabel="Create Division" />
      </div>
    </div>
  );
}

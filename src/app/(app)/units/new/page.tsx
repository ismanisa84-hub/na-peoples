import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { STATUS_OPTIONS } from "@/lib/constants";
import { getDivisionOptions } from "@/lib/data/options";
import { createUnit } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function NewUnitPage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/units");

  const divisions = await getDivisionOptions();

  const fields: FieldConfig[] = [
    { kind: "select", name: "divisionId", label: "Parent Division", options: divisions, required: true },
    { kind: "text", name: "name", label: "Unit Name", required: true },
    { kind: "date", name: "effectiveDate", label: "Effective Date", required: true },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: "ACTIVE" },
    { kind: "textarea", name: "purpose", label: "Unit Purpose" },
    { kind: "textarea", name: "objectives", label: "Unit Objectives" },
    { kind: "textarea", name: "functions", label: "Unit Functions" },
    { kind: "textarea", name: "responsibilities", label: "Unit Responsibilities" },
    { kind: "textarea", name: "reportingStructure", label: "Reporting Structure" },
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Unit" />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createUnit} fields={fields} submitLabel="Create Unit" />
      </div>
    </div>
  );
}

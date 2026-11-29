import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { STATUS_OPTIONS } from "@/lib/constants";
import {
  getCompanyOptions,
  getDepartmentOptions,
  getDivisionOptions,
  getUnitOptions,
  getPositionOptions,
} from "@/lib/data/options";
import { createPosition } from "../actions";

const statusOptions = STATUS_OPTIONS.map((s) => ({ id: s, label: s }));

export default async function NewPositionPage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/positions");

  const [companies, departments, divisions, units, reportsToOptions] = await Promise.all([
    getCompanyOptions(),
    getDepartmentOptions(),
    getDivisionOptions(),
    getUnitOptions(),
    getPositionOptions(),
  ]);

  const fields: FieldConfig[] = [
    { kind: "text", name: "title", label: "Position Title", required: true },
    { kind: "select", name: "companyId", label: "Company", options: companies, required: true },
    {
      kind: "select",
      name: "departmentId",
      label: "Department (if this sits directly under a Department)",
      options: departments,
      placeholder: "— Not under a Department directly —",
    },
    {
      kind: "select",
      name: "divisionId",
      label: "Division (if this sits directly under a Division)",
      options: divisions,
      placeholder: "— Not under a Division directly —",
    },
    {
      kind: "select",
      name: "unitId",
      label: "Unit (if this sits under a Unit)",
      options: units,
      placeholder: "— Not under a Unit —",
    },
    {
      kind: "select",
      name: "reportsToPositionId",
      label: "Reports To",
      options: reportsToOptions,
      placeholder: "— No direct superior —",
    },
    { kind: "date", name: "effectiveDate", label: "Effective Date", required: true },
    { kind: "select", name: "status", label: "Status", options: statusOptions, required: true, defaultValue: "ACTIVE" },
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Position"
        description="Pick the lowest level that applies (Unit, else Division, else Department, else just Company) — the rest is derived automatically."
      />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createPosition} fields={fields} submitLabel="Create Position" />
      </div>
    </div>
  );
}

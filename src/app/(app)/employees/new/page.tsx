import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canManageUsers } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { SYSTEM_ROLES, ROLE_LABELS } from "@/lib/constants";
import { createEmployee } from "../actions";

export default async function NewEmployeePage() {
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/employees");

  const roleOptions = (canManageUsers(session.role) ? SYSTEM_ROLES : (["EMPLOYEE"] as const)).map((r) => ({
    id: r,
    label: ROLE_LABELS[r],
  }));

  const fields: FieldConfig[] = [
    { kind: "text", name: "name", label: "Employee Name", required: true },
    { kind: "email", name: "email", label: "Email", required: true },
    { kind: "text", name: "employeeNo", label: "Employee Number (auto if left blank)" },
    { kind: "tel", name: "contactNo", label: "Contact Number" },
    { kind: "text", name: "employmentType", label: "Employment Type (e.g. Permanent, Contract)" },
    { kind: "date", name: "joiningDate", label: "Joining Date" },
    {
      kind: "select",
      name: "systemAccessRole",
      label: "System Access Role",
      options: roleOptions,
      required: true,
      defaultValue: "EMPLOYEE",
    },
    { kind: "password", name: "password", label: "Temporary Password", required: true, hint: "At least 8 characters." },
  ];

  return (
    <div className="max-w-2xl">
      <PageHeader title="Add Employee" />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={createEmployee} fields={fields} submitLabel="Create Employee" />
      </div>
    </div>
  );
}

import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canManageUsers } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { EntityForm, type FieldConfig } from "@/components/forms/EntityForm";
import { SYSTEM_ROLES, ROLE_LABELS } from "@/lib/constants";
import { updateEmployee } from "../actions";

const employmentStatusOptions = [
  { id: "ACTIVE", label: "ACTIVE" },
  { id: "INACTIVE", label: "INACTIVE" },
];

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!canWriteMasters(session.role)) redirect("/employees");

  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) notFound();

  const roleOptions = (canManageUsers(session.role) ? SYSTEM_ROLES : (["EMPLOYEE"] as const)).map((r) => ({
    id: r,
    label: ROLE_LABELS[r],
  }));

  const fields: FieldConfig[] = [
    { kind: "text", name: "name", label: "Employee Name", required: true, defaultValue: employee.name },
    { kind: "email", name: "email", label: "Email", required: true, defaultValue: employee.email },
    { kind: "tel", name: "contactNo", label: "Contact Number", defaultValue: employee.contactNo ?? "" },
    {
      kind: "text",
      name: "employmentType",
      label: "Employment Type (e.g. Permanent, Contract)",
      defaultValue: employee.employmentType ?? "",
    },
    {
      kind: "select",
      name: "employmentStatus",
      label: "Employment Status",
      options: employmentStatusOptions,
      required: true,
      defaultValue: employee.employmentStatus,
    },
    {
      kind: "date",
      name: "joiningDate",
      label: "Joining Date",
      defaultValue: employee.joiningDate ? employee.joiningDate.toISOString().slice(0, 10) : "",
    },
    {
      kind: "select",
      name: "systemAccessRole",
      label: "System Access Role",
      options: roleOptions,
      required: true,
      defaultValue: employee.systemAccessRole,
    },
    { kind: "password", name: "password", label: "Reset Password", hint: "Leave blank to keep the current password." },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title={employee.name} description={employee.employeeNo} />
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <EntityForm action={updateEmployee.bind(null, id)} fields={fields} submitLabel="Save Changes" />
      </div>
    </div>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters, canViewConfidentialEmployeeData } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { ROLE_LABELS } from "@/lib/constants";

export default async function EmployeesPage() {
  const session = await requireSession();
  const employees = await prisma.employee.findMany({ orderBy: { name: "asc" } });
  const showConfidential = canViewConfidentialEmployeeData(session.role);

  return (
    <div>
      <PageHeader
        title="Employee Master"
        description={
          showConfidential
            ? "Full record. Contact and employment details are confidential and only shown to HR Admin, Super Admin and Management."
            : "Public directory view."
        }
        action={canWriteMasters(session.role) ? { href: "/employees/new", label: "Add Employee" } : undefined}
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee No</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">System Role</th>
              {showConfidential ? (
                <>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Employment Status</th>
                </>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{e.employeeNo}</td>
                <td className="px-4 py-3">
                  {canWriteMasters(session.role) ? (
                    <Link href={`/employees/${e.id}`} className="font-medium text-emerald-700 hover:underline">
                      {e.name}
                    </Link>
                  ) : (
                    <span className="font-medium text-slate-900">{e.name}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500">{ROLE_LABELS[e.systemAccessRole as keyof typeof ROLE_LABELS]}</td>
                {showConfidential ? (
                  <>
                    <td className="px-4 py-3 text-slate-500">{e.email}</td>
                    <td className="px-4 py-3 text-slate-500">{e.employmentStatus}</td>
                  </>
                ) : null}
              </tr>
            ))}
            {employees.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No employees yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

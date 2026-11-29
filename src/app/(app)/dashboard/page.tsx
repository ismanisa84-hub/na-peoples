import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

export default async function DashboardPage() {
  const session = await requireSession();

  const [companies, departments, divisions, units, positions, vacantPositions, employees, activeEmployees] =
    await Promise.all([
      prisma.company.count({ where: { status: { not: "ARCHIVED" } } }),
      prisma.department.count({ where: { status: { not: "ARCHIVED" } } }),
      prisma.division.count({ where: { status: { not: "ARCHIVED" } } }),
      prisma.unit.count({ where: { status: { not: "ARCHIVED" } } }),
      prisma.position.count({ where: { status: { not: "ARCHIVED" } } }),
      prisma.position.count({ where: { status: { not: "ARCHIVED" }, isVacant: true } }),
      prisma.employee.count(),
      prisma.employee.count({ where: { employmentStatus: "ACTIVE" } }),
    ]);

  const filledRate = positions > 0 ? Math.round(((positions - vacantPositions) / positions) * 100) : 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Welcome, {session.name}</h1>
        <p className="mt-1 text-sm text-slate-500">Organisation-wide snapshot.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Companies" value={String(companies)} />
        <StatCard label="Departments" value={String(departments)} />
        <StatCard label="Divisions" value={String(divisions)} />
        <StatCard label="Units" value={String(units)} />
        <StatCard label="Positions" value={String(positions)} />
        <StatCard label="Vacant Positions" value={String(vacantPositions)} hint={`${filledRate}% filled`} />
        <StatCard label="Employees" value={String(employees)} />
        <StatCard label="Active Employees" value={String(activeEmployees)} />
      </div>
      <p className="mt-6 text-xs text-slate-400">
        Positions without a job description and entities missing an SOP/workflow link will appear here once the
        Job Description and SOP modules (section 14 of the architecture proposal) are built.
      </p>
    </div>
  );
}

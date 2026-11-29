import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export default async function UnitsPage() {
  const session = await requireSession();
  const units = await prisma.unit.findMany({
    orderBy: { name: "asc" },
    include: { division: true, department: true },
  });

  return (
    <div>
      <PageHeader
        title="Unit Master"
        description="Units sit under a Division."
        action={canWriteMasters(session.role) ? { href: "/units/new", label: "Add Unit" } : undefined}
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Division</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {units.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.code}</td>
                <td className="px-4 py-3">
                  <Link href={`/units/${u.id}`} className="font-medium text-emerald-700 hover:underline">
                    {u.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-500">{u.division.name}</td>
                <td className="px-4 py-3 text-slate-500">{u.department.name}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={u.status} />
                </td>
              </tr>
            ))}
            {units.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No units yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

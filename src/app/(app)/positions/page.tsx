import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export default async function PositionsPage() {
  const session = await requireSession();
  const positions = await prisma.position.findMany({
    orderBy: { title: "asc" },
    include: { company: true, department: true, division: true, unit: true, reportsTo: true },
  });

  return (
    <div>
      <PageHeader
        title="Position Master"
        description="Attaches to a Unit, Division or Department — whichever is the lowest level that exists."
        action={canWriteMasters(session.role) ? { href: "/positions/new", label: "Add Position" } : undefined}
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Sits Under</th>
              <th className="px-4 py-3">Reports To</th>
              <th className="px-4 py-3">Vacant</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {positions.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.code}</td>
                <td className="px-4 py-3">
                  <Link href={`/positions/${p.id}`} className="font-medium text-emerald-700 hover:underline">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {p.unit?.name ?? p.division?.name ?? p.department?.name ?? p.company.name}
                </td>
                <td className="px-4 py-3 text-slate-500">{p.reportsTo?.title ?? "—"}</td>
                <td className="px-4 py-3">
                  {p.isVacant ? (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      Vacant
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">No</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
              </tr>
            ))}
            {positions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  No positions yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

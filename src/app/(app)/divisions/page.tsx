import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { canWriteMasters } from "@/lib/rbac";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export default async function DivisionsPage() {
  const session = await requireSession();
  const divisions = await prisma.division.findMany({
    orderBy: { name: "asc" },
    include: { department: true, company: true },
  });

  return (
    <div>
      <PageHeader
        title="Division Master"
        description="Divisions sit under a Department."
        action={canWriteMasters(session.role) ? { href: "/divisions/new", label: "Add Division" } : undefined}
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {divisions.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{d.code}</td>
                <td className="px-4 py-3">
                  <Link href={`/divisions/${d.id}`} className="font-medium text-emerald-700 hover:underline">
                    {d.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-500">{d.department.name}</td>
                <td className="px-4 py-3 text-slate-500">{d.company.name}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={d.status} />
                </td>
              </tr>
            ))}
            {divisions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No divisions yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

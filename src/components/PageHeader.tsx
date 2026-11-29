import Link from "next/link";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

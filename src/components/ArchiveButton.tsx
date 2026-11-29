"use client";

export function ArchiveButton({ action, label = "Archive" }: { action: () => void; label?: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`${label} this record? This can be reviewed later in Audit Trail.`)) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
      >
        {label}
      </button>
    </form>
  );
}

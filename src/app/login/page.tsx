import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Noor Arfa
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-900">NA PeopleOS</h1>
          <p className="mt-1 text-sm text-slate-500">Organisation Master System</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}

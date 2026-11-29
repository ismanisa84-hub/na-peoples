import { requireSession } from "@/lib/auth";
import { Shell } from "@/components/layout/Shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return <Shell name={session.name} role={session.role}>{children}</Shell>;
}

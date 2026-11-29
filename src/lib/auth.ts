import "server-only";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "@/lib/session";

// Reads and verifies the signed session cookie, redirecting to /login if
// absent or invalid. Call this at the top of every protected page/layout/
// server action. Note: role/status changes take effect on the user's next
// login, since the role is carried in the signed token, not re-queried here.
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

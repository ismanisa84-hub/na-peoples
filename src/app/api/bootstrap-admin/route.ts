import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

// One-time bootstrap endpoint: creates the first Super Admin, but ONLY when
// none exists yet. It never touches an existing account, so it can't be
// used to reset anyone's password once the system is initialised — safe to
// leave reachable without auth. Read-only diagnostics (counts) are always
// returned so we can confirm the deployment is wired to the right database.
export async function GET() {
  try {
    const existingAdminCount = await prisma.employee.count({
      where: { systemAccessRole: "SUPER_ADMIN" },
    });
    const companyCount = await prisma.company.count();

    if (existingAdminCount > 0) {
      return NextResponse.json({
        ok: true,
        action: "no-op: a Super Admin already exists",
        existingAdminCount,
        companiesInDb: companyCount,
      });
    }

    const email = process.env.SEED_ADMIN_EMAIL ?? "admin@noorarfa.com";
    const password = process.env.SEED_ADMIN_PASSWORD ?? "Password123!";
    const passwordHash = await hashPassword(password);

    const admin = await prisma.employee.create({
      data: {
        employeeNo: "EMP-0001",
        name: "System Administrator",
        email,
        employmentType: "Permanent",
        employmentStatus: "ACTIVE",
        joiningDate: new Date(),
        systemAccessRole: "SUPER_ADMIN",
        passwordHash,
      },
    });

    return NextResponse.json({
      ok: true,
      action: "created first admin",
      email: admin.email,
      companiesInDb: companyCount,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

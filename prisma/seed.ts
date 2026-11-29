import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Override via Vercel project env vars for a real deployment — these
  // defaults are for local/preview use only and must not be relied on once
  // this goes live.
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@noorarfa.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Password123!";
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.employee.upsert({
    where: { email },
    update: { passwordHash },
    create: {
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

  const company = await prisma.company.upsert({
    where: { code: "COM-001" },
    update: {},
    create: {
      code: "COM-001",
      name: "Noor Arfa Holdings",
      effectiveDate: new Date(),
      status: "ACTIVE",
      picEmployeeId: admin.id,
    },
  });

  console.log("Seeded:");
  console.log(`  Company: ${company.code} — ${company.name}`);
  console.log(`  Login:   ${email} / (SEED_ADMIN_PASSWORD or the default)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

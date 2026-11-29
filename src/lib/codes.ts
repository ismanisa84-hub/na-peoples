import { prisma } from "@/lib/prisma";

// Cross-reference code generator (section 10 of the architecture proposal):
// every org entity gets a permanent, human-readable code like COM-001, DEPT-014, EMP-0042.
const PREFIXES = {
  company: "COM",
  department: "DEPT",
  division: "DIV",
  unit: "UNIT",
  position: "POS",
  employee: "EMP",
} as const;

type CodeEntity = keyof typeof PREFIXES;

const PAD_WIDTH: Record<CodeEntity, number> = {
  company: 3,
  department: 3,
  division: 3,
  unit: 3,
  position: 3,
  employee: 4,
};

export async function nextCode(entity: CodeEntity): Promise<string> {
  const prefix = PREFIXES[entity];
  const count = await (prisma[entity] as { count: () => Promise<number> }).count();
  const sequence = String(count + 1).padStart(PAD_WIDTH[entity], "0");
  return `${prefix}-${sequence}`;
}

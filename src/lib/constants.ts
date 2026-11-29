// Shared value sets. SQLite has no native enum support in Prisma, so these
// are validated in the app layer instead of the schema (see prisma/schema.prisma).

export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "ARCHIVED"] as const;
export type StatusValue = (typeof STATUS_OPTIONS)[number];

export const ASSIGNMENT_TYPES = ["PERMANENT", "ACTING", "TEMPORARY"] as const;
export type AssignmentTypeValue = (typeof ASSIGNMENT_TYPES)[number];

export const SYSTEM_ROLES = [
  "SUPER_ADMIN",
  "MANAGEMENT",
  "HR_ADMIN",
  "DEPARTMENT_HEAD",
  "DIVISION_LEADER",
  "UNIT_LEADER",
  "EMPLOYEE",
] as const;
export type SystemRoleValue = (typeof SYSTEM_ROLES)[number];

export const ROLE_LABELS: Record<SystemRoleValue, string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGEMENT: "Management",
  HR_ADMIN: "HR Admin",
  DEPARTMENT_HEAD: "Department Head",
  DIVISION_LEADER: "Division Leader",
  UNIT_LEADER: "Unit Leader",
  EMPLOYEE: "Employee",
};

import type { SystemRoleValue } from "@/lib/constants";

// Phase 1 scope (see the Access Matrix in the approved architecture proposal):
// Super Admin and HR Admin get full CRUD + archive on the organisation masters.
// Everyone else gets read access. Per-entity scoped editing for Department
// Head / Division Leader / Unit Leader (CRU limited to their own branch of
// the tree) is flagged for a later phase rather than built into Phase 1.
const MASTER_WRITE_ROLES: SystemRoleValue[] = ["SUPER_ADMIN", "HR_ADMIN"];
const MASTER_ARCHIVE_ROLES: SystemRoleValue[] = ["SUPER_ADMIN", "HR_ADMIN"];

// Roles allowed to see confidential employee fields (contact, employment
// status/type, history) rather than only the public directory fields.
const CONFIDENTIAL_EMPLOYEE_ROLES: SystemRoleValue[] = ["SUPER_ADMIN", "HR_ADMIN", "MANAGEMENT"];

export function canWriteMasters(role: SystemRoleValue): boolean {
  return MASTER_WRITE_ROLES.includes(role);
}

export function canArchiveMasters(role: SystemRoleValue): boolean {
  return MASTER_ARCHIVE_ROLES.includes(role);
}

export function canViewConfidentialEmployeeData(role: SystemRoleValue): boolean {
  return CONFIDENTIAL_EMPLOYEE_ROLES.includes(role);
}

export function canManageUsers(role: SystemRoleValue): boolean {
  return role === "SUPER_ADMIN";
}

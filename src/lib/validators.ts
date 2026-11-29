import { z } from "zod";
import { STATUS_OPTIONS, SYSTEM_ROLES, ASSIGNMENT_TYPES } from "@/lib/constants";

const statusEnum = z.enum(STATUS_OPTIONS);
const optionalText = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() !== "" ? v : undefined));
const requiredText = z.string().trim().min(1, "Required");
const dateField = z.string().trim().min(1, "Required");

export const companySchema = z.object({
  name: requiredText,
  regNo: optionalText,
  address: optionalText,
  logoUrl: optionalText,
  profile: optionalText,
  history: optionalText,
  vision: optionalText,
  mission: optionalText,
  brandDna: optionalText,
  coreValues: optionalText,
  strategicDirection: optionalText,
  objectives: optionalText,
  policies: optionalText,
  migRef: optionalText,
  effectiveDate: dateField,
  status: statusEnum,
});

const orgUnitBase = {
  name: requiredText,
  purpose: optionalText,
  objectives: optionalText,
  functions: optionalText,
  responsibilities: optionalText,
  reportingStructure: optionalText,
  effectiveDate: dateField,
  status: statusEnum,
};

// Only the most specific parent is asked for in each form; companyId (and,
// for Unit/Position, the levels above the chosen parent) is derived
// server-side from that parent so the chain can never end up inconsistent
// (see the position-parent-ambiguity risk in the architecture proposal).

export const departmentSchema = z.object({
  ...orgUnitBase,
  companyId: requiredText,
  internalRelationships: optionalText,
  externalRelationships: optionalText,
});

export const divisionSchema = z.object({
  ...orgUnitBase,
  departmentId: requiredText,
  internalRelationships: optionalText,
  externalRelationships: optionalText,
});

export const unitSchema = z.object({
  ...orgUnitBase,
  divisionId: requiredText,
});

export const positionSchema = z
  .object({
    title: requiredText,
    companyId: optionalText,
    departmentId: optionalText,
    divisionId: optionalText,
    unitId: optionalText,
    reportsToPositionId: optionalText,
    effectiveDate: dateField,
    status: statusEnum,
  })
  .refine((v) => v.companyId || v.departmentId || v.divisionId || v.unitId, {
    message: "Select at least a Company for this position.",
    path: ["companyId"],
  });

export const employeeSchema = z.object({
  name: requiredText,
  email: z.string().trim().email("Invalid email"),
  employeeNo: optionalText,
  contactNo: optionalText,
  employmentType: optionalText,
  employmentStatus: z.enum(["ACTIVE", "INACTIVE"]),
  joiningDate: optionalText,
  systemAccessRole: z.enum(SYSTEM_ROLES),
  password: optionalText,
});

export const assignmentTypeEnum = z.enum(ASSIGNMENT_TYPES);

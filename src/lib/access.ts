import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllDischarges(user: SessionUser) {
  return can(user, "discharges.read.all");
}

export function canWriteAllDischarges(user: SessionUser) {
  return can(user, "discharges.write.all");
}

export function dischargeWhere(user: SessionUser): Prisma.DischargeWhereInput {
  return seesAllDischarges(user) ? {} : { patientId: user.id };
}

export function canViewDischarge(user: SessionUser, patientId: string) {
  if (seesAllDischarges(user)) return true;
  return can(user, "discharges.read.own") && user.id === patientId;
}

export function canMarkDischarge(user: SessionUser, patientId: string) {
  if (canWriteAllDischarges(user)) return true;
  return can(user, "discharges.write.own") && user.id === patientId;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

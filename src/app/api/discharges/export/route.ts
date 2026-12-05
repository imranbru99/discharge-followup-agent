import { NextResponse } from "next/server";
import { dischargeWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { itemFraction } from "@/lib/progress";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "discharges.read.own") && !can(user, "discharges.read.all")) {
    return new NextResponse("Not allowed.", { status: 403 });
  }
  const rows = await prisma.discharge.findMany({
    where: dischargeWhere(user),
    include: { patient: true, items: true },
    orderBy: { dischargedOn: "desc" },
  });
  const csv = [
    ["ward", "clinic", "patient", "email", "discharged", "followUp", "pharmacy", "status", "liveDone", "liveTotal", "storedDone", "storedTotal"],
    ...rows.map((row) => {
      const live = itemFraction(row.items);
      return [
        row.wardName,
        row.clinicName,
        row.patient.name,
        row.patient.email,
        isoDate(row.dischargedOn),
        isoDate(row.followUpOn),
        row.pharmacyPickup ? "yes" : "no",
        row.status,
        live.done,
        live.total,
        row.scoredDone,
        row.scoredTotal,
      ];
    }),
  ];
  return new NextResponse(toCsv(csv), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="after-the-ward-discharges.csv"',
    },
  });
}

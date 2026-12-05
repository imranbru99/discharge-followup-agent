import { NextResponse } from "next/server";
import { dischargeWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "discharges.read.own") && !can(user, "discharges.read.all")) {
    return new NextResponse("Not allowed.", { status: 403 });
  }
  const items = await prisma.item.findMany({
    where: { discharge: dischargeWhere(user) },
    include: { discharge: { include: { patient: true } } },
    orderBy: [{ dischargeId: "asc" }, { sortOrder: "asc" }],
  });
  const csv = [
    ["ward", "email", "kind", "label", "detail", "done", "note"],
    ...items.map((item) => [
      item.discharge.wardName,
      item.discharge.patient.email,
      item.kind,
      item.label,
      item.detail,
      item.done,
      item.itemNote,
    ]),
  ];
  return new NextResponse(toCsv(csv), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="after-the-ward-items.csv"',
    },
  });
}

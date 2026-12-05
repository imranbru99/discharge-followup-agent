import { NextResponse } from "next/server";
import { dischargeWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "discharges.read.own") && !can(user, "discharges.read.all")) {
    return new NextResponse("Not allowed.", { status: 403 });
  }
  const notes = await prisma.note.findMany({
    where: { discharge: dischargeWhere(user) },
    include: { author: true, discharge: true },
    orderBy: { createdAt: "desc" },
  });
  const csv = [
    ["ward", "author", "email", "alert", "created", "body"],
    ...notes.map((note) => [
      note.discharge.wardName,
      note.author.name,
      note.author.email,
      note.alert,
      isoDate(note.createdAt),
      note.body,
    ]),
  ];
  return new NextResponse(toCsv(csv), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="after-the-ward-notes.csv"',
    },
  });
}

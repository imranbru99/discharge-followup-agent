import { NoteForm } from "@/components/forms";
import { canMarkDischarge, dischargeWhere } from "@/lib/access";
import { one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "New note" };

export default async function NewNotePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rows = await prisma.discharge.findMany({
    where: { ...dischargeWhere(user), status: "open" },
    orderBy: { followUpOn: "asc" },
  });
  const allowed = rows.filter((row) => canMarkDischarge(user, row.patientId));
  const requested = one(query.discharge);
  const dischargeId = allowed.some((row) => row.id === requested) ? requested : allowed[0]?.id || "";
  return (
    <>
      <p className="kicker">Note</p>
      <h1>Write a note</h1>
      {allowed.length === 0 ? (
        <p>There is no open discharge you can write on.</p>
      ) : (
        <div className="panel">
          <NoteForm
            dischargeId={dischargeId}
            discharges={allowed.map((row) => ({ id: row.id, label: `${row.wardName} · ${row.clinicName}` }))}
          />
        </div>
      )}
    </>
  );
}

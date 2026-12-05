import Link from "next/link";
import { ClinicAlert, SavedNote } from "@/components/bits";
import { dischargeWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Questions" };

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const items = await prisma.item.findMany({
    where: { kind: "question", discharge: dischargeWhere(user) },
    include: { discharge: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Next visit</p>
      <h1>Questions for the next visit</h1>
      <SavedNote flag={one(query.saved)} text="Questions added." />
      <p>These are words to carry to the visit the clinic already dated. The desk does not answer them.</p>
      {items.map((item) => (
        <article key={item.id} className="panel">
          <p className="muted">
            {item.discharge.wardName} · {item.done ? "Done" : "Open"}
          </p>
          <p>{item.detail}</p>
          <ClinicAlert show={watchWords(item.detail) || watchWords(item.itemNote)} />
          <Link href={`/items/${item.id}`}>Open line</Link>
        </article>
      ))}
      {items.length === 0 ? <p>No questions have been entered yet.</p> : null}
    </>
  );
}

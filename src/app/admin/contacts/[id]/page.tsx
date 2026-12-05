import { notFound } from "next/navigation";
import { formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { deleteContact } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) notFound();
  return (
    <>
      <p className="kicker">{row.email}</p>
      <h1>{row.subject}</h1>
      <p className="muted">
        {row.name} · {formatWhen(row.createdAt)}
      </p>
      <p>{row.message}</p>
      <form action={deleteContact}>
        <input type="hidden" name="id" value={row.id} />
        <button className="btn btn-bad" type="submit">
          Remove message
        </button>
      </form>
    </>
  );
}

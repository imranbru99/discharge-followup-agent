import { SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { markNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const notes = await prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Notices across accounts</h1>
      <SavedNote flag={one(query.saved)} text="Notice marked read." />
      {notes.map((note) => (
        <article key={note.id} className="panel">
          <p className="muted">
            {note.user.email} · {formatWhen(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          {!note.read ? (
            <form action={markNotification}>
              <input type="hidden" name="id" value={note.id} />
              <input type="hidden" name="scope" value="admin" />
              <button className="btn" type="submit">
                Mark read
              </button>
            </form>
          ) : null}
        </article>
      ))}
    </>
  );
}

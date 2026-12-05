import { SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { markAllRead, markNotification } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Messages from the desk</h1>
      <SavedNote flag={one(query.saved)} text="Notices updated." />
      <form action={markAllRead}>
        <button className="btn btn-ghost" type="submit">
          Mark all read
        </button>
      </form>
      {notes.map((note) => (
        <article key={note.id} className="panel">
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted">
            {formatWhen(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          {!note.read ? (
            <form action={markNotification}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn" type="submit">
                Mark read
              </button>
            </form>
          ) : null}
        </article>
      ))}
      {notes.length === 0 ? <p>No notices yet.</p> : null}
    </>
  );
}

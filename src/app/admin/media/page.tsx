import { ErrorNote, SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Media</p>
      <h1>Path register</h1>
      <SavedNote flag={one(query.saved)} text="Media register updated." />
      <ErrorNote text={one(query.error) === "fields" ? "Name and a path starting with / are required." : ""} />
      <p>This register stores paths. It does not store clinical images.</p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Path</th>
            <th>When</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                {asset.name}
                <div className="muted">{asset.note}</div>
              </td>
              <td>
                {asset.path}
                <div className="muted">{asset.mime}</div>
              </td>
              <td>{formatWhen(asset.createdAt)}</td>
              <td>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={asset.id} />
                  <button className="btn btn-ghost" type="submit">
                    Remove
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <form className="panel fields" action={saveMedia}>
        <h2>Add a path</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" placeholder="/marks/ward.svg" required />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add path
        </button>
      </form>
    </>
  );
}

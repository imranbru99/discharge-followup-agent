import { SavedNote } from "@/components/bits";
import { one } from "@/lib/dates";
import { updatePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <p className="kicker">Preferences</p>
      <h1>Progress notices</h1>
      <SavedNote flag={one(query.saved)} text="Preferences saved." />
      <form className="panel" action={updatePreferences}>
        <label>
          <span>
            <input type="checkbox" name="notifyOnProgress" defaultChecked={user.notifyOnProgress} /> Tell me when a
            stored score changes
          </span>
        </label>
        <button className="btn" type="submit">
          Save
        </button>
      </form>
      <p className="muted">The listEnabled flag is an admin setting. It decides whether DISCHARGE_PROGRESS writes the stored fraction.</p>
    </>
  );
}

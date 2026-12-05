import { SavedNote } from "@/components/bits";
import { one } from "@/lib/dates";
import { getSetting } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, clinicLabel, enabled] = await Promise.all([
    getSetting("companyName", "After the Ward"),
    getSetting("supportEmail", "desk@afterward.test"),
    getSetting("clinicLabel", "Harbor General"),
    getSetting("listEnabled", "true"),
  ]);
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Ward settings</h1>
      <SavedNote flag={one(query.saved)} text="Settings saved." />
      <form className="panel fields" action={saveSettings}>
        <label>
          Name
          <input name="companyName" defaultValue={companyName} maxLength={80} />
        </label>
        <label>
          Desk mail
          <input name="supportEmail" type="email" defaultValue={supportEmail} />
        </label>
        <label>
          Clinic label
          <input name="clinicLabel" defaultValue={clinicLabel} maxLength={80} />
        </label>
        <label>
          <span>
            <input type="checkbox" name="listEnabled" defaultChecked={enabled === "true"} /> listEnabled
          </span>
        </label>
        <p className="muted">When listEnabled is off, DISCHARGE_PROGRESS leaves the stored score unchanged.</p>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}

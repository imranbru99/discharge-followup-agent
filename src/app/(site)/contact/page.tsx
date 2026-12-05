import { SavedNote } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { one } from "@/lib/dates";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, brand, query] = await Promise.all([getSessionUser(), publicBrand(), searchParams]);
  return (
    <div className="wrap split" style={{ padding: "2rem 0 3rem" }}>
      <div>
        <p className="kicker">Contact</p>
        <h1>Write to the ward desk</h1>
        <SavedNote flag={one(query.sent)} text="The message is on the desk." />
        <p className="lede">
          Questions about the software go to Imran Ahmed at me@imrandev.bd. Questions about a discharge go to the clinic
          named on that discharge. Desk mail for this install is {brand.supportEmail}.
        </p>
        <ContactForm name={user?.name || ""} email={user?.email || ""} />
      </div>
      <aside className="panel">
        <h2>What this form is for</h2>
        <p>Account help, a broken page, or a question about the fraction. It is not a place to ask for treatment.</p>
        <p>If a note already says fever or bleeding, contact your clinic or emergency services.</p>
      </aside>
    </div>
  );
}

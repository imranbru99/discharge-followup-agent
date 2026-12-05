export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Terms</p>
      <h1>Use the desk as a checklist</h1>
      <p>
        After the Ward is provided as a self-hosted checklist. You are responsible for the ward names, dates, pharmacy
        answers, and questions you type. The software does not review them for clinical accuracy.
      </p>
      <p>
        Do not use the desk to issue new treatment instructions. Do not rely on a stored progress fraction in place of
        the clinic that entered the discharge.
      </p>
      <p>
        Staff accounts must not be used to edit roles or delete users. Those actions stay with the admin role. The one
        seeded plan describes this install; it is not a bill from a hospital.
      </p>
    </div>
  );
}

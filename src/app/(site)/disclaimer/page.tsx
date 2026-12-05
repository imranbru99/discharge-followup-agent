export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Disclaimer</p>
      <h1>A record of what the clinic already wrote</h1>
      <p>
        After the Ward is software for a discharge checklist. It is not a clinic, not an emergency service, and not a
        source of treatment instructions.
      </p>
      <p>
        Follow-up dates, pharmacy pickup yes or no, and questions are text and dates entered by people. The app does
        not check them against a medical record and does not suggest a change.
      </p>
      <p>
        If a note contains fever or bleeding, the fixed line is: contact your clinic or emergency services. Use the
        clinic or emergency services named on your own discharge paper. Do not wait on this website for care.
      </p>
    </div>
  );
}

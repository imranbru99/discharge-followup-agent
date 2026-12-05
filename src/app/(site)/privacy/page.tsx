export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Privacy</p>
      <h1>What this install keeps</h1>
      <p>
        Accounts store a name, email, optional phone and address, a password hash, and a role. Discharges store ward
        and clinic names, two dates, pharmacy yes or no, checklist lines, and notes.
      </p>
      <p>
        Sign-in uses an httpOnly cookie signed with jose. The database is SQLite on this machine. CSV downloads contain
        the same fields a signed-in person is already allowed to see.
      </p>
      <p>
        Contact messages keep the name, email, subject, and message sent from the public form. An admin or staff member
        with message access can read and remove them. Questions about this software go to me@imrandev.bd.
      </p>
    </div>
  );
}

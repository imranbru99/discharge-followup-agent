export const metadata = { title: "Flag words" };

export default function FlagsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Notes</p>
      <h1>Fever or bleeding shows one sentence</h1>
      <p className="lede">
        Notes and checklist text are stored as written. If the words fever or bleeding appear, the page shows: contact
        your clinic or emergency services.
      </p>
      <p>
        That sentence is the whole notice. It is not a reading of the note, not a triage result, and not a treatment
        change. The desk does not add steps after it.
      </p>
      <p>
        Other words stay as notes. Questions about care go back to the clinic that entered the discharge. A software
        failure is a different page and is not a message about those words.
      </p>
    </div>
  );
}

export const metadata = { title: "Checklist" };

export default function ChecklistPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Checklist</p>
      <h1>Three kinds of lines the clinic enters</h1>
      <div className="card-grid">
        <article className="card">
          <h2>Follow-up date</h2>
          <p>A calendar date the ward already set. The line stores the date. Marking it done means it is recorded here.</p>
        </article>
        <article className="card">
          <h2>Pharmacy pickup</h2>
          <p>Yes or no. Yes means the clinic said a pickup was part of leaving. No means the clinic said it was not.</p>
        </article>
        <article className="card">
          <h2>Questions</h2>
          <p>One line each. The words travel to the dated visit. The desk does not turn a question into an answer.</p>
        </article>
      </div>
      <p>
        Staff can add another line of the same kinds later. A person can add a question on their own open discharge.
        Removing the last remaining item is blocked so the fraction always has a denominator.
      </p>
    </div>
  );
}

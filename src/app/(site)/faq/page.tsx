export const metadata = { title: "FAQ" };

const items = [
  ["What is progress?", "Items done / items. Every checklist line the clinic entered stays in the denominator."],
  ["Does the desk tell me what to do next?", "No. It stores the follow-up date, pharmacy yes or no, and questions. It does not add treatment instructions."],
  ["What if I write fever or bleeding?", "The page shows: contact your clinic or emergency services. It does not add steps."],
  ["Who can delete an account?", "Only an admin. Staff do not have that permission."],
  ["What does listEnabled do?", "When it is on, DISCHARGE_PROGRESS stores the live fraction. When it is off, the stored score stays put."],
  ["Is there more than one price?", "This install seeds one plan. An admin can edit that plan from the ward admin."],
];

export default function FaqPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">FAQ</p>
      <h1>Short answers from the desk</h1>
      <div className="fields">
        {items.map(([question, answer]) => (
          <article key={question} className="panel">
            <h2>{question}</h2>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

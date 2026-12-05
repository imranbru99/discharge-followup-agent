export const metadata = { title: "Pharmacy pickup" };

export default function PickupPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Pharmacy</p>
      <h1>Yes or no, and nothing named</h1>
      <p className="lede">
        Pharmacy pickup is a yes or a no the clinic entered when the person left. The checklist shows that answer and a
        box for whether the line is done.
      </p>
      <p>
        Yes does not list a medicine. No does not mean a medicine was stopped. The desk has no field for a drug name, a
        dose, or a pharmacy instruction beyond the yes or no the ward typed.
      </p>
      <p>Staff correct a wrong yes or no by editing the discharge. The pharmacy line follows that correction.</p>
    </div>
  );
}

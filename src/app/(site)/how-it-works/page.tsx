export const metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Fraction</p>
      <h1>Items done, divided by items</h1>
      <p className="lede">
        Every line the clinic entered stays in the count. A finished line is the numerator. The full checklist is the
        denominator.
      </p>
      <p>
        A discharge with a follow-up date, a pharmacy line, and two questions has four items. If the follow-up date is
        marked done and the other three are still open, the desk shows 1 / 4. Closing a line does not remove it from
        the total.
      </p>
      <p>
        The live fraction is counted from the boxes. DISCHARGE_PROGRESS stores the same fraction in scoredDone and
        scoredTotal when listEnabled is true. If the flag is off, the job leaves the stored score where it was and
        reports the live count in the job result.
      </p>
      <p>The fraction is a count of checklist lines. It is not a recovery score and it is not a treatment plan.</p>
    </div>
  );
}

export const metadata = { title: "The ward" };

export default function WardPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Ward</p>
      <h1>The name on the door stays the name on the door</h1>
      <p className="lede">
        A discharge carries the ward name and the clinic name the desk typed. Those names are labels from the paperwork,
        not a description of what happened on the ward.
      </p>
      <p>
        The date someone left and the follow-up date sit beside those names. Both are dates the clinic supplied. After
        the Ward does not suggest when a visit should be, and it does not move a date on its own.
      </p>
      <p>
        Closed discharges stay on the ledger so the fraction and the notes can still be read. New notes and new ticks
        stop when a discharge is closed.
      </p>
    </div>
  );
}

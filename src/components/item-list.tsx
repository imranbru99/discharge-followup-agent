import { ClinicAlert } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { detailText, kindLabel } from "@/lib/kinds";
import { toggleItem } from "@/server/discharge-actions";

type Row = {
  id: string;
  kind: string;
  label: string;
  detail: string;
  done: boolean;
  itemNote: string;
};

export function ItemList({ items, back, locked }: { items: Row[]; back: string; locked: boolean }) {
  if (!items.length) return <p className="muted">No checklist lines on this discharge yet.</p>;
  return (
    <ul className="fields" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {items.map((item) => {
        const alert = watchWords(item.detail) || watchWords(item.itemNote);
        return (
          <li key={item.id} className="line">
            <div className="line-label">
              <form action={toggleItem}>
                <input type="hidden" name="itemId" value={item.id} />
                <input type="hidden" name="back" value={back} />
                <button
                  className="box"
                  type="submit"
                  data-on={item.done ? "true" : "false"}
                  disabled={locked}
                  aria-label={item.done ? `Mark ${item.label} not done` : `Mark ${item.label} done`}
                >
                  {item.done ? "✓" : ""}
                </button>
              </form>
              <div>
                <strong>{item.label}</strong>
                <p style={{ margin: "0.15rem 0" }}>{detailText(item.kind, item.detail)}</p>
                <p className="muted" style={{ margin: 0 }}>
                  {kindLabel(item.kind)}
                  {item.itemNote ? ` · ${item.itemNote}` : ""}
                </p>
                <ClinicAlert show={alert} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

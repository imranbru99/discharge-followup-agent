import Link from "next/link";
import { CLINIC_ALERT } from "@/lib/alert";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="brand" style={light ? { color: "inherit" } : undefined}>
      <span className="mark" aria-hidden="true">
        AW
      </span>
      <strong>After the Ward</strong>
    </Link>
  );
}

export function ClinicAlert({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="clinic-alert" role="alert">
      {CLINIC_ALERT}
    </p>
  );
}

export function Fraction({ done, total }: { done: number; total: number }) {
  return (
    <p className="fraction" aria-label={`${done} of ${total} items`}>
      {done} <span>/ {total}</span>
    </p>
  );
}

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return <p className="note-ok">{text}</p>;
}

export function ErrorNote({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function StandingLine() {
  return (
    <p className="quiet-note">
      The clinic enters the follow-up date, pharmacy pickup yes or no, and questions for the next visit. Progress is
      items done / items. This desk does not add treatment instructions.
    </p>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const width = total <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((done / total) * 100)));
  return (
    <div>
      <div className="bar-meta">
        <span>Items done / items</span>
        <span>
          {done} / {total}
        </span>
      </div>
      <div className="track" aria-hidden="true">
        <div className="fill" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

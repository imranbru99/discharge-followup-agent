import type { ItemKind } from "@/lib/types";
import { formatDay, parseDay } from "@/lib/dates";

export const ITEM_KINDS: { key: ItemKind; label: string; blurb: string }[] = [
  {
    key: "follow_up",
    label: "Follow-up date",
    blurb: "The date the clinic already wrote for the next visit. Marking the line done records that the date is on this checklist. It does not book a visit.",
  },
  {
    key: "pharmacy",
    label: "Pharmacy pickup",
    blurb: "Yes or no, as the clinic entered it when the person left the ward. The line does not name a medicine.",
  },
  {
    key: "question",
    label: "Question for the next visit",
    blurb: "Words to carry to the visit the clinic already dated. The checklist stores the words and does not answer them.",
  },
];

export function isItemKind(value: string): value is ItemKind {
  return ITEM_KINDS.some((kind) => kind.key === value);
}

export function kindLabel(kind: string) {
  return ITEM_KINDS.find((item) => item.key === kind)?.label ?? kind;
}

export function detailText(kind: string, detail: string) {
  if (kind === "pharmacy") return detail === "yes" ? "Pharmacy pickup: yes" : "Pharmacy pickup: no";
  if (kind === "follow_up") {
    const date = parseDay(detail);
    return date ? `Follow-up date: ${formatDay(date)}` : `Follow-up date: ${detail}`;
  }
  return detail;
}

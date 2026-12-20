// Turns the rows of a guest sheet (CSV text or spreadsheet cells) into guests,
// and merges them into the list already on the site.

export type Guest = { code: string; name: string; time: string; note: string };

export const DEFAULT_TIME = "08:30 – 11:30";

export function normalizeCode(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 20);
}

const plain = (value: unknown) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();

type Field = keyof Guest;
const HEADER_WORDS: Record<Field, string[]> = {
  code: ["code", "ma", "ma moi", "ma code", "ma khach"],
  name: ["name", "ten", "ho ten", "ho va ten", "ten khach", "ten khach moi", "khach moi"],
  time: ["time", "gio", "gio hen", "thoi gian", "khung gio", "gio hen gap rieng", "gio moi"],
  note: ["note", "loi nhan", "ghi chu", "loi nhan rieng", "nhan", "loi ngo", "loi moi"],
};

function cellText(cell: unknown): string {
  if (cell == null) return "";
  if (cell instanceof Date) {
    // A spreadsheet "time" cell arrives as a date: keep only the clock time.
    const h = String(cell.getUTCHours()).padStart(2, "0");
    const m = String(cell.getUTCMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }
  return String(cell).replace(/\s+/g, " ").trim();
}

function headerMap(row: unknown[]): Partial<Record<Field, number>> | null {
  const map: Partial<Record<Field, number>> = {};
  row.forEach((cell, index) => {
    const word = plain(cell);
    for (const field of Object.keys(HEADER_WORDS) as Field[]) {
      if (map[field] === undefined && HEADER_WORDS[field].includes(word)) map[field] = index;
    }
  });
  return map.code !== undefined ? map : null;
}

/** Splits CSV or tab-separated text (as copied from a spreadsheet) into rows of cells. */
export function textToRows(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const sep = firstLine.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
    } else cur += ch;
  }
  row.push(cur);
  rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** Reads the first table of a Google Sheet saved as a web page (.html) into rows of cells. */
export function htmlToRows(html: string): string[][] {
  const table = new DOMParser().parseFromString(html, "text/html").querySelector("table");
  if (!table) return [];
  table.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  return [...table.querySelectorAll("tr")]
    .map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent ?? ""))
    .filter((r) => r.some((c) => c.trim() !== ""));
}

/**
 * With a header row (Mã / Tên / Giờ hẹn / Lời nhắn, in any order) columns are matched by
 * name; without one they are read in the order code, name, time, note.
 */
export function rowsToGuests(rows: unknown[][]): Guest[] {
  const first = rows[0];
  if (!first) return [];
  const header = headerMap(first);
  const body = header ? rows.slice(1) : rows;
  const at = (row: unknown[], field: Field, fallback: number) =>
    cellText(row[header ? (header[field] ?? -1) : fallback]);
  const byCode = new Map<string, Guest>();
  for (const row of body) {
    const code = normalizeCode(at(row, "code", 0));
    if (!code) continue;
    // Older exports carry a "group" column between time and note.
    const noteIndex = !header && row.length >= 6 ? 4 : 3;
    byCode.set(code, {
      code,
      name: at(row, "name", 1) || code,
      time: at(row, "time", 2) || DEFAULT_TIME,
      note: at(row, "note", noteIndex),
    });
  }
  return [...byCode.values()];
}

export type SyncResult<T extends Guest> = {
  guests: (T | Guest)[];
  added: number;
  updated: number;
  unchanged: number;
  removed: number;
};

const sameGuest = (a: Guest, b: Guest) => a.name === b.name && a.time === b.time && a.note === b.note;

function combine<T extends Guest>(existing: T[], incoming: Guest[], keepMissing: boolean): SyncResult<T> {
  const byCode = new Map(existing.map((g) => [normalizeCode(g.code), g]));
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  const fromFile = incoming.map((item) => {
    const current = byCode.get(item.code);
    byCode.delete(item.code);
    if (!current) {
      added++;
      return item;
    }
    if (sameGuest(current, item)) {
      unchanged++;
      return current;
    }
    updated++;
    return { ...current, ...item };
  });
  const missing = [...byCode.values()];
  return {
    guests: keepMissing ? [...missing, ...fromFile] : fromFile,
    added,
    updated,
    unchanged,
    removed: keepMissing ? 0 : missing.length,
  };
}

/** Uploading a file: the list on the site becomes exactly the file; guests not in it are removed. */
export function syncGuests<T extends Guest>(existing: T[], incoming: Guest[]): SyncResult<T> {
  return combine(existing, incoming, false);
}

/** Pasting rows with "merge": adds new guests and updates changed ones; nobody is removed. */
export function mergeGuests<T extends Guest>(existing: T[], incoming: Guest[]): SyncResult<T> {
  return combine(existing, incoming, true);
}

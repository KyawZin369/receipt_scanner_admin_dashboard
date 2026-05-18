import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

const INPUT_FORMATS = [
  "YYYY-MM-DDTHH:mm:ss",
  "YYYY-MM-DDTHH:mm:ss.SSSZ",
  "YYYY-MM-DD HH:mm:ss",
  "YYYY-MM-DD",
  "DD/MM/YYYY",
  "D/M/YYYY",
  "DD-MM-YYYY",
  "D-M-YYYY",
];

function parseDate(raw: string | undefined | null) {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  const direct = dayjs(value);
  if (direct.isValid()) return direct;
  const parsed = dayjs(value, INPUT_FORMATS, true);
  return parsed.isValid() ? parsed : null;
}

export function formatDate(raw: string | undefined | null, fallback = "—"): string {
  const parsed = parseDate(raw);
  return parsed ? parsed.format("YYYY-MM-DD") : fallback;
}

export function formatDateTime(raw: string | undefined | null, fallback = "—"): string {
  const parsed = parseDate(raw);
  return parsed ? parsed.format("YYYY-MM-DD HH:mm:ss") : fallback;
}

export function monthKeyFromDate(raw: string | undefined | null): string {
  const parsed = parseDate(raw);
  return parsed ? parsed.format("YYYY-MM") : "Unknown";
}

export function fileStampNow(): string {
  return dayjs().format("YYYY-MM-DD_HHmm");
}

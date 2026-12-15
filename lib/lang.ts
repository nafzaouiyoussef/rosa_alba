import { cookies } from "next/headers";
import type { Lang } from "./types";

/** Server-only: reads the language cookie (default Arabic; the language button saves "fr" to switch to French). */
export function getLang(): Lang {
  const v = cookies().get("lang")?.value;
  return v === "fr" ? "fr" : "ar";
}

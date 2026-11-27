"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { stripLocale } from "@/i18n/path";

/**
 * A number that goes up every time the person leaves `path`. Given as the `key` of a form, the form starts empty on every visit:
 * Next keeps the previous screen mounted with its state, so without it a form comes back as it was left. It reads the address,
 * so the component that uses it goes inside a <Suspense>.
 */
export function useVisitKey(path: string): number {
  const onThisPage = stripLocale(usePathname()).path === path;
  const [wasOnThisPage, setWasOnThisPage] = useState(onThisPage);
  const [visits, setVisits] = useState(0);
  if (wasOnThisPage !== onThisPage) {
    setWasOnThisPage(onThisPage);
    if (!onThisPage) setVisits((count) => count + 1);
  }
  return visits;
}

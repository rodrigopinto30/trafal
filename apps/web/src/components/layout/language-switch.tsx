"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "@/i18n/client";
import { locales } from "@/i18n/config";
import { stripLocale } from "@/i18n/path";

/**
 * Always-visible button of the top bar that shows the page in the other language: «ENG» on the Spanish site, «ESP» on the English
 * one, as plain text in the display font (no border or fill; the 44 px target stays). A plain form to POST /api/language, so the
 * whole page loads again in the new language. The page to come back to is read from the address bar when it is pressed: the
 * address the server rendered can be the one the proxy rewrote (the signed-in home is served from /home). Without JavaScript it
 * still works and leads to the home page.
 */
export function LanguageSwitch() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const page = useRef<HTMLInputElement>(null);

  function rememberPage() {
    if (page.current) page.current.value = stripLocale(window.location.pathname).path + window.location.search;
  }

  return (
    <form method="post" action="/api/language" className="shrink-0">
      <input type="hidden" name="locale" value={locales.find((other) => other !== locale)} />
      <input ref={page} type="hidden" name="next" defaultValue="/" />
      <button
        type="submit"
        onClick={rememberPage}
        aria-label={t("switchLanguageName")}
        title={t("switchLanguageHint")}
        className="inline-flex h-11 min-w-11 items-center justify-center rounded-md px-1.5 font-display text-sm font-bold tracking-[0.14em] text-foreground transition-colors duration-200 outline-none hover:text-cyan focus-visible:ring-2 focus-visible:ring-cyan motion-reduce:transition-none"
      >
        {t("switchLanguage")}
      </button>
    </form>
  );
}

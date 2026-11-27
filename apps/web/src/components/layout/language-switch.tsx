"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { useLocale, useTranslations } from "@/i18n/client";
import { locales } from "@/i18n/config";
import { stripLocale } from "@/i18n/path";

/**
 * Always-visible button of the top bar that shows the page in the other language: «ENG» on the Spanish site, «ESP» on the English
 * one. A plain form to POST /api/language, so the whole page loads again in the new language. The page to come back to is read from
 * the address bar when it is pressed: the address the server rendered can be the one the proxy rewrote (the signed-in home is
 * served from /home). Without JavaScript it still works and leads to the home page.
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
      <Button type="submit" variant="outline" onClick={rememberPage} aria-label={t("switchLanguageName")} title={t("switchLanguageHint")} className="min-w-11 rounded-full px-3 font-bold tracking-wide">
        {t("switchLanguage")}
      </Button>
    </form>
  );
}

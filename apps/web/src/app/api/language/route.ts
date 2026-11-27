import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE } from "@/i18n/config";
import { localizePath } from "@/i18n/path";
import { getAuthUser } from "@/lib/auth/dal";
import { LOCALE_COOKIE_OPTIONS } from "@/lib/auth/locale";
import { publicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { parseNextPath } from "@/lib/validation/common";
import { preferencesSchema } from "@/lib/validation/profile";

/**
 * The language switch of the top bar. It is a plain form and not a Server Action because the language is the root of every route
 * (and of its <html lang>): the browser has to load the whole page again, which a redirect after a POST does and a Server Action's
 * in-page navigation does not. It sends the person to the same page in the chosen language, remembers it on this device and, with
 * an account, saves it there too, so signing in again does not bring the previous one back. Only from this site's pages.
 */
export async function POST(request: NextRequest) {
  const site = new URL(publicEnv.siteUrl);
  if (request.headers.get("origin") !== site.origin) return new NextResponse(null, { status: 403 });

  const form = await request.formData();
  const page = parseNextPath(form.get("next")) ?? "/";
  const parsed = preferencesSchema.safeParse({ locale: form.get("locale") });
  if (!parsed.success) return NextResponse.redirect(new URL(page, site), 303);
  const chosen = parsed.data.locale;

  const user = await getAuthUser();
  if (user) {
    const supabase = await createClient();
    const { error } = await supabase.from("profile_private").update({ locale: chosen }).eq("id", user.id);
    if (error) console.error("[language] could not save the language in the account", error.code);
  }

  const response = NextResponse.redirect(new URL(localizePath(chosen, page), site), 303);
  response.cookies.set(LOCALE_COOKIE, chosen, LOCALE_COOKIE_OPTIONS);
  return response;
}

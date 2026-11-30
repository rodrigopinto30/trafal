"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CaptchaField, captchaEnabled } from "@/components/security/captcha-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useLocale, useTranslations } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { loginAction } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/forms";
import { useVisitKey } from "@/lib/use-visit-key";

type Props = { next: string; initialError?: string };

/** The sign-in form, empty on every visit to /login (Next keeps the previous screen mounted, with what was typed). */
export function LoginForm(props: Props) {
  return <LoginFields key={useVisitKey("/login")} {...props} />;
}

/**
 * Email and password. After a failed attempt both fields are emptied (the email is not given back by the server and React 19 empties
 * the uncontrolled field; the password lives in state) and the focus goes back to the email, with the error above.
 */
function LoginFields({ next, initialError }: Props) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(loginAction, initialFormState);
  const [password, setPassword] = useState("");
  const [captchaReady, setCaptchaReady] = useState(!captchaEnabled);
  const [handled, setHandled] = useState(state);
  const email = useRef<HTMLInputElement>(null);
  const message = state.message ?? (state.status === "idle" ? initialError : undefined);

  if (handled !== state) {
    setHandled(state);
    if (state.status === "error") setPassword("");
  }

  useEffect(() => {
    if (state.status === "error") email.current?.focus();
  }, [state]);

  return (
    <form action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="next" value={next} />
      {message ? <FormMessage>{message}</FormMessage> : null}

      <Field id="email" label={t("email")} error={state.fieldErrors?.email}>
        {(control) => (
          <Input {...control} ref={email} name="email" type="email" autoComplete="email" inputMode="email" required />
        )}
      </Field>

      <Field
        id="password"
        label={t("password")}
        error={state.fieldErrors?.password}
        aside={
          <Link href="/forgot-password" className="inline-flex min-h-11 items-center text-sm text-cyan hover:underline">
            {t("login.forgot")}
          </Link>
        }
      >
        {(control) => (
          <PasswordInput
            {...control}
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            showLabel={t("showPassword")}
            hideLabel={t("hidePassword")}
          />
        )}
      </Field>

      <CaptchaField action="login" resetKey={state} onReadyChange={setCaptchaReady} />

      <SubmitButton when="complete" disabled={pending || !captchaReady}>
        {pending ? t("login.submitting") : t("login.submit")}
      </SubmitButton>
    </form>
  );
}

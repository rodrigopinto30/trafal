"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** When a form is worth sending: «complete» when creating something, «changed» when editing what was saved. */
export type SubmitReadiness = "complete" | "changed";

type FormField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function fieldsOf(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(
    (element): element is FormField =>
      (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) && !element.disabled,
  );
}

/**
 * What the person filled in, as text, to tell whether the form changed: values, ticked boxes and chosen files of the named
 * fields. Hidden inputs are left out: they carry the page's own data (language, captcha token), not something the person edits.
 */
export function formSnapshot(form: HTMLFormElement): string {
  const parts: string[] = [];
  for (const field of fieldsOf(form)) {
    if (!field.name || field.type === "hidden") continue;
    if (field instanceof HTMLInputElement && (field.type === "checkbox" || field.type === "radio")) {
      parts.push(`${field.name}=${field.checked ? field.value : ""}`);
    } else if (field instanceof HTMLInputElement && field.type === "file") {
      const files = Array.from(field.files ?? []).map((file) => `${file.name}:${file.size}:${file.lastModified}`);
      parts.push(`${field.name}=${files.join("|")}`);
    } else {
      parts.push(`${field.name}=${field.value}`);
    }
  }
  return JSON.stringify(parts);
}

/**
 * Whether every field the form marks as required has something in it: text that is not only spaces, a ticked box, a chosen
 * option or file. Formats (a valid email, a long enough password) are left to the server, which explains what is wrong.
 */
export function requiredFieldsFilled(form: HTMLFormElement): boolean {
  return fieldsOf(form).every((field) => {
    if (!field.required) return true;
    if (field instanceof HTMLInputElement && field.type === "checkbox") return field.checked;
    if (field instanceof HTMLInputElement && field.type === "radio") return form.querySelector(`input[type="radio"][name="${CSS.escape(field.name)}"]:checked`) !== null;
    if (field instanceof HTMLInputElement && field.type === "file") return (field.files?.length ?? 0) > 0;
    return field.value.trim() !== "";
  });
}

type Props = ComponentProps<typeof Button> & {
  /** Which rule the form's own fields follow. Forms whose fields live in React state leave it out and pass `ready`. */
  when?: SubmitReadiness;
  /** An extra condition from the component (e.g. text kept in state is not empty, or the state differs from what was saved). */
  ready?: boolean;
  /** Changes after a successful save of a form that stays on screen: what was saved becomes the new starting point. */
  savedKey?: unknown;
};

/**
 * The submit button of a form, disabled until the form is worth sending. «complete»: every required field is filled in.
 * «changed»: something differs from how the form started (or from the last save). It starts disabled, also before JavaScript
 * loads, and follows what the person types, ticks or picks and what code writes into the form (React re-renders, resets).
 */
export function SubmitButton({ when, ready = true, savedKey, disabled, ...props }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const baseline = useRef<string | null>(null);
  const [formReady, setFormReady] = useState(when === undefined);

  useEffect(() => {
    const form = button.current?.form;
    if (!form || when === undefined) return;
    baseline.current ??= formSnapshot(form);
    const evaluate = () => setFormReady(when === "complete" ? requiredFieldsFilled(form) : formSnapshot(form) !== baseline.current);
    const afterReset = () => setTimeout(evaluate, 0);
    evaluate();
    form.addEventListener("input", evaluate);
    form.addEventListener("change", evaluate);
    form.addEventListener("reset", afterReset);
    const observer = new MutationObserver(evaluate);
    observer.observe(form, { subtree: true, childList: true, attributes: true, attributeFilter: ["value", "checked", "disabled", "required"] });
    return () => {
      form.removeEventListener("input", evaluate);
      form.removeEventListener("change", evaluate);
      form.removeEventListener("reset", afterReset);
      observer.disconnect();
    };
  }, [when]);

  useEffect(() => {
    const form = button.current?.form;
    if (savedKey === undefined || !form || when !== "changed") return;
    const timer = setTimeout(() => {
      baseline.current = formSnapshot(form);
      setFormReady(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [savedKey, when]);

  return <Button ref={button} type="submit" disabled={disabled || !formReady || !ready} {...props} />;
}

import { z } from "zod";
import { AVATAR_FORMATS, MAX_AVATAR_BYTES } from "@/lib/media/avatar";
import { GENRE_IDS, isCountryCode } from "@/lib/profile/catalog";
import { checkUsernameFormat, normalizeUsername } from "@/lib/username";
import { localeSchema } from "./common";
import { NAME_MAX } from "./profile-rules";
import { charLength, sanitizeLine, sanitizeMultiline, unique } from "./text";

/* ---------------------------------------------------------------------------------------------
 * Esquemas del perfil. Igual que en auth.ts, el `message` de cada regla es una CLAVE de traducción.
 *   · Onboarding: claves de «onboarding.errors» (las mismas que lanza la función SQL complete_onboarding).
 *   · Resto: claves de «settings.errors».
 * ------------------------------------------------------------------------------------------- */

export const ONBOARDING_FORM_ERROR_KEYS = ["invalid_username", "reserved_username", "invalid_first_name", "invalid_last_name", "generic"] as const;
export type OnboardingFormErrorKey = (typeof ONBOARDING_FORM_ERROR_KEYS)[number];

export const SETTINGS_FORM_ERROR_KEYS = [
  "invalid_first_name",
  "invalid_last_name",
  "bioTooLong",
  "cityTooLong",
  "invalidCountry",
  "invalidGenre",
  "generic",
] as const;
export type SettingsFormErrorKey = (typeof SETTINGS_FORM_ERROR_KEYS)[number];

export const BIO_MAX = 280;
export const CITY_MAX = 80;

/** Nombre o apellido: una línea, 1 a 50 caracteres, sin caracteres invisibles. Juntos forman el nombre público. */
function namePartSchema(invalidKey: "invalid_first_name" | "invalid_last_name") {
  return z
    .string()
    .transform(sanitizeLine)
    .refine((value) => charLength(value) >= 1 && charLength(value) <= NAME_MAX, invalidKey);
}

export const firstNameSchema = namePartSchema("invalid_first_name");
export const lastNameSchema = namePartSchema("invalid_last_name");

/** @usuario: se normaliza (minúsculas, sin acentos) y después se valida la forma y que no esté reservado. */
export const usernameSchema = z
  .string()
  .transform(normalizeUsername)
  .superRefine((value, ctx) => {
    const format = checkUsernameFormat(value);
    if (format === "invalid") ctx.addIssue({ code: "custom", message: "invalid_username" });
    if (format === "reserved") ctx.addIssue({ code: "custom", message: "reserved_username" });
  });

export const onboardingSchema = z.object({
  username: usernameSchema,
  firstName: firstNameSchema,
  lastName: lastNameSchema,
});

/** Lista de ids de un catálogo cerrado: sin repetidos y todos conocidos. */
function catalogList(allowed: readonly string[], invalidKey: string) {
  return z
    .array(z.string())
    .transform((values) => unique(values.map((value) => value.trim())))
    .superRefine((values, ctx) => {
      if (values.some((value) => !allowed.includes(value))) ctx.addIssue({ code: "custom", message: invalidKey });
    });
}

export const updateProfileSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  bio: z
    .string()
    .transform(sanitizeMultiline)
    .refine((value) => charLength(value) <= BIO_MAX, "bioTooLong"),
  city: z
    .string()
    .transform(sanitizeLine)
    .refine((value) => charLength(value) <= CITY_MAX, "cityTooLong")
    .transform((value) => value || null),
  country: z
    .string()
    .transform((value) => sanitizeLine(value).toUpperCase())
    .refine((value) => value === "" || isCountryCode(value), "invalidCountry")
    .transform((value) => value || null),
  favoriteGenres: catalogList(GENRE_IDS, "invalidGenre"),
});

/** Preferencias de la cuenta (por ahora, solo el idioma). */
export const preferencesSchema = z.object({ locale: localeSchema });

/** Foto de perfil tal como llega al servidor (ya recortada y reducida por el navegador). */
export const avatarUploadSchema = z.object({
  file: z
    .instanceof(File, { error: "missing" })
    .refine((file) => file.size > 0, "missing")
    .refine((file) => file.size <= MAX_AVATAR_BYTES, "tooLarge")
    .refine((file) => Object.values(AVATAR_FORMATS).some((format) => format.mime === file.type), "invalid"),
});

/** Seguir / dejar de seguir. */
export const followSchema = z.object({ targetId: z.uuid(), follow: z.boolean() });

/** Códigos de error de la foto de perfil (los traduce la interfaz en «settings.avatar.errors»). */
export const AVATAR_ERROR_KEYS = [
  "missing",
  "tooLarge",
  "invalid",
  "dimensions",
  "animated",
  "storage",
  "save",
  "rateLimited",
  "unauthenticated",
] as const;
export type AvatarErrorKey = (typeof AVATAR_ERROR_KEYS)[number];

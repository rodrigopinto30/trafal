import { expect, test } from "@playwright/test";
import { confirmationLink, waitForEmailHtml } from "./helpers/mailpit";
import { lettersOnly, logout, uniqueSuffix } from "./helpers/session";
import { signUpWithoutConsent } from "./helpers/supabase";

test("quien llega sin haber aceptado antes (como con Google) confirma 18+ y términos en el onboarding", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const suffix = uniqueSuffix(testInfo.project.name);
  const email = `e2e_${suffix}@tradfal.test`;
  const username = `sin_casilla_${lettersOnly(suffix)}`;

  await signUpWithoutConsent(email, "Tradfal12345");
  await page.goto(confirmationLink(await waitForEmailHtml(email)));
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/\/onboarding/);

  // No hay constancia previa: se pide acá, con la edad vigente.
  const adult = page.getByRole("checkbox", { name: /18 años o más/ });
  await expect(adult).toBeVisible();
  await expect(adult).not.toBeChecked();

  await page.getByLabel("Tu @usuario").fill(username);
  await expect(page.getByText("¡Está libre!")).toBeVisible();
  await page.getByLabel("Tu nombre").fill("Sin Casilla");

  // Sin la casilla (o sin nombre) el botón no se habilita; la base de datos también la exige.
  const enter = page.getByRole("button", { name: "Entrar a Tradfal" });
  await expect(enter).toBeDisabled();
  await adult.check();
  await expect(enter).toBeEnabled();
  await page.getByLabel("Tu nombre").fill("   ");
  await expect(enter).toBeDisabled();

  // Con la casilla tildada pero otro error (el @usuario no sirve): el error es el del @usuario y la casilla SIGUE tildada.
  await page.getByLabel("Tu nombre").fill("Sin Casilla");
  await page.getByLabel("Tu @usuario").fill("ab");
  await enter.click();
  await expect(page.getByText("Ese @usuario no es válido", { exact: false }).first()).toBeVisible();
  await expect(adult).toBeChecked();
  await page.getByLabel("Tu @usuario").fill(username);
  await expect(page.getByText("¡Está libre!")).toBeVisible();

  await page.getByLabel("Tu nombre").fill("Sin Casilla");
  await page.getByRole("button", { name: "Entrar a Tradfal" }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${username}$`));
  await logout(page);
});

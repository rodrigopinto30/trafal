import { expect, test } from "@playwright/test";
import { gotoReady, lettersOnly, registerAccount, uniqueSuffix } from "./helpers/session";

/**
 * The main button of a form starts disabled: a form to create something needs its required fields, and a form that edits saved
 * data needs a change (undoing the change disables it again, and so does saving).
 */

test("iniciar sesión se habilita recién con el email y la contraseña escritos", async ({ page }) => {
  await gotoReady(page, "/login");
  const submit = page.getByRole("button", { name: "Iniciar sesión", exact: true });
  await expect(submit).toBeDisabled();
  await page.getByLabel("Email").fill("alguien@tradfal.test");
  await expect(submit).toBeDisabled();
  await page.getByLabel("Contraseña", { exact: true }).fill("   ");
  await expect(submit).toBeDisabled();
  await page.getByLabel("Contraseña", { exact: true }).fill("una-clave");
  await expect(submit).toBeEnabled();
});

test("editar el perfil: sin cambios no se guarda, deshacer el cambio lo deshabilita y guardar también", async ({ page }, testInfo) => {
  test.setTimeout(150_000);
  const suffix = uniqueSuffix(testInfo.project.name);
  await registerAccount(page, { email: `e2e_ready_${suffix}@tradfal.test`, username: `ready_${lettersOnly(suffix)}`, displayName: "Persona Lista" });

  await gotoReady(page, "/settings/profile");
  const save = page.getByRole("button", { name: "Guardar cambios", exact: true });
  const city = page.getByLabel("Ciudad");
  await expect(save).toBeDisabled();

  await city.fill("Rosario");
  await expect(save).toBeEnabled();
  await city.fill("");
  await expect(save).toBeDisabled();

  const arcade = page.locator("label").filter({ hasText: /^Arcade$/ });
  await arcade.click();
  await expect(page.getByRole("checkbox", { name: "Arcade" })).toBeChecked();
  await expect(save).toBeEnabled();
  await arcade.click();
  await expect(save).toBeDisabled();

  await city.fill("Rosario");
  await save.click();
  await expect(page.locator("[data-sonner-toast]")).toHaveText(/Cambios guardados/);
  await expect(city).toHaveValue("Rosario");
  await expect(save).toBeDisabled();
  await city.fill("Córdoba");
  await expect(save).toBeEnabled();
});

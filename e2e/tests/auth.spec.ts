import { expect, test } from "@playwright/test";
import { gotoReady, loginWith, logout } from "./helpers/session";

test.describe("acceso", () => {
  test("contraseña incorrecta: muestra un error claro, vacía los dos campos y vuelve al email", async ({ page }) => {
    await loginWith(page, "valen@tradfal.test", "esto-no-es-la-clave1");
    await expect(page.getByRole("alert").filter({ hasText: "El email o la contraseña no coinciden." })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel("Email")).toHaveValue("");
    await expect(page.getByLabel("Contraseña", { exact: true })).toHaveValue("");
    await expect(page.getByLabel("Email")).toBeFocused();
  });

  test("al irse y volver a «Iniciar sesión», el formulario está vacío y sin el error anterior", async ({ page }) => {
    await loginWith(page, "valen@tradfal.test", "esto-no-es-la-clave1");
    await expect(page.getByRole("alert").filter({ hasText: "no coinciden" })).toBeVisible();
    await page.getByLabel("Email").fill("a-medio-escribir@tradfal.test");
    await page.getByLabel("Contraseña", { exact: true }).fill("a-medio-escribir1");

    await page.getByRole("link", { name: "Creá una gratis" }).click();
    await expect(page).toHaveURL(/\/signup$/);
    await page.getByRole("link", { name: "Iniciá sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);

    await expect(page.getByLabel("Email")).toHaveValue("");
    await expect(page.getByLabel("Contraseña", { exact: true })).toHaveValue("");
    await expect(page.getByRole("alert").filter({ hasText: "no coinciden" })).toHaveCount(0);
  });

  test("las rutas protegidas mandan a iniciar sesión y vuelven después", async ({ page }) => {
    await page.goto("/settings/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fsettings%2Fprofile/);

    await page.getByLabel("Email").fill("valen@tradfal.test");
    await page.getByLabel("Contraseña", { exact: true }).fill("tradfal123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await expect(page).toHaveURL(/\/settings\/profile$/);
    await expect(page.getByRole("heading", { level: 1, name: "Configuración" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Editar perfil" })).toBeVisible();
    await expect(page.getByLabel("Nombre", { exact: true })).toHaveValue("Valentina");
    await expect(page.getByLabel("Apellido", { exact: true })).toHaveValue("Ruiz");
    await logout(page);
  });

  test("una cuenta con sesión no ve el login: la manda al inicio", async ({ page }) => {
    await loginWith(page, "mateo@tradfal.test", "tradfal123");
    await expect(page).toHaveURL(/localhost:3000\/?$/);
    await page.goto("/login");
    await expect(page).toHaveURL(/localhost:3000\/?$/);
    await logout(page);
  });

  test("no se puede usar un destino externo en ?next (redirección abierta)", async ({ page }) => {
    await gotoReady(page, "/login?next=https%3A%2F%2Fevil.example%2Fphishing");
    await page.getByLabel("Email").fill("valen@tradfal.test");
    await page.getByLabel("Contraseña", { exact: true }).fill("tradfal123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/localhost:3000\/?$/);
    await logout(page);
  });

  test("recuperar contraseña: no revela si el email existe", async ({ page }) => {
    await gotoReady(page, "/forgot-password");
    await page.getByLabel("Email").fill("nadie-existe@tradfal.test");
    await page.getByRole("button", { name: "Mandame el link" }).click();
    await expect(page.getByRole("heading", { name: "Listo, revisá tu email" })).toBeVisible();
  });
});

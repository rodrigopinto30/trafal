import { expect, test } from "@playwright/test";
import { uniqueTitle, uploadAndPublishGame } from "./helpers/game";
import { gotoReady, lettersOnly, registerAccount, uniqueSuffix } from "./helpers/session";
import { playableGameZip } from "./helpers/zip";

/**
 * The owner deletes a game for good from its management page: the final button waits for the game's exact name, and afterwards
 * the game's page and its published files are gone.
 */
const GATEWAY = "http://127.0.0.1:4000";

test("el dueño elimina un juego escribiendo su nombre, y desaparece con sus archivos", async ({ page, request }, testInfo) => {
  test.setTimeout(180_000);
  const suffix = uniqueSuffix(testInfo.project.name);
  const username = `delete_${lettersOnly(suffix)}`;
  await registerAccount(page, { email: `e2e_delete_${suffix}@tradfal.test`, username, displayName: "Persona Borra" });
  const title = uniqueTitle("Para Borrar");
  const publicId = await uploadAndPublishGame(page, title, playableGameZip());
  const served = () => request.get(`${GATEWAY}/game.js`, { headers: { host: `${publicId}.games.localhost:4000`, "sec-fetch-dest": "script" } });
  expect((await served()).status()).toBe(200);

  await gotoReady(page, `/games/${publicId}/edit`);
  await page.getByRole("button", { name: "Eliminar juego" }).click();
  const dialog = page.getByRole("dialog", { name: `¿Eliminar «${title}»?` });
  const confirm = dialog.getByRole("button", { name: "Eliminar para siempre" });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel("Escribí el nombre del juego para confirmar").fill(title.toLowerCase());
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Eliminar juego" }).click();
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel("Escribí el nombre del juego para confirmar").fill(` ${title} `);
  await confirm.click();
  await expect(page).toHaveURL(new RegExp(`/u/${username}$`), { timeout: 30_000 });
  await expect(page.locator("[data-sonner-toast]")).toHaveText(/Eliminaste el juego/);
  await expect(page.getByRole("main").getByText(title).filter({ visible: true })).toHaveCount(0);

  await gotoReady(page, `/games/${publicId}`);
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esa página" })).toBeVisible();
  await expect.poll(async () => (await served()).status(), { timeout: 20_000, intervals: [1000] }).toBe(404);
});

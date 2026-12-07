import { DeleteGameButton } from "@/components/games/delete-game-button";
import { getTranslations } from "@/i18n/server";

/** The «Delete the game» block at the end of a game's edit page (only for drafts and published games). */
export async function DeleteGameSection({ gameId, title }: { gameId: string; title: string }) {
  const t = await getTranslations("gameManage");
  return (
    <section aria-labelledby="delete-game-title" className="grid gap-4 rounded-[28px] border border-coral/30 bg-card p-6 sm:p-8">
      <div>
        <h2 id="delete-game-title" className="font-display text-xl font-bold">
          {t("delete.sectionTitle")}
        </h2>
        <p className="mt-1 text-sm text-text-2">{t("delete.sectionText")}</p>
      </div>
      <div>
        <DeleteGameButton
          gameId={gameId}
          title={title}
          labels={{
            button: t("delete.button"),
            title: t("delete.title", { title }),
            text: t("delete.text"),
            confirmLabel: t("delete.confirmLabel"),
            confirm: t("delete.confirm"),
            deleting: t("delete.deleting"),
            cancel: t("delete.cancel"),
            close: t("delete.close"),
            deleted: t("delete.deleted"),
          }}
        />
      </div>
    </section>
  );
}

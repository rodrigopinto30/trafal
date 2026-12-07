"use server";

import { revalidatePath } from "next/cache";
import { getTranslationsFor } from "@/i18n/server";
import { getMyProfile } from "@/lib/auth/dal";
import { titleConfirms, type DeleteGameErrorKey } from "@/lib/games/delete-rules";
import { deleteMediaObject, deleteStoragePrefix } from "@/lib/storage/s3.server";
import { createClient } from "@/lib/supabase/server";
import { parseLocale } from "@/lib/validation/common";
import { deleteGameSchema, deletedGameFilesSchema } from "@/lib/validation/game";

export type DeleteGameResult = { ok: true; profilePath: string } | { ok: false; message: string };

const DATABASE_ERRORS: Record<string, DeleteGameErrorKey> = { game_moderated: "moderated", game_busy: "busy" };

/**
 * Deletes one of the signed-in person's games for good. The typed name is checked here again, the database decides who may delete
 * what (`delete_game`: only the owner, never a game moderation hid or removed) and returns its files, which are removed afterwards:
 * a file that cannot be removed is logged and does not undo the deletion.
 */
export async function deleteGameAction(rawGameId: unknown, rawConfirmation: unknown, rawLocale: unknown): Promise<DeleteGameResult> {
  const t = getTranslationsFor(parseLocale(rawLocale), "gameManage");
  const fail = (key: DeleteGameErrorKey): DeleteGameResult => ({ ok: false, message: t(`delete.errors.${key}`) });

  const parsed = deleteGameSchema.safeParse({ gameId: rawGameId, confirmation: rawConfirmation });
  if (!parsed.success) return fail("generic");
  const profile = await getMyProfile();
  if (!profile) return fail("generic");

  const supabase = await createClient();
  const { data: game } = await supabase.from("games").select("title").eq("id", parsed.data.gameId).eq("owner_id", profile.id).maybeSingle();
  if (!game) return fail("generic");
  if (!titleConfirms(parsed.data.confirmation, game.title)) return fail("confirmation");

  const { data, error } = await supabase.rpc("delete_game", { p_game_id: parsed.data.gameId });
  if (error) return fail(DATABASE_ERRORS[error.message] ?? "generic");

  const files = deletedGameFilesSchema.safeParse(data);
  if (files.success) {
    const removals = [
      ...files.data.objects.map((path) => deleteMediaObject(path)),
      ...files.data.folders.map((folder) => deleteStoragePrefix(folder.bucket, folder.prefix)),
    ];
    const results = await Promise.allSettled(removals);
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed > 0) console.error(`[delete game] ${failed} file(s) of game ${parsed.data.gameId} could not be removed`);
  } else {
    console.error("[delete game] unexpected file list from delete_game", files.error.issues);
  }

  revalidatePath("/", "layout");
  return { ok: true, profilePath: `/u/${profile.username}` };
}

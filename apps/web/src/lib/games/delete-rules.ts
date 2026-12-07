/** Whether what the person typed to confirm deleting a game is the game's name (spaces around it do not count). */
export function titleConfirms(typed: string, title: string): boolean {
  return typed.trim() !== "" && typed.trim() === title.trim();
}

export const DELETE_GAME_ERROR_KEYS = ["confirmation", "moderated", "busy", "generic"] as const;
export type DeleteGameErrorKey = (typeof DELETE_GAME_ERROR_KEYS)[number];

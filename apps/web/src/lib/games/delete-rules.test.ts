import { describe, expect, it } from "vitest";
import { deletedGameFilesSchema } from "@/lib/validation/game";
import { titleConfirms } from "./delete-rules";

describe("titleConfirms", () => {
  it("asks for the game's exact name, ignoring spaces around it", () => {
    expect(titleConfirms("Zona cero", "Zona cero")).toBe(true);
    expect(titleConfirms("  Zona cero ", "Zona cero")).toBe(true);
    expect(titleConfirms("zona cero", "Zona cero")).toBe(false);
    expect(titleConfirms("Zona", "Zona cero")).toBe(false);
    expect(titleConfirms("   ", "   ")).toBe(false);
  });
});

describe("deletedGameFilesSchema", () => {
  const owner = "a0000000-0000-0000-0000-000000000001";
  it("accepts the pictures and folders of a game", () => {
    const files = {
      objects: [`covers/${owner}/${"a".repeat(32)}.png`, `covers/${owner}/${"b".repeat(32)}.gif`],
      folders: [
        { bucket: "quarantine", prefix: "11111111-1111-1111-1111-111111111111/" },
        { bucket: "games", prefix: "zona-cero/" },
        { bucket: "media", prefix: "posts/55555555-5555-5555-5555-555555555501/" },
      ],
    };
    expect(deletedGameFilesSchema.safeParse(files).success).toBe(true);
  });
  it("refuses anything that could reach more than the game", () => {
    expect(deletedGameFilesSchema.safeParse({ objects: [], folders: [{ bucket: "games", prefix: "/" }] }).success).toBe(false);
    expect(deletedGameFilesSchema.safeParse({ objects: [], folders: [{ bucket: "games", prefix: "" }] }).success).toBe(false);
    expect(deletedGameFilesSchema.safeParse({ objects: [], folders: [{ bucket: "media", prefix: "../avatars/" }] }).success).toBe(false);
    expect(deletedGameFilesSchema.safeParse({ objects: [], folders: [{ bucket: "media-hidden", prefix: "posts/x/" }] }).success).toBe(false);
    expect(deletedGameFilesSchema.safeParse({ objects: ["avatars/someone/photo.webp"], folders: [] }).success).toBe(false);
  });
});

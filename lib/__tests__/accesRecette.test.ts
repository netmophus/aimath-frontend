import { describe, expect, it } from "vitest";
import { appliquerAccesRecette, ENTETE_ACCES_RECETTE } from "../accesRecette";

describe("verrou d'accès de la recette", () => {
  it("ajoute l'en-tête quand la clé est définie", () => {
    const h = new Headers({ authorization: "Bearer x" });
    appliquerAccesRecette(h, " cle-secrete ");
    expect(h.get(ENTETE_ACCES_RECETTE)).toBe("cle-secrete");
    expect(h.get("authorization")).toBe("Bearer x");
  });
  it("n'ajoute rien sans clé (production)", () => {
    const h = new Headers();
    appliquerAccesRecette(h, undefined);
    appliquerAccesRecette(h, "  ");
    expect(h.has(ENTETE_ACCES_RECETTE)).toBe(false);
  });
  it("écrase une valeur envoyée par le navigateur", () => {
    const h = new Headers({ [ENTETE_ACCES_RECETTE]: "forgee" });
    appliquerAccesRecette(h, undefined);
    expect(h.has(ENTETE_ACCES_RECETTE)).toBe(false);
    appliquerAccesRecette(h, "vraie");
    expect(h.get(ENTETE_ACCES_RECETTE)).toBe("vraie");
  });
});

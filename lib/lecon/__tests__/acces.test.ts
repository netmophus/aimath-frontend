import { describe, expect, it } from "vitest";

import type { LeconEleve } from "@/lib/eleveApi";
import { appliquerDroitsLocaux, aDuPremiumVerrouille, estVerrouillee } from "@/lib/lecon/acces";
import { etatRubrique, rubriquesVerrouillees } from "@/lib/lecon/rubriques";

const base = (extra: Partial<LeconEleve> = {}): LeconEleve =>
  ({
    id: 1, titre: "L", notion: {} as LeconEleve["notion"], histoire: "H", objectifs_pedagogiques: "O", prerequis_texte: "P",
    cours_redige: "C".repeat(900), demonstrations: "D", a_retenir: "R", sujet_examen: "Énoncé\n\n## Corrigé\nSECRET",
    simuler_pour_comprendre: "S", pour_aller_plus_loin: "PL", videos: [{ titre: "v", url: "u", description: "", ordre: 1 }], ressources: [],
    exercices: [{ id: 1, enonce: "E1", corrige: "SECRET1", difficulte: "moyen", ordre: 1, enonce_verrouille: false, corrige_verrouille: false }],
    verrouille: false,
    acces: {
      cours: { premium: false, verrouille: false }, sujet_corrige: { premium: true, verrouille: false },
      exercices_corrections: { premium: true, verrouille: false }, demonstrations: { premium: false, verrouille: false },
    },
    ...extra,
  }) as LeconEleve;

describe("droits par rubrique (élève)", () => {
  it("cadenas seulement sur les rubriques verrouillées", () => {
    const l = base({
      acces: { cours: { premium: false, verrouille: false }, demonstrations: { premium: true, verrouille: true }, plus_loin: { premium: false, verrouille: false } },
      demonstrations: "",
      pour_aller_plus_loin: "",
    });
    expect([...rubriquesVerrouillees(l)]).toEqual(["demonstrations"]);
    expect(etatRubrique("demonstrations", l)).toBe("verrouille");
    expect(etatRubrique("plus_loin", l)).toBe("vide");
    expect(aDuPremiumVerrouille(l.acces)).toBe(true);
    expect(estVerrouillee(l.acces, "cours")).toBe(false);
  });

  it("anciennes copies sans droits : repli sur la leçon entière", () => {
    const l = base({ acces: undefined, verrouille: true });
    expect(etatRubrique("demonstrations", l)).toBe("verrouille");
    expect(etatRubrique("exercices", l)).toBe("verrouille");
  });

  it("rubrique exercices non verrouillée si un énoncé est gratuit", () => {
    const ex = (v: boolean) => ({ id: 1, enonce: v ? "" : "E", corrige: "", difficulte: "moyen" as const, ordre: 1, enonce_verrouille: v });
    expect(etatRubrique("exercices", base({ exercices: [ex(true), ex(false)] }))).toBe("contenu");
    expect(etatRubrique("exercices", base({ exercices: [ex(true), ex(true)] }))).toBe("verrouille");
  });

  it("copie hors-ligne : un abonnement échu retire le contenu Premium téléchargé", () => {
    const l = appliquerDroitsLocaux(base(), false);
    expect(l.exercices[0].corrige).toBe("");
    expect(l.exercices[0].enonce).toBe("E1");
    expect(l.exercices[0].corrige_verrouille).toBe(true);
    expect(l.sujet_examen).toBe("Énoncé\n\n");
    expect(l.sujet_corrige_verrouille).toBe(true);
    expect(JSON.stringify(l)).not.toContain("SECRET");
    expect(l.demonstrations).toBe("D"); // réglée gratuite : conservée
  });

  it("copie hors-ligne avec abonnement actif : intacte", () => {
    const l = base();
    expect(appliquerDroitsLocaux(l, true)).toBe(l);
  });

  it("copie hors-ligne : cours Premium réduit à l'aperçu", () => {
    const l = appliquerDroitsLocaux(base({ acces: { cours: { premium: true, verrouille: false } } }), false);
    expect(l.cours_redige.length).toBe(500);
    expect(l.videos).toEqual([]);
    expect(l.verrouille).toBe(true);
  });
});

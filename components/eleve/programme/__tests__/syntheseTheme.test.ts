import { describe, expect, it } from "vitest";

import type { ThemeEleve } from "@/lib/eleveApi";
import { analyserTitreTheme, libelleDisponibilite, syntheseTheme } from "../syntheseTheme";

const notion = (id: number, pub: boolean) => ({ id, titre: `n${id}`, ordre: id, a_lecon_publiee: pub, lecon_id: pub ? id : null, lecon_est_gratuite: pub ? true : null });
const theme = (chapitres: ThemeEleve["chapitres"]): ThemeEleve => ({ id: 1, titre: "T", volume_horaire: null, ordre: 1, chapitres });

describe("syntheseTheme", () => {
  it("compte chapitres, notions et leçons publiées à partir des données, sans les confondre", () => {
    const s = syntheseTheme(theme([{ id: 1, titre: "a", ordre: 1, notions: [notion(1, true), notion(2, false)] }, { id: 2, titre: "b", ordre: 2, notions: [notion(3, true)] }]));
    expect(s).toStrictEqual({ nbChapitres: 2, nbNotions: 3, nbLecons: 2, statut: "partiel" });
    expect(libelleDisponibilite(s)).toBe("2/3 leçons disponibles");
  });
  it("statuts : à venir, disponible", () => {
    const venir = syntheseTheme(theme([{ id: 1, titre: "a", ordre: 1, notions: [notion(1, false), notion(2, false)] }]));
    expect(venir.statut).toBe("a_venir");
    expect(libelleDisponibilite(venir)).toBe("2 notions à venir");
    expect(syntheseTheme(theme([{ id: 1, titre: "a", ordre: 1, notions: [notion(1, true)] }])).statut).toBe("disponible");
  });
  it("thème sans chapitre : zéro partout, à venir", () => {
    expect(syntheseTheme(theme([]))).toStrictEqual({ nbChapitres: 0, nbNotions: 0, nbLecons: 0, statut: "a_venir" });
  });
  it("analyserTitreTheme retire le préfixe « Thème N — » sinon garde le titre et la position", () => {
    expect(analyserTitreTheme("Thème 2 — Nombres complexes", 5)).toStrictEqual({ numero: "2", titreAffiche: "Nombres complexes" });
    expect(analyserTitreTheme("Mécanique", 1)).toStrictEqual({ numero: "1", titreAffiche: "Mécanique" });
  });
});

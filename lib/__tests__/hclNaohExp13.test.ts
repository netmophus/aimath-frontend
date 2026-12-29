import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp13";
import { DEFAUT, calcul13, type E13 } from "@/components/labo-hcl-naoh/exp/13/calcul";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import type { Defi } from "@/lib/solutionsChimie/types";
import { parcourirDefis, verifierStructure, MAUVAIS_NOMBRES } from "./hclNaohCommun";

/** Lit le premier nombre « m{,}d\times10^{e} » (ou décimal) d'une donnée KaTeX, après le signe égal. */
function lireTex(s: string, cle: string): number {
  const i = s.indexOf(cle);
  const t = s.slice(i + cle.length).replace(/\\ /g, " ");
  const m = /^\s*(\d+)(?:(?:\{,\}|,)(\d+))?(?:\\times10\^\{(-?\d+)\})?/.exec(t);
  if (!m) throw new Error(`nombre introuvable dans ${s}`);
  return Number(`${m[1]}.${m[2] ?? "0"}e${m[3] ?? "0"}`);
}
const formes = (x: number): string[] => {
  const [m, e] = x.toExponential(6).split("e");
  return [String(x), String(x).replace(".", ","), `${m.replace(".", ",")}e${e}`, `${m}e${e}`, `${m.replace(".", ",")}×10^${Number(e)}`, `${m.replace(".", ",")}×10^${e.replace("+", "")}`];
};

describe("Exp 13 — structure", () => {
  it("structure et textes", () => verifierStructure(def, 13));
  it("titre et objectif conformes au registre", () => {
    expect(def.famille).toBe("preparation");
    expect(def.objectifs).toEqual([6]);
  });
});

describe("Exp 13 — calculs recalculés indépendamment", () => {
  const mission = (p: Partial<E13>): E13 => ({ ...DEFAUT, ...p });
  it("mission par défaut : V1 = 10 mL, C2 = 0,01, pH 1 puis 2", () => {
    const c = calcul13(DEFAUT);
    expect(c.V1).toBeCloseTo(10, 12);
    expect(c.C2vise).toBeCloseTo(0.01, 12);
    expect(c.pH1).toBeCloseTo(1, 12);
    expect(c.pH2vise).toBeCloseTo(2, 12);
    expect(c.pipetteExiste).toBe(true);
    expect(c.C2reel).toBeNull();
  });
  it("dilution réussie : trait atteint, écart nul", () => {
    const c = calcul13(mission({ pip: 10, fiole: 100, transfere: true, eau: 90 }));
    expect(c.Vfinal).toBe(100);
    expect(c.niveau).toBe("trait");
    expect(c.C2reel).toBeCloseTo(0.01, 12);
    expect(c.Freel).toBeCloseTo(10, 12);
    expect(c.ecart!).toBeCloseTo(0, 12);
    expect(c.pipetteOk && c.fioleOk).toBe(true);
  });
  it("trait dépassé de 5 mL : 0,1×10/105 et écart −4,76 %", () => {
    const c = calcul13(mission({ pip: 10, fiole: 100, transfere: true, eau: 95 }));
    expect(c.niveau).toBe("dessus");
    expect(c.C2reel!).toBeCloseTo(1 / 105, 12);
    expect(c.ecart!).toBeCloseTo(100 / 105 - 1, 12);
    expect(c.pH2reel!).toBeCloseTo(-Math.log10(1 / 105), 10);
  });
  it("trait non atteint : concentration trop grande", () => {
    const c = calcul13(mission({ pip: 10, fiole: 100, transfere: true, eau: 85 }));
    expect(c.niveau).toBe("sous");
    expect(c.ecart!).toBeGreaterThan(0);
    expect(c.C2reel!).toBeCloseTo(0.1 * 10 / 95, 12);
  });
  it("soude : 0,05 mol/L, F = 5, V2 = 100 → V1 = 20 mL, C2 = 0,01, pH 12,70 puis 12,00", () => {
    const c = calcul13(mission({ sol: "NaOH", C1txt: "0,05", F: 5, V2: 100, pip: 20, fiole: 100, transfere: true, eau: 80 }));
    expect(c.V1).toBe(20);
    expect(c.pH1).toBeCloseTo(14 + Math.log10(0.05), 12);
    expect(c.pH1).toBeCloseTo(12.69897, 4);
    expect(c.pH2reel!).toBeCloseTo(12, 10);
  });
  it("pipette inadaptée : C2 = C1·pip/Vfinal", () => {
    const c = calcul13(mission({ pip: 20, fiole: 100, transfere: true, eau: 80 }));
    expect(c.pipetteOk).toBe(false);
    expect(c.C2reel!).toBeCloseTo(0.02, 12);
  });
  it("volume à prélever sans pipette existante est signalé", () => {
    const c = calcul13(mission({ F: 20, V2: 50 }));
    expect(c.V1).toBe(2.5);
    expect(c.pipetteExiste).toBe(false);
  });
  it("hors domaine signalé", () => {
    expect(calcul13(mission({ C1txt: "1e-5", F: 100 })).horsDomaine).toBe(true);
    expect(calcul13(mission({ C1txt: "0,5" })).horsDomaine).toBe(true);
    expect(calcul13(DEFAUT).horsDomaine).toBe(false);
  });
  it("entrées invalides : message clair, jamais NaN ni Infinity", () => {
    const cas: Array<Partial<E13>> = [{ C1txt: "" }, { C1txt: "abc" }, { C1txt: "-0,1" }, { C1txt: "0" }, { C1txt: "1e999" }, { F: 0.5 }, { F: NaN }, { V2: 0 }, { V2: -5 }, { eau: NaN }, { pip: NaN, fiole: Infinity, eau: -3, transfere: true }];
    for (const p of cas) {
      const c = calcul13(mission(p));
      expect(JSON.stringify(c), JSON.stringify(p)).not.toMatch(MAUVAIS_NOMBRES);
      for (const v of Object.values(c)) if (typeof v === "number") expect(Number.isFinite(v), JSON.stringify(p)).toBe(true);
    }
    expect(calcul13(mission({ C1txt: "abc" })).erreur).toMatch(/nombre/);
    expect(calcul13(mission({ F: 0.5 })).erreur).toMatch(/supérieur ou égal à 1/);
    expect(calcul13(mission({ V2: 0 })).erreur).toMatch(/volume/i);
    expect(calcul13(mission({ C1txt: "0,1e-1" })).erreur).toBeNull();
  });
  it("saisie à virgule et notation scientifique pour C1", () => {
    for (const t of ["0,05", "0.05", "5e-2", "5×10^-2", "5,0e-2"]) expect(calcul13(mission({ C1txt: t })).C1).toBeCloseTo(0.05, 12);
  });
});

describe("Exp 13 — étapes et guidées", () => {
  it("8 étapes de la mission", () => expect(def.etapes.length).toBe(8));
  it("manipulee et observations sur les états de départ", () => {
    const g = def.guidees;
    expect(g.length).toBe(4);
    const e1 = { ...DEFAUT, ...g[0].depart };
    expect(g[0].manipulee!(e1)).toBe(false);
    expect(g[0].manipulee!({ ...e1, pip: 5, fiole: 100, transfere: true, eau: 95 })).toBe(false);
    expect(g[0].manipulee!({ ...e1, pip: 10, fiole: 100, transfere: true, eau: 90 })).toBe(true);
    const o1 = g[0].observation({ ...e1, pip: 10, fiole: 100, transfere: true, eau: 90 });
    expect(o1).toContain("1,0×10⁻²");
    expect(o1).toContain("5,0×10⁻³");
    const e2 = { ...DEFAUT, ...g[1].depart };
    expect(g[1].manipulee!(e2)).toBe(false);
    expect(g[1].manipulee!({ ...e2, eau: 90 })).toBe(true);
    expect(g[1].manipulee!({ ...e2, eau: 95 })).toBe(false);
    const e3 = { ...DEFAUT, ...g[2].depart };
    expect(g[2].manipulee!(e3)).toBe(false);
    expect(g[2].manipulee!({ ...e3, eau: 95 })).toBe(true);
    expect(g[2].observation({ ...e3, eau: 95 })).toContain("9,5×10⁻³");
    const e4 = { ...DEFAUT, ...g[3].depart };
    expect(g[3].manipulee!(e4)).toBe(false);
    expect(g[3].manipulee!({ ...e4, pip: 20, fiole: 100, transfere: true, eau: 80 })).toBe(false);
    const ok4 = { ...e4, pip: 20, fiole: 100, transfere: true, eau: 75 };
    expect(g[3].manipulee!(ok4)).toBe(true);
    expect(g[3].observation(ok4)).toContain("12,7");
    // pH obtenu : 14 + log(0,05 × 20 / 95) = 12,02 > 12,00 (bonne = « supérieur »)
    expect(calcul13(ok4).pH2reel!).toBeCloseTo(14 + Math.log10((0.05 * 20) / 95), 10);
    expect(calcul13(ok4).pH2reel!).toBeGreaterThan(12);
    expect(g[3].prediction.bonne).toBe(2);
    // observations sans valeur révélée à l'ouverture, sans écriture « 100 × 10⁻³ »
    for (const gu of g) expect(gu.observation({ ...DEFAUT, ...gu.depart })).not.toMatch(/× 10⁻³/);
    for (const gu of g) {
      const p = gu.prediction;
      expect(p.bonne).toBeLessThan(p.choix.length);
    }
  });
  it("chaque étape applique un état valide sans NaN", () => {
    for (const et of def.etapes) {
      const c = calcul13({ ...DEFAUT, ...et.etat });
      expect(c.erreur).toBeNull();
      expect(JSON.stringify(c)).not.toMatch(MAUVAIS_NOMBRES);
    }
    const f = calcul13({ ...DEFAUT, ...def.etapes[7].etat });
    expect(f.C2reel!).toBeCloseTo(0.1 * 10 / 105, 12);
    expect(def.etapes[5].etat).toMatchObject({ eau: 90 });
  });
  it("exemples valides", () => {
    for (const x of def.exemples!) expect(calcul13({ ...DEFAUT, ...x.etat }).erreur).toBeNull();
  });
});

describe("Exp 13 — défis (120 graines)", () => {
  it("réponses attendues correctes, mauvaises refusées, formes équivalentes", () => {
    parcourirDefis(def, (d: Defi<unknown>, rang) => {
      const dd = d as Defi<E13>;
      const donn = dd.donnees.join(" | ");
      if (dd.saisie === "nombre") {
        const a = dd.nombre!.attendu;
        // Recalcul indépendant à partir des données affichées
        if (rang === 1) {
          const C1 = lireTex(donn, "C_1="), C2 = lireTex(donn, "C_2="), V2 = lireTex(donn, "V_2=");
          expect(a).toBeCloseTo((V2 * C2) / C1, 9);
        } else if (rang === 2) {
          const C1 = lireTex(donn, "C_1="), V1 = lireTex(donn, "V_1="), V2 = lireTex(donn, "V_2=");
          expect(a / ((C1 * V1) / V2)).toBeCloseTo(1, 9);
        } else if (rang === 3) {
          const C1 = lireTex(donn, "C_1="), F = lireTex(donn, "F=");
          const base = dd.correction.includes("14") ? 14 + Math.log10(C1 / F) : -Math.log10(C1 / F);
          expect(a).toBeCloseTo(base, 9);
        } else if (rang === 4) {
          const C1 = lireTex(donn, "C_1="), V1 = lireTex(donn, "V_1="), Vf = lireTex(donn, "volume final lu est $");
          expect(a / ((C1 * V1) / Vf)).toBeCloseTo(1, 9);
        }
        for (const f of formes(a)) expect(verifierNombre(dd, f).etat, `${f} pour ${a}`).toBe("juste");
        expect(verifierNombre(dd, String(a * 1.5)).etat).toBe("faux");
        expect(verifierNombre(dd, String(a * 0.5)).etat).toBe("faux");
        expect(verifierNombre(dd, "abc").etat).toBe("invalide");
        expect(verifierNombre(dd, "").etat).toBe("invalide");
      } else if (dd.saisie === "choix") {
        const { bonne, options } = dd.choix!;
        expect(verifierChoix(dd, bonne).etat).toBe("juste");
        expect(verifierChoix(dd, (bonne + 1) % options.length).etat).toBe("faux");
        expect(verifierChoix(dd, null).etat).toBe("invalide");
      } else {
        const dep = { ...DEFAUT, ...dd.etat!.depart } as E13;
        const c0 = calcul13(dep);
        expect(c0.erreur).toBeNull();
        expect(verifierEtat(dd, dep).etat).toBe("faux");
        const bon: E13 = { ...dep, pip: c0.V1, fiole: dep.V2, transfere: true, eau: dep.V2 - c0.V1 };
        expect(verifierEtat(dd, bon).etat).toBe("juste");
        expect(verifierEtat(dd, { ...bon, eau: bon.eau + 3 }).etat).toBe("faux");
        expect(verifierEtat(dd, { ...bon, pip: c0.V1 * 2 }).etat).toBe("faux");
        expect((PIPETTES_OK as readonly number[]).includes(c0.V1)).toBe(true);
      }
    });
  });
  it("tirage reproductible et renouvelé", () => {
    for (const g of def.defis) {
      const a = JSON.stringify(g.tirer(creerRng(5)).donnees);
      expect(JSON.stringify(g.tirer(creerRng(5)).donnees)).toBe(a);
      const variantes = new Set(Array.from({ length: 40 }, (_, k) => JSON.stringify(g.tirer(creerRng(k + 1)).donnees)));
      expect(variantes.size).toBeGreaterThan(3);
    }
  });
  it("réponse du défi d6 cohérente avec le calcul", () => {
    // pipette plus petite : C2 plus petite ; trait dépassé : C2 plus petite ; trait non atteint ou pipette plus grande : plus grande
    const e = { ...DEFAUT, fiole: 100, transfere: true };
    expect(calcul13({ ...e, pip: 5, eau: 95 }).ecart!).toBeLessThan(0);
    expect(calcul13({ ...e, pip: 20, eau: 80 }).ecart!).toBeGreaterThan(0);
  });
});

const PIPETTES_OK = [1, 2, 5, 10, 20, 25, 50];

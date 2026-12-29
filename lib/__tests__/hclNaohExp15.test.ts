import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp15";
import { DEFAUT, MAX_ETAPES, calcul15, corrigerEtape, type E15 } from "@/components/labo-hcl-naoh/exp/15/calcul";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import type { Defi } from "@/lib/solutionsChimie/types";
import { MAUVAIS_NOMBRES, parcourirDefis, verifierStructure } from "./hclNaohCommun";

/** Lit un nombre « m{,}d\times10^{e} » placé après `cle`. */
function lireTex(s: string, cle: string): number {
  const t = s.slice(s.indexOf(cle) + cle.length);
  const m = /^\s*(\d+)(?:(?:\{,\}|,)(\d+))?(?:\\times10\^\{(-?\d+)\})?/.exec(t);
  if (!m) throw new Error(`nombre introuvable dans ${s}`);
  return Number(`${m[1]}.${m[2] ?? "0"}e${m[3] ?? "0"}`);
}
const paires = (s: string): Array<[number, number]> => [...s.matchAll(/prélever \$(\d+)\\ \\mathrm\{mL\}\$, compléter à \$(\d+)/g)].map((x) => [Number(x[1]), Number(x[2])]);
const formes = (x: number): string[] => {
  const [m, e] = x.toExponential(6).split("e");
  return [String(x), String(x).replace(".", ","), `${m.replace(".", ",")}e${e}`, `${m}e${e}`, `${m.replace(".", ",")}×10^${Number(e)}`];
};
const e15 = (p: Partial<E15>): E15 => ({ ...DEFAUT, ...p });
const D10 = { V1: 10, V2: 100 };

describe("Exp 15 — structure", () => {
  it("structure et textes", () => verifierStructure(def, 15));
  it("famille et objectifs", () => {
    expect(def.famille).toBe("preparation");
    expect(def.objectifs).toEqual([6]);
  });
});

describe("Exp 15 — calculs recalculés indépendamment", () => {
  it("deux dilutions par dix de HCl 0,1 : 1e-2, 1e-3 ; pH 2 puis 3 ; F total 100", () => {
    const c = calcul15(DEFAUT);
    expect(c.lignes.map((l) => l.Cfin)).toEqual([expect.closeTo(0.01, 12), expect.closeTo(0.001, 12)]);
    expect(c.lignes.map((l) => l.pH)).toEqual([expect.closeTo(2, 10), expect.closeTo(3, 10)]);
    expect(c.Ftotal).toBeCloseTo(100, 10);
    expect(c.pH0).toBeCloseTo(1, 12);
    expect(c.horsDomaine).toBe(false);
  });
  it("facteurs 5 puis 20 : F total = 100, C = 1e-3 pour 0,1", () => {
    const c = calcul15(e15({ etapes: [{ V1: 20, V2: 100 }, { V1: 5, V2: 100 }] }));
    expect(c.lignes[0].F).toBe(5);
    expect(c.lignes[1].F).toBe(20);
    expect(c.Ftotal).toBe(100);
    expect(c.Cfinale).toBeCloseTo(0.1 / 100, 12);
  });
  it("soude : 0,1 → trois dilutions par dix : pH 13 → 12, 11, 10", () => {
    const c = calcul15(e15({ sol: "NaOH", etapes: [D10, D10, D10] }));
    expect(c.pH0).toBeCloseTo(13, 12);
    expect(c.lignes.map((l) => l.pH)).toEqual([expect.closeTo(12, 10), expect.closeTo(11, 10), expect.closeTo(10, 10)]);
    expect(c.Cfinale).toBeCloseTo(1e-4, 14);
  });
  it("produit des facteurs et chaîne Cdebut/Cfin cohérentes", () => {
    const c = calcul15(e15({ C0txt: "0,05", etapes: [{ V1: 25, V2: 100 }, { V1: 2, V2: 25 }, { V1: 5, V2: 250 }] }));
    expect(c.Ftotal).toBeCloseTo(4 * 12.5 * 50, 9);
    expect(c.lignes[1].Cdebut).toBeCloseTo(c.lignes[0].Cfin, 14);
    expect(c.Cfinale).toBeCloseTo(0.05 / 2500, 14);
    expect(c.pHfinal).toBeCloseTo(-Math.log10(0.05 / 2500), 10);
  });
  it("dilution directe équivalente", () => {
    const c = calcul15(DEFAUT);
    expect(c.directe.V1).toBeCloseTo(10, 10);
    expect(c.directe.pipetteExiste).toBe(true);
    expect(c.directe.tropPetit).toBe(false);
    const g = calcul15(e15({ etapes: [D10, D10, D10, D10] }));
    expect(g.directe.V1).toBeCloseTo(0.1, 10);
    expect(g.directe.tropPetit).toBe(true);
  });
  it("sortie du domaine signalée", () => {
    expect(calcul15(e15({ C0txt: "0,001", etapes: [D10, D10, D10, D10] })).horsDomaine).toBe(true);
    expect(calcul15(e15({ C0txt: "0,001", etapes: [D10, D10, D10] })).horsDomaine).toBe(false);
    expect(calcul15(e15({ C0txt: "0,5" })).horsDomaine).toBe(true);
  });
  it("étapes sans dilution (F = 1) signalées", () => {
    expect(calcul15(e15({ etapes: [{ V1: 100, V2: 100 }] })).sansDilution).toEqual([1]);
  });
  it("entrées invalides : message clair, jamais NaN", () => {
    const cas: Array<Partial<E15>> = [
      { C0txt: "" }, { C0txt: "x" }, { C0txt: "0" }, { C0txt: "-1" }, { C0txt: "1e999" },
      { etapes: [] }, { etapes: [{ V1: 0, V2: 100 }] }, { etapes: [{ V1: 50, V2: 10 }] }, { etapes: [{ V1: NaN, V2: 100 }] }, { etapes: [{ V1: 10, V2: Infinity }] },
      { etapes: Array.from({ length: MAX_ETAPES + 1 }, () => D10) },
    ];
    for (const p of cas) {
      const c = calcul15(e15(p));
      expect(c.erreur, JSON.stringify(p)).toBeTruthy();
      expect(JSON.stringify(c)).not.toMatch(MAUVAIS_NOMBRES);
    }
    expect(calcul15(e15({ etapes: [{ V1: 50, V2: 10 }] })).erreur).toMatch(/inférieur/);
    expect(calcul15(e15({ etapes: [] })).erreur).toMatch(/au moins une/);
  });
  it("corrigerEtape ramène à une verrerie cohérente", () => {
    expect(corrigerEtape({ V1: 25, V2: 10 })).toEqual({ V1: 5, V2: 10 });
    expect(corrigerEtape({ V1: 10, V2: 100 })).toEqual({ V1: 10, V2: 100 });
    expect(corrigerEtape({ V1: 3, V2: 77 })).toEqual({ V1: 25, V2: 100 });
  });
});

describe("Exp 15 — étapes, guidées, exemples", () => {
  it("8 étapes avec états valides", () => {
    expect(def.etapes.length).toBe(8);
    for (const et of def.etapes) expect(calcul15({ ...DEFAUT, ...et.etat }).erreur).toBeNull();
    expect(calcul15({ ...DEFAUT, ...def.etapes[2].etat }).pHfinal).toBeCloseTo(4, 10);
    expect(calcul15({ ...DEFAUT, ...def.etapes[6].etat }).Cfinale).toBeCloseTo(1e-7, 20);
    expect(calcul15({ ...DEFAUT, ...def.etapes[6].etat }).horsDomaine).toBe(true);
  });
  it("manipulee des guidées", () => {
    const [g1, g2, g3, g4] = def.guidees;
    const d1 = e15(g1.depart);
    expect(g1.manipulee!(d1)).toBe(false);
    expect(g1.manipulee!({ ...d1, etapes: [D10, D10] })).toBe(true);
    expect(g1.observation({ ...d1, etapes: [D10, D10] })).toContain("3");
    const d2 = e15(g2.depart);
    expect(g2.manipulee!(d2)).toBe(false);
    expect(g2.manipulee!({ ...d2, etapes: [D10, { V1: 20, V2: 100 }, { V1: 5, V2: 10 }] })).toBe(true);
    expect(g2.manipulee!({ ...d2, etapes: [D10, { V1: 5, V2: 10 }, { V1: 20, V2: 100 }] })).toBe(false);
    const d3 = e15(g3.depart);
    expect(g3.manipulee!({ ...d3, etapes: [D10, D10, D10] })).toBe(true);
    expect(g3.manipulee!(d3)).toBe(false);
    expect(g3.observation({ ...d3, etapes: [D10, D10, D10] })).toContain("10");
    const d4 = e15(g4.depart);
    expect(g4.manipulee!(d4)).toBe(false);
    expect(g4.manipulee!({ ...d4, etapes: [D10, D10, D10, D10] })).toBe(true);
    expect(g4.observation({ ...d4, etapes: [D10, D10, D10, D10] })).toContain("6,79");
  });
  it("exemples valides", () => {
    for (const x of def.exemples!) expect(calcul15({ ...DEFAUT, ...x.etat }).erreur).toBeNull();
  });
});

describe("Exp 15 — défis (120 graines)", () => {
  it("réponses attendues, mauvaises refusées, formes équivalentes", () => {
    parcourirDefis(def, (d: Defi<unknown>, rang) => {
      const dd = d as Defi<E15>;
      const donn = dd.donnees.join(" | ");
      if (dd.saisie === "nombre") {
        const a = dd.nombre!.attendu;
        if (rang === 0) {
          const V1 = lireTex(donn, "prélevé : $"), V2 = lireTex(donn, "fiole : $");
          expect(a).toBeCloseTo(V2 / V1, 9);
        } else if (rang === 1) {
          expect(a).toBeCloseTo(paires(donn).reduce((p, [v1, v2]) => p * (v2 / v1), 1), 9);
        } else if (rang === 2 || rang === 3) {
          const C0 = lireTex(donn, "C_0=");
          const Cf = C0 / paires(donn).reduce((p, [v1, v2]) => p * (v2 / v1), 1);
          if (rang === 2) expect(a / Cf).toBeCloseTo(1, 9);
          else expect(a).toBeCloseTo(/chlorhydrique/.test(donn) ? -Math.log10(Cf) : 14 + Math.log10(Cf), 9);
          expect(Cf).toBeGreaterThanOrEqual(1e-6 * (1 - 1e-9));
        } else if (rang === 4) {
          const C0 = lireTex(donn, "C_0="), C2 = lireTex(donn, "C_2="), [[v1, v2]] = paires(donn);
          expect(a).toBeCloseTo(C0 / C2 / (v2 / v1), 6);
        }
        for (const f of formes(a)) expect(verifierNombre(dd, f).etat, `${f} pour ${a}`).toBe("juste");
        expect(verifierNombre(dd, String(a * 1.5)).etat).toBe("faux");
        expect(verifierNombre(dd, String(a * 0.5)).etat).toBe("faux");
        expect(verifierNombre(dd, "abc").etat).toBe("invalide");
      } else if (dd.saisie === "choix") {
        const { bonne, options } = dd.choix!;
        expect(verifierChoix(dd, bonne).etat).toBe("juste");
        expect(verifierChoix(dd, (bonne + 1) % options.length).etat).toBe("faux");
        expect(verifierChoix(dd, null).etat).toBe("invalide");
        // Valeurs de référence recalculées avec Ke = 1e-14 (formule du second degré écrite ici)
        const Cf = lireTex(donn, "Dernière solution : $C=");
        const majo = (Cf + Math.sqrt(Cf * Cf + 4e-14)) / 2;
        const ref = /chlorhydrique/.test(donn) ? -Math.log10(majo) : 14 + Math.log10(majo);
        const X = /chlorhydrique/.test(donn) ? -Math.log10(Cf) : 14 + Math.log10(Cf);
        expect(options.filter((_, i) => i !== bonne).every((o) => o.includes(`pH = ${String(Number(X.toFixed(2))).replace(".", ",")}.`))).toBe(true);
        // la bonne réponse ne se repère pas par la forme : un « Non » parmi les fausses, pas la plus longue
        expect(options.filter((o) => o.startsWith("Non")).length).toBe(2);
        expect(options.some((o, i) => i !== bonne && o.length >= options[bonne].length)).toBe(true);
        expect(options[bonne]).toContain(String(Number(ref.toFixed(2))).replace(".", ","));
        expect(dd.correction).toContain(String(Number(ref.toFixed(2))).replace(".", ","));
        expect(Cf).toBeLessThan(1e-6);
      } else {
        const dep = e15(dd.etat!.depart as Partial<E15>);
        const C0 = lireTex(donn, "C_0="), cible = lireTex(donn, "souhaitée : $");
        const F = C0 / cible;
        expect(verifierEtat(dd, dep).etat).toBe("faux");
        const pair: Record<number, { V1: number; V2: number }> = { 2: { V1: 5, V2: 10 }, 5: { V1: 20, V2: 100 }, 10: D10, 4: { V1: 25, V2: 100 }, 20: { V1: 5, V2: 100 }, 25: { V1: 10, V2: 250 }, 50: { V1: 5, V2: 250 }, 100: { V1: 10, V2: 1000 } };
        const decomp = [2, 4, 5, 10, 20, 25, 50, 100].flatMap((f1) => [2, 4, 5, 10, 20, 25, 50, 100].map((f2) => [f1, f2])).find(([f1, f2]) => f1 * f2 === Math.round(F))!;
        const bon: E15 = { ...dep, etapes: [pair[decomp[0]], pair[decomp[1]]] };
        expect(verifierEtat(dd, bon).etat).toBe("juste");
        expect(verifierEtat(dd, { ...bon, etapes: [bon.etapes[0]] }).etat).toBe("faux");
        expect(verifierEtat(dd, { ...bon, etapes: [...bon.etapes, D10] }).etat).toBe("faux");
        expect(verifierEtat(dd, { ...bon, sol: dep.sol === "HCl" ? ("NaOH" as const) : ("HCl" as const) }).etat).toBe("faux");
      }
    });
  });
  it("tirage reproductible et varié", () => {
    for (const g of def.defis) {
      expect(JSON.stringify(g.tirer(creerRng(9)).donnees)).toBe(JSON.stringify(g.tirer(creerRng(9)).donnees));
      expect(new Set(Array.from({ length: 40 }, (_, k) => JSON.stringify(g.tirer(creerRng(k + 1))))).size).toBeGreaterThan(2);
    }
  });
});

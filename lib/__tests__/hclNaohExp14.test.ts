import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp14";
import { DEFAUT, calcul14, texteMasse, type E14 } from "@/components/labo-hcl-naoh/exp/14/calcul";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import type { Defi } from "@/lib/solutionsChimie/types";
import { MAUVAIS_NOMBRES, parcourirDefis, verifierStructure } from "./hclNaohCommun";

/** Lit un nombre « m{,}d\times10^{e} » ou « m{,}d » ou « m,d » placé après `cle`. */
function lireTex(s: string, cle: string): number {
  const t = s.slice(s.indexOf(cle) + cle.length);
  const m = /^\s*(\d+)(?:(?:\{,\}|,)(\d+))?(?:\\times10\^\{(-?\d+)\})?/.exec(t);
  if (!m) throw new Error(`nombre introuvable dans ${s}`);
  return Number(`${m[1]}.${m[2] ?? "0"}e${m[3] ?? "0"}`);
}
const formes = (x: number): string[] => {
  const [m, e] = x.toExponential(6).split("e");
  return [String(x), String(x).replace(".", ","), `${m.replace(".", ",")}e${e}`, `${m}e${e}`, `${m.replace(".", ",")}×10^${Number(e)}`];
};
const e14 = (p: Partial<E14>): E14 => ({ ...DEFAUT, ...p });

describe("Exp 14 — structure", () => {
  it("structure et textes", () => verifierStructure(def, 14));
  it("famille et objectifs", () => {
    expect(def.famille).toBe("preparation");
    expect(def.objectifs).toEqual([2, 6]);
  });
});

describe("Exp 14 — calculs recalculés indépendamment", () => {
  it("0,1 mol/L dans 250 mL : n = 0,025 mol et m = 1,00 g", () => {
    const c = calcul14(DEFAUT);
    expect(c.VL).toBeCloseTo(0.25, 12);
    expect(c.n).toBeCloseTo(0.025, 12);
    expect(c.mTheo).toBeCloseTo(1.0, 12);
    expect(c.pHTheo).toBeCloseTo(13, 12);
    expect(c.CReel).toBeNull();
    expect(c.pesee).toBe("vide");
  });
  it("0,05 mol/L dans 500 mL : 1,00 g ; 0,02 mol/L dans 100 mL : 0,08 g", () => {
    expect(calcul14(e14({ Ctxt: "0,05", V: 500 })).mTheo).toBeCloseTo(1, 12);
    expect(calcul14(e14({ Ctxt: "2e-2", V: 100 })).mTheo).toBeCloseTo(0.08, 12);
  });
  it("pesée conforme, insuffisante, excessive", () => {
    expect(calcul14(e14({ mtxt: "1,00" })).pesee).toBe("conforme");
    expect(calcul14(e14({ mtxt: "1,01" })).pesee).toBe("excessive");
    expect(calcul14(e14({ mtxt: "0,50" })).pesee).toBe("insuffisante");
    expect(calcul14(e14({ mtxt: "1,10" })).pesee).toBe("excessive");
  });
  it("masse en excès de 10 % : C = 0,11 et pH = 14 + log 0,11 = 13,0414", () => {
    const c = calcul14(e14({ mtxt: "1,10" }));
    expect(c.CReel!).toBeCloseTo(1.1 / 40 / 0.25, 12);
    expect(c.CReel!).toBeCloseTo(0.11, 12);
    expect(c.ecart!).toBeCloseTo(0.1, 12);
    expect(c.pHReel!).toBeCloseTo(13.0414, 3);
  });
  it("0,50 g dans 250 mL : C = 0,05 et pH = 12,699", () => {
    const c = calcul14(e14({ mtxt: "0.5" }));
    expect(c.CReel!).toBeCloseTo(0.05, 12);
    expect(c.pHReel!).toBeCloseTo(14 + Math.log10(0.05), 10);
  });
  it("la lecture de la balance est arrondie à 0,01 g", () => {
    expect(calcul14(e14({ mtxt: "1,004" })).mLue).toBeCloseTo(1, 12);
    expect(texteMasse(1)).toBe("1,00");
    expect(texteMasse(NaN)).toBe("0,00");
  });
  it("hors domaine signalé", () => {
    expect(calcul14(e14({ Ctxt: "0,5" })).horsDomaine).toBe(true);
    expect(calcul14(e14({ Ctxt: "1e-7" })).horsDomaine).toBe(true);
    expect(calcul14(DEFAUT).horsDomaine).toBe(false);
  });
  it("entrées invalides : jamais NaN ni Infinity", () => {
    const cas: Array<Partial<E14>> = [{ Ctxt: "" }, { Ctxt: "x" }, { Ctxt: "-1" }, { Ctxt: "0" }, { Ctxt: "1e999" }, { V: 0 }, { V: NaN }, { V: -250 }, { mtxt: "" }, { mtxt: "-2" }, { mtxt: "abc" }, { mtxt: "1e999" }];
    for (const p of cas) {
      const c = calcul14(e14(p));
      expect(JSON.stringify(c), JSON.stringify(p)).not.toMatch(MAUVAIS_NOMBRES);
      for (const v of Object.values(c)) if (typeof v === "number") expect(Number.isFinite(v), JSON.stringify(p)).toBe(true);
    }
    expect(calcul14(e14({ Ctxt: "-1" })).erreur).toMatch(/positive/);
    expect(calcul14(e14({ V: 0 })).erreur).toMatch(/volume/i);
    expect(calcul14(e14({ mtxt: "-2" })).erreurMasse).toMatch(/au moins/);
    expect(calcul14(e14({ mtxt: "abc" })).erreurMasse).toBeTruthy();
  });
});

describe("Exp 14 — étapes, guidées, exemples", () => {
  it("8 étapes avec états valides", () => {
    expect(def.etapes.length).toBe(8);
    for (const et of def.etapes) expect(calcul14(e14(et.etat!)).erreur).toBeNull();
    expect(calcul14(e14(def.etapes[4].etat!)).pesee).toBe("conforme");
    expect(calcul14(e14(def.etapes[7].etat!)).pHReel!).toBeCloseTo(13.0414, 3);
  });
  it("manipulee des guidées", () => {
    const [g1, g2, g3, g4] = def.guidees;
    const d1 = e14(g1.depart);
    expect(g1.manipulee!(d1)).toBe(false);
    expect(g1.manipulee!({ ...d1, mtxt: "0,50" })).toBe(false); // pas dissous
    expect(g1.manipulee!({ ...d1, mtxt: "1,00", dissous: true })).toBe(false); // masse théorique : autre manipulation
    const f1 = { ...d1, mtxt: "0,50", dissous: true };
    expect(g1.manipulee!(f1)).toBe(true);
    // m = 0,05 × 0,5 × 40 = 1,00 g ; C' = 0,5 / 40 / 0,5 = 0,025 (bonne réponse = 2e choix)
    expect(calcul14(f1).CReel!).toBeCloseTo(0.025, 12);
    expect(g1.prediction.choix[g1.prediction.bonne]).toContain("0{,}025");
    // l'état de départ n'affiche pas la réponse : concentration obtenue absente
    expect(calcul14(d1).CReel).toBeNull();
    const d2 = e14(g2.depart);
    expect(g2.manipulee!({ ...d2, mtxt: "0,40" })).toBe(false);
    expect(g2.manipulee!({ ...d2, mtxt: "0,40", dissous: true })).toBe(true);
    const d3 = e14(g3.depart);
    expect(g3.manipulee!({ ...d3, mtxt: "1,10", dissous: true })).toBe(true);
    expect(g3.manipulee!({ ...d3, dissous: true })).toBe(false);
    expect(g3.observation({ ...d3, mtxt: "1,10", dissous: true })).toContain("13,04");
    const d4 = e14(g4.depart);
    expect(g4.manipulee!(d4)).toBe(false);
    expect(g4.manipulee!({ ...d4, V: 500, dissous: true })).toBe(true);
    expect(g4.manipulee!({ ...d4, V: 500, dissous: true, mtxt: "0,50" })).toBe(false);
    expect(g4.observation({ ...d4, V: 500, dissous: true })).toContain("0,05");
  });
  it("exemples valides", () => {
    for (const x of def.exemples!) expect(calcul14(e14(x.etat)).erreur).toBeNull();
  });
});

describe("Exp 14 — défis (120 graines)", () => {
  it("réponses attendues, mauvaises refusées, formes équivalentes", () => {
    parcourirDefis(def, (d: Defi<unknown>, rang) => {
      const dd = d as Defi<E14>;
      const donn = dd.donnees.join(" | ");
      if (dd.saisie === "nombre") {
        const a = dd.nombre!.attendu;
        if (rang === 1) {
          const C = lireTex(donn, "souhaitée : $"), V = lireTex(donn, "final : $");
          expect(a).toBeCloseTo((C * (V / 1000)) * 40, 9);
        } else if (rang === 2) {
          const m = lireTex(donn, "balance : $"), V = lireTex(donn, "jaugée) : $");
          expect(a / (m / 40 / (V / 1000))).toBeCloseTo(1, 9);
        } else if (rang === 3) {
          const C = lireTex(donn, "de concentration $"), pH = 14 + Math.log10(C);
          expect(a).toBeCloseTo(pH, 9);
        } else if (rang === 4) {
          const m = lireTex(donn, "disponible : $"), C = lireTex(donn, "souhaitée : $");
          expect(a).toBeCloseTo((m / 40 / C) * 1000, 6);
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
        if (rang === 5) {
          // Sens de l'écart recalculé : (n réelle, V réel) par rapport à (n, V) prévus
          const t = dd.donnees[1];
          const facteur = /absorbé de l'eau/.test(t) ? 0.9 / 1 : /pas assez d'eau/.test(t) ? 1 / 0.95 : /dépasse le trait/.test(t) ? 1 / 1.05 : /en trop/.test(t) ? 1.05 : 1;
          expect(bonne).toBe(facteur < 1 - 1e-9 ? 0 : facteur > 1 + 1e-9 ? 2 : 1);
        }
      } else {
        const dep = e14(dd.etat!.depart as Partial<E14>);
        const c0 = calcul14(dep);
        const V = Number(/\$(\d+)\\ \\mathrm\{mL\}/.exec(donn)![1]);
        expect(verifierEtat(dd, dep).etat).toBe("faux");
        const bon: E14 = { ...dep, V, mtxt: texteMasse((c0.C * V * 40) / 1000), dissous: true };
        expect(verifierEtat(dd, bon).etat).toBe("juste");
        expect(verifierEtat(dd, { ...bon, mtxt: texteMasse(calcul14(bon).mTheo + 0.02) }).etat).toBe("faux");
        expect(verifierEtat(dd, { ...bon, dissous: false }).etat).toBe("faux");
        expect(verifierEtat(dd, { ...bon, V: V === 50 ? 100 : 50 }).etat).toBe("faux");
      }
    });
  });
  it("d2 et d7 : masse théorique ≥ 0,10 g (balance au centigramme), tirages variés", () => {
    for (const rang of [1, 6]) {
      const vus = new Set<string>();
      for (let g = 1; g <= 120; g++) {
        const dd = def.defis[rang].tirer(creerRng(g * 7919 + rang)) as Defi<E14>;
        const donn = dd.donnees.join(" | ");
        const C = lireTex(donn, rang === 1 ? "souhaitée : $" : "NaOH à $"), V = Number(/\$(\d+)\\ \\mathrm\{mL\}/.exec(donn)![1]);
        expect((C * V * 40) / 1000, `défi ${rang + 1} graine ${g}`).toBeGreaterThanOrEqual(0.0999);
        vus.add(donn);
      }
      expect(vus.size).toBeGreaterThanOrEqual(8);
      expect(JSON.stringify(def.defis[rang].tirer(creerRng(3 * 7919 + rang)).donnees)).not.toBe(JSON.stringify(def.defis[rang].tirer(creerRng(17 * 7919 + rang)).donnees));
    }
  });
  it("tirage reproductible et varié", () => {
    for (const g of def.defis) {
      expect(JSON.stringify(g.tirer(creerRng(9)).donnees)).toBe(JSON.stringify(g.tirer(creerRng(9)).donnees));
      expect(new Set(Array.from({ length: 40 }, (_, k) => JSON.stringify(g.tirer(creerRng(k + 1))))).size).toBeGreaterThan(2);
    }
  });
});

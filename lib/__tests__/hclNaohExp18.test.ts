import { describe, expect, it } from "vitest";
import def from "@/components/labo-hcl-naoh/exp/Exp18";
import {
  DECADES, DEFAUT18, GAMME_FINE, GAMME_LARGE, analyser18, f2, fs, lireSolution, mesurer18, mesurerSuivante, nettoyer18, pct, phVrai, type E18,
} from "@/components/labo-hcl-naoh/exp/18/donnees";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const e = (p: Partial<E18> = {}): E18 => ({ ...DEFAUT18, ...p });
const proche = (a: number, b: number, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(d);

describe("Exp 18 : calculs", () => {
  it("gammes : valeurs à 2 chiffres significatifs, croissantes", () => {
    expect(DECADES).toEqual([1e-5, 1e-4, 1e-3, 1e-2, 1e-1]);
    expect(GAMME_FINE).toHaveLength(7);
    expect(GAMME_FINE[0]).toBe(1e-5);
    expect(GAMME_FINE[6]).toBeCloseTo(0.1, 12);
    // 7 points : rapport constant 10^(4/6) entre deux valeurs successives (≈ 4,64)
    expect(GAMME_FINE[1]).toBeCloseTo(4.6e-5, 12);
    expect(GAMME_LARGE).toHaveLength(6);
    for (const g of [GAMME_FINE, GAMME_LARGE]) for (let i = 1; i < g.length; i++) expect(g[i]).toBeGreaterThan(g[i - 1]);
  });
  it("pH vrai (référence idéale) proche de −log C dans le domaine, et de 6,98 à 1e-8", () => {
    proche(phVrai("HCl", 1e-3, 25), 3, 1e-4);
    proche(phVrai("NaOH", 1e-3, 25), 11, 1e-4);
    proche(phVrai("NaOH", 1e-2, 60), 11, 1e-3);
    const h = (1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2;
    proche(phVrai("HCl", 1e-8, 25), -Math.log10(h), 1e-9);
    expect(phVrai("HCl", 1e-8, 25)).toBeLessThan(7);
  });
  it("mesures reproductibles et tableau recalculé", () => {
    const a = mesurer18(e());
    const b = mesurer18(e());
    expect(a.mesures).toEqual(b.mesures);
    expect(a.mesures).toHaveLength(5);
    const an = analyser18(a);
    an.lignes.forEach((l, i) => {
      proche(l.logC, Math.log10(DECADES[i]), 1e-12);
      proche(l.theorique, -Math.log10(DECADES[i]), 1e-12);
      proche(l.ecart, l.lu - l.theorique, 1e-12);
      expect(Math.abs(l.ecart)).toBeLessThan(0.1);
      expect(l.compatible).toBe(true);
      proche(l.retrouvee, 10 ** -l.lu, 1e-15);
    });
    expect(analyser18(mesurerSuivante(e())).lignes).toHaveLength(1);
    expect(mesurerSuivante(a).mesures).toHaveLength(5);
    expect(lireSolution(e(), 2)).toEqual(a.mesures[2]);
  });
  it("régression : HCl pente ≈ −1, ordonnée ≈ 0 ; NaOH pente ≈ +1, ordonnée ≈ pKe", () => {
    const h = analyser18(mesurer18(e()));
    expect(h.regression!.pente).toBeCloseTo(-1, 1);
    expect(h.regression!.ordonnee).toBeCloseTo(0, 1);
    expect(h.regression!.r2).toBeGreaterThan(0.999);
    for (const [T, pk] of [[0, 15], [25, 14], [60, 13]] as const) {
      const n = analyser18(mesurer18(e({ s: "NaOH", T })));
      expect(n.regression!.pente).toBeCloseTo(1, 1);
      expect(n.regression!.ordonnee).toBeCloseTo(pk, 1);
      expect(n.ordonneeTheorique).toBe(pk);
    }
  });
  it("étalonnages : décalage +0,3 → ordonnée ≈ +0,3 ; pente 92 % → pente ≈ −0,92", () => {
    const d = analyser18(mesurer18(e({ etal: "decale" })));
    expect(d.regression!.pente).toBeCloseTo(-1, 1);
    expect(d.regression!.ordonnee).toBeCloseTo(0.3, 1);
    const p = analyser18(mesurer18(e({ etal: "pente" })));
    // lu = 7 + 0,92(−logC − 7) : pente −0,92, ordonnée 7 − 6,44 = 0,56
    expect(p.regression!.pente).toBeCloseTo(-0.92, 1);
    expect(p.regression!.ordonnee).toBeCloseTo(0.56, 1);
    expect(d.lignes.some((l) => !l.compatible)).toBe(true);
  });
  it("très faibles concentrations : points non compatibles, hors régression, alerte visible", () => {
    const a = analyser18(mesurer18(e({ gamme: [1e-8, 1e-7, 1e-6, 1e-5, 1e-4] })));
    expect(a.lignes[0].compatible).toBe(false);
    expect(a.lignes[1].compatible).toBe(false);
    expect(a.lignes[2].compatible).toBe(true);
    expect(a.lignes[0].horsDomaine).toBe(true);
    expect(a.regression!.pente).toBeCloseTo(-1, 1);
    expect(a.alertes.length).toBeGreaterThan(0);
    // à 1e-8 : théorie 8, lecture ≈ 6,98 (écart ≈ −1,02)
    expect(a.lignes[0].ecart).toBeLessThan(-0.9);
    expect(a.lignes[0].lu).toBeLessThan(7.1);
  });
  it("incertitude : bornes exactes −20,6 % / +25,9 % et estimation 23 %", () => {
    const a = analyser18(mesurer18(e({ sel: 2 })));
    const b = a.bornes!;
    proche(b.relMin, 10 ** -0.1 - 1, 1e-9);
    proche(b.relMax, 10 ** 0.1 - 1, 1e-9);
    expect(pct(b.relMin)).toBe("−20,6 %");
    expect(pct(b.relMax)).toBe("+25,9 %");
    proche(b.approx, 0.23026, 1e-4);
    expect(pct(b.approx)).toBe("+23,0 %");
    const n = analyser18(mesurer18(e({ s: "NaOH", sel: 1 }))).bornes!;
    expect(pct(n.relMin)).toBe("−20,6 %");
    expect(pct(n.relMax)).toBe("+25,9 %");
    // pH 3 ± 0,1 : concentrations 10^-3,1 et 10^-2,9
    const bb = analyser18(mesurer18(e({ sel: 2, dpH: 0.1 }))).bornes!;
    proche(bb.max / bb.nominale, 10 ** 0.1, 1e-9);
    proche(bb.min / bb.nominale, 10 ** -0.1, 1e-9);
  });
  it("entrées invalides : jamais NaN ni Infinity, gamme bornée", () => {
    const mauvais: Array<Partial<E18>> = [
      { gamme: [] }, { gamme: [Number.NaN, -1, 0, Infinity] }, { gamme: [1e-30, 5] }, { T: 37 }, { etal: "zzz" }, { dpH: -1 }, { dpH: Number.NaN }, { graine: Number.NaN },
      { sel: 99 }, { s: "x" as never }, { gamme: Array.from({ length: 40 }, (_, i) => 1e-6 * (i + 1)) }, { mesures: [{ C: Number.NaN, lu: 3 }, { C: 1e-3, lu: Number.NaN }] },
    ];
    for (const m of mauvais) {
      const p = nettoyer18(e(m));
      expect(p.gamme.length).toBeGreaterThanOrEqual(1);
      expect(p.gamme.length).toBeLessThanOrEqual(12);
      const a = analyser18(mesurer18(e(m)));
      for (const l of a.lignes) for (const v of [l.C, l.logC, l.theorique, l.lu, l.ecart, l.retrouvee, l.relRetrouvee]) expect(Number.isFinite(v)).toBe(true);
      if (a.regression) for (const v of Object.values(a.regression)) expect(Number.isFinite(v)).toBe(true);
      if (a.bornes) for (const v of Object.values(a.bornes)) expect(Number.isFinite(v)).toBe(true);
      expect(JSON.stringify(a.alertes)).not.toMatch(/NaN|undefined|Infinity/);
    }
    expect(analyser18(e()).regression).toBeNull();
    expect(analyser18(mesurer18(e(), 1)).regression).toBeNull();
    expect(f2(-0.001)).toBe("0,00");
    expect(fs(-0.2)).toBe("−0,20");
    expect(fs(0.3)).toBe("+0,30");
  });
});

describe("Exp 18 : structure, étapes, guidées", () => {
  it("structure et textes", () => verifierStructure(def, 18));
  it("étapes : valeurs citées cohérentes", () => {
    const an = (k: number) => analyser18({ ...def.defaut, ...def.etapes[k].etat } as E18);
    expect(an(0).lignes).toHaveLength(0);
    expect(an(2).lignes).toHaveLength(1);
    expect(an(2).lignes[0].lu).toBeCloseTo(5, 1);
    expect(an(3).lignes).toHaveLength(5);
    expect(def.etapes[4].etat!.vue).toBe("C");
    expect(an(5).regression!.pente).toBeCloseTo(-1, 1);
    expect(an(6).lignes.every((l) => l.compatible)).toBe(true);
    expect(pct(an(7).bornes!.relMin)).toBe("−20,6 %");
    expect(an(8).regression!.ordonnee).toBeCloseTo(0.3, 1);
    expect(an(9).regression!.pente).toBeCloseTo(1, 1);
    expect(an(9).regression!.ordonnee).toBeCloseTo(14, 1);
    expect(an(10).lignes.slice(0, 2).every((l) => !l.compatible)).toBe(true);
  });
  it("guidées : manipulee faux au départ, vrai après ; prédictions vérifiées", () => {
    const [g1, g2, g3, g4] = def.guidees;
    const dep = (g: (typeof def.guidees)[number]) => ({ ...def.defaut, ...g.depart }) as E18;
    expect(g1.manipulee!(dep(g1))).toBe(false);
    expect(g1.manipulee!({ ...mesurer18(dep(g1)), vue: "logC" })).toBe(true);
    expect(g1.manipulee!({ ...mesurer18(dep(g1)), vue: "C" })).toBe(false);
    expect(analyser18(mesurer18(dep(g1))).regression!.pente).toBeCloseTo(-1, 1);
    expect(g1.prediction.choix[g1.prediction.bonne]).toContain("pente environ $-1$");
    expect(g2.manipulee!(dep(g2))).toBe(false);
    expect(g2.manipulee!(mesurer18({ ...dep(g2), s: "NaOH" }))).toBe(true);
    const n = analyser18(mesurer18({ ...dep(g2), s: "NaOH" }));
    expect(n.regression!.pente).toBeCloseTo(1, 1);
    expect(n.regression!.ordonnee).toBeCloseTo(14, 1);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("14");
    expect(g3.manipulee!(dep(g3))).toBe(false);
    const apres = mesurer18({ ...dep(g3), etal: "decale" });
    expect(g3.manipulee!(apres)).toBe(true);
    expect(analyser18(apres).regression!.ordonnee).toBeCloseTo(0.3, 1);
    expect(g3.prediction.choix[g3.prediction.bonne]).toContain("décalée");
    expect(g4.manipulee!(dep(g4))).toBe(false);
    // à l'ouverture : aucune mesure, donc aucune borne affichée (la réponse n'est pas visible)
    expect(analyser18(dep(g4)).bornes).toBeNull();
    expect(g4.manipulee!({ ...dep(g4), sel: 3 })).toBe(false);
    expect(g4.manipulee!({ ...mesurer18(dep(g4)), sel: 0 })).toBe(false);
    const f4 = { ...mesurer18(dep(g4)), sel: 3 };
    expect(g4.manipulee!(f4)).toBe(true);
    expect(g4.manipulee!({ ...f4, dpH: 0.2 })).toBe(false);
    expect(g4.observation(f4)).toContain("Solution 4");
    expect(g4.observation(f4)).toContain("−20,6 %");
    expect(g4.observation(f4)).toContain("+25,9 %");
    for (const g of def.guidees) expect(g.observation(dep(g)).length).toBeGreaterThan(5);
  });
  it("exemples : états valides", () => {
    expect((def.exemples ?? []).length).toBeGreaterThanOrEqual(6);
    for (const x of def.exemples ?? []) {
      const a = analyser18({ ...def.defaut, ...x.etat } as E18);
      expect(a.lignes.length).toBeGreaterThan(0);
      expect(a.lignes.every((l) => Number.isFinite(l.lu))).toBe(true);
    }
  });
});

const decimal = (x: number) => String(x).replace(".", ",");
const formes = (x: number): string[] => {
  const [m, ex] = x.toExponential(6).split("e");
  return [decimal(x), String(x), `${decimal(Number(m))}e${ex}`, `${Number(m)}×10^${ex}`];
};
const nombres = (t: string): number[] => (t.match(/-?\d+(?:\{,\}\d+)?/g) ?? []).map((x) => Number(x.replace("{,}", ".")));

describe("Exp 18 : défis sur 120 graines", () => {
  it("réponses correctes, fausses refusées, formes équivalentes", () => {
    parcourirDefis(def, (d) => {
      if (d.saisie === "nombre") {
        for (const f of formes(d.nombre!.attendu)) expect(verifierNombre(d, f).etat, `${d.id} ${f}`).toBe("juste");
        expect(verifierNombre(d, decimal(d.nombre!.attendu + 5)).etat).toBe("faux");
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
      } else {
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        expect(verifierChoix(d, (d.choix!.bonne + 1) % d.choix!.options.length).etat).toBe("faux");
      }
    });
  });
  it("tirages renouvelables (≥ 8 variantes) et « décalage constant » assez fréquent", () => {
    for (const i of [0, 2, 3, 4]) {
      const v = new Set(Array.from({ length: 120 }, (_, g) => { const d = def.defis[i].tirer(creerRng(g * 7919 + i)); return JSON.stringify([d.donnees, d.titre, d.consigne]); }));
      expect(v.size, `défi ${i + 1}`).toBeGreaterThanOrEqual(8);
      expect(JSON.stringify(def.defis[i].tirer(creerRng(3 * 7919 + i)))).not.toBe(JSON.stringify(def.defis[i].tirer(creerRng(17 * 7919 + i))));
    }
    let dec = 0;
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[3].tirer(creerRng(g * 7919 + 3));
      if (d.choix!.options[d.choix!.bonne] === "Décalage constant") dec++;
    }
    expect(dec).toBeGreaterThanOrEqual(40);
    for (const g of [3, 17, 101]) {
      const d = def.defis[3].tirer(creerRng(g));
      expect(d.choix!.options[d.choix!.bonne]).toBeTruthy();
    }
    expect([3, 17, 101].some((g) => { const d = def.defis[3].tirer(creerRng(g)); return d.choix!.options[d.choix!.bonne] === "Décalage constant"; })).toBe(true);
  });
  it("d6 : pente exacte affichée (−0,995 ≈ −1,00)", () => {
    let vu = 0;
    for (let g = 1; g <= 300; g++) {
      const d = def.defis[5].tirer(creerRng(g));
      const a = d.nombre!.attendu;
      const r2 = Math.round(Math.abs(a) * 100 + 1e-9) / 100;
      if (Math.abs(Math.abs(a) - r2) > 1e-9) {
        vu++;
        expect(d.correction).toContain("\\approx");
        expect(d.correction).toContain(String(Math.abs(a).toFixed(3)).replace(".", "{,}"));
      }
    }
    expect(vu).toBeGreaterThan(0);
  });
  it("valeurs recalculées indépendamment", () => {
    for (let g = 1; g <= 120; g++) {
      const d2 = def.defis[1].tirer(creerRng(g));
      const m = /C=(\d)\{,\}(\d)\\times10\^\{(-?\d+)\}/.exec(d2.donnees[1])!;
      const C = Number(`${m[1]}.${m[2]}e${m[3]}`);
      const hcl = d2.donnees[0].includes("HCl");
      proche(d2.nombre!.attendu, hcl ? -Math.log10(C) : 14 + Math.log10(C), 1e-9);

      const d3 = def.defis[2].tirer(creerRng(g));
      const dp = nombres(d3.donnees[0])[0] / 1; // « 0{,}1 » → 0,1
      const haut = d3.titre.includes("haute");
      proche(d3.nombre!.attendu, haut ? (10 ** dp - 1) * 100 : (1 - 10 ** -dp) * 100, 1e-9);
      expect(d3.donnees[1]).toContain("2{,}3");

      const d6 = def.defis[5].tirer(creerRng(g));
      const ls = d6.donnees.map((x) => /\log C=(-?\d+)\$, pH lu \$(\d+\{,\}\d+)\$/.exec(x)!);
      const x1 = Number(ls[0][1]), y1 = Number(ls[0][2].replace("{,}", "."));
      const x2 = Number(ls[1][1]), y2 = Number(ls[1][2].replace("{,}", "."));
      proche(d6.nombre!.attendu, (y2 - y1) / (x2 - x1), 1e-9);
      expect(d6.nombre!.attendu).toBeLessThan(-0.9);
      expect(d6.nombre!.attendu).toBeGreaterThan(-1.1);

      const d1 = def.defis[0].tirer(creerRng(g));
      expect(d1.choix!.options[d1.choix!.bonne]).toBe(d1.donnees[0].includes("HCl") ? "$-1$" : "$+1$");

      const d4 = def.defis[3].tirer(creerRng(g));
      const [a, b] = [...d4.donnees[1].matchAll(/\$a=(-?\d+\{,\}\d+)\$ et \$b=(-?\d+\{,\}\d+)\$/g)].map((r) => [Number(r[1].replace("{,}", ".")), Number(r[2].replace("{,}", "."))])[0];
      const nom = d4.choix!.options[d4.choix!.bonne];
      const hcl4 = d4.donnees[0].includes("HCl");
      if (nom === "Étalonnage correct") { proche(Math.abs(a), 1); proche(b, hcl4 ? 0 : 14, 1e-9); }
      else if (nom === "Décalage constant") { proche(Math.abs(a), 1); const dec = b - (hcl4 ? 0 : 14); expect(dec).toBeGreaterThanOrEqual(0.2 - 1e-9); expect(dec).toBeLessThanOrEqual(0.5 + 1e-9); }
      else { expect(Math.abs(a)).toBeLessThan(0.96); expect(Math.abs(a)).toBeGreaterThan(0.89); }

      const d5 = def.defis[4].tirer(creerRng(g));
      const v = nombres(d5.donnees[1].replace(/\\mathrm\{[^}]*\}/g, ""));
      expect(v.length).toBeGreaterThan(0);
      expect(d5.choix!.bonne).toBe(1);
    }
  });
});

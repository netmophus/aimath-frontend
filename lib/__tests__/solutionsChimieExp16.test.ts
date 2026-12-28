import { describe, expect, it } from "vitest";
import def from "@/components/labo-solutions-chimie/exp/Exp16";
import { SOLUTIONS16, plage16, precision16, zonePapier } from "@/components/labo-solutions-chimie/exp/16/donnees";
import { nature } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { controlerKatex, controlerStructure, controlerTextes, lire, pourChaqueGraine, toutesLesChainesFixes } from "./aide/solutionsChimieFamille5";

describe("Exp 16 : structure et données", () => {
  it("3 guidées (7 rubriques), 3 défis, ≥ 5 étapes", () => controlerStructure(def, 16));
  it("solutions : valeurs plausibles, au plus une colorée, aucune solution dangereuse nommée", () => {
    expect(SOLUTIONS16.length).toBeGreaterThanOrEqual(6);
    for (const s of SOLUTIONS16) {
      expect(s.pH).toBeGreaterThan(0);
      expect(s.pH).toBeLessThan(14);
      expect(s.nom).not.toMatch(/acide (chlorhydrique|sulfurique|nitrique)|soude|javel|ammoniaque|HCl|NaOH/i);
    }
    expect(SOLUTIONS16.filter((s) => s.coloree)).toHaveLength(1);
  });
  it("le papier ne distingue que des pas entiers : lait et eau minérale, même zone", () => {
    expect(zonePapier(6.6)).toBe(7);
    expect(zonePapier(7.3)).toBe(7);
    expect(zonePapier(2.4)).toBe(2);
    expect(zonePapier(-3)).toBe(1);
    expect(zonePapier(99)).toBe(14);
  });
  it("précision ± 0,5 (incolore) et ± 1 (coloré), plage bornée à [0 ; 14]", () => {
    const colore = SOLUTIONS16.find((s) => s.coloree)!;
    const incolore = SOLUTIONS16.find((s) => !s.coloree)!;
    expect(precision16(colore)).toBe(1);
    expect(precision16(incolore)).toBe(0.5);
    expect(plage16(3, 1)).toEqual([2, 4]);
    expect(plage16(1, 1)).toEqual([0, 2]);
    expect(plage16(14, 1)).toEqual([13, 14]);
  });
  it("prédictions des guidées vérifiées par le moteur / les données", () => {
    // g1 : jus de citron, acide à 25 °C
    expect(nature(SOLUTIONS16[0].pH, 25)).toBe("acide");
    expect(def.guidees[0].prediction.bonne).toBe(0);
    // g2 : lait et eau minérale, même zone
    expect(zonePapier(SOLUTIONS16[3].pH)).toBe(zonePapier(SOLUTIONS16[5].pH));
    expect(def.guidees[1].prediction.choix[def.guidees[1].prediction.bonne]).toMatch(/même zone/);
    // g3 : plage plus large pour l'échantillon coloré
    expect(def.guidees[2].prediction.choix[def.guidees[2].prediction.bonne]).toBe("plus large");
  });
  it("observations calculées sur l'état réel, sans NaN", () => {
    for (const g of def.guidees) {
      expect(g.manipulee?.({ ...def.defaut, ...g.depart })).toBe(false);
      expect(g.manipulee?.({ ...def.defaut, ...g.depart, trempe: true, lu: 3 })).toBe(true);
      expect(g.observation({ ...def.defaut, ...g.depart, trempe: true, lu: 3 })).not.toMatch(/NaN|Infinity|undefined/);
    }
    expect(def.guidees[2].observation({ sol: 1, trempe: true, lu: 3 })).toContain("de 2 à 4");
  });
  it("textes : $ pairs, mots interdits, KaTeX compilable", () => {
    const s = toutesLesChainesFixes(def);
    controlerTextes(s);
    expect(controlerKatex(s)).toBeGreaterThanOrEqual(2);
  });
});

describe("Exp 16 : défis (250 graines)", () => {
  it("d1 : acide sous 7, basique au-dessus", () => {
    const vus = new Set<number>();
    pourChaqueGraine(def, 0, (d) => {
      const zone = Number(/zone lue sur l'échelle : (\d+)/i.exec(d.donnees[0])![1]);
      const bonne = zone < 7 ? 0 : 2;
      expect(zone).not.toBe(7);
      expect(d.choix!.options[bonne]).toBe(zone < 7 ? "Acide" : "Basique");
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(d.choix!.bonne).toBe(bonne);
      expect(verifierChoix(d, 1).etat).toBe("faux");
      vus.add(bonne);
    });
    expect(vus.size).toBe(2);
  });
  it("d2 : [H₃O⁺]max = 10^−(zone − précision)", () => {
    const precs = new Set<number>();
    pourChaqueGraine(def, 1, (d) => {
      const m = /Zone lue : (\d+) \(pH = \d+ ± ([\d,]+)\)/.exec(d.donnees[0])!;
      const zone = Number(m[1]), prec = lire(m[2]);
      precs.add(prec);
      const attendu = 10 ** -(zone - prec);
      expect(Math.abs(d.nombre!.attendu / attendu - 1)).toBeLessThan(1e-9);
      expect(verifierNombre(d, String(attendu)).etat).toBe("juste");
      expect(verifierNombre(d, String(10 ** -(zone + prec))).etat).toBe("faux");
      expect(verifierNombre(d, "").etat).toBe("invalide");
      expect(d.erreursTypiques!.length).toBe(2);
    });
    expect(precs).toEqual(new Set([0.5, 1]));
  });
  it("d3 : conclusion sûre seulement si 7 est hors de la plage", () => {
    const vus = new Set<number>();
    pourChaqueGraine(def, 2, (d) => {
      const m = /zone (\d+), précision ± ([\d,]+)/.exec(d.donnees[0])!;
      const zone = Number(m[1]), prec = lire(m[2]);
      const bonne = zone + prec < 7 ? 0 : zone - prec > 7 ? 1 : 2;
      expect(d.choix!.bonne).toBe(bonne);
      expect(verifierChoix(d, bonne).etat).toBe("juste");
      vus.add(bonne);
    });
    expect(vus.size).toBe(3);
  });
});

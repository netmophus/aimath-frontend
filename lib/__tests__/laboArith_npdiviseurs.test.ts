import { describe, expect, it } from "vitest";

import {
  EXEMPLES_DIVISEURS_NP,
  borner,
  combinaisons,
  diviseurConstruit,
  diviseursZ,
  etapesFormule,
  genererDefiDivNp,
  lireEntree,
  nbDiviseursPositifs,
  presetDiviseursNp,
  texDecomp,
  valeurCase,
  verifierDefiDivNp,
} from "@/lib/laboArith/npdiviseurs";
import { diviseursPositifs } from "@/lib/premiers";

const f360 = [{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }];

describe("npdiviseurs : lecture", () => {
  it("entier ou décomposition, mêmes résultats", () => {
    const a = lireEntree("360");
    const b = lireEntree("2^3 × 3^2 × 5");
    const c = lireEntree("2³·3²·5");
    for (const l of [a, b, c]) {
      expect(l.ok).toBe(true);
      if (l.ok) {
        expect(l.n).toBe(360);
        expect(l.f).toEqual(f360);
      }
    }
  });
  it("refus clairs", () => {
    expect(lireEntree("0").ok).toBe(false);
    expect(lireEntree("100001").ok).toBe(false);
    expect(lireEntree("").ok).toBe(false);
    expect(lireEntree("4^2").ok).toBe(false);
    expect(lireEntree("2^3*2").ok).toBe(false);
    expect(lireEntree("2^17").ok).toBe(false);
    expect(lireEntree("2^16*3^16").ok).toBe(false);
    expect(lireEntree("abc").ok).toBe(false);
    const l = lireEntree("1");
    expect(l.ok && l.f.length === 0).toBe(true);
  });
});

describe("npdiviseurs : construction", () => {
  it("valeurs de référence", () => {
    expect(nbDiviseursPositifs(f360)).toBe(24);
    expect(diviseursZ(f360).length).toBe(48);
    for (const [n, d] of [[12, 6], [100, 9], [97, 2], [360, 24], [1, 1]] as const) {
      const l = lireEntree(String(n));
      expect(l.ok && nbDiviseursPositifs(l.f)).toBe(d);
    }
  });
  it("2³·3²·5 : 4×3×2", () => {
    expect(f360.map((x) => x.e + 1).reduce((a, b) => a * b, 1)).toBe(24);
    expect(etapesFormule(f360).length).toBe(4);
    expect(etapesFormule([]).length).toBe(1);
  });
  it("les combinaisons donnent exactement les diviseurs, sans doublon", () => {
    for (const n of [1, 12, 97, 360, 2520, 83160, 30030, 65536]) {
      const l = lireEntree(String(n));
      if (!l.ok) throw new Error("lecture");
      const combos = combinaisons(l.f);
      const valeurs = combos.map((c) => diviseurConstruit(l.f, c));
      expect(new Set(valeurs).size).toBe(valeurs.length);
      expect([...valeurs].sort((a, b) => a - b)).toEqual(diviseursPositifs(n));
      expect(valeurs.length).toBe(nbDiviseursPositifs(l.f));
      expect(valeurs.every((v) => n % v === 0)).toBe(true);
    }
  });
  it("exposants bornés, grille, diviseurs de ℤ symétriques", () => {
    expect(borner(f360, [9, -2, 1])).toEqual([3, 0, 1]);
    expect(diviseurConstruit(f360, [3, 2, 1])).toBe(360);
    expect(valeurCase(f360, 2, 1, 1)).toBe(60);
    const z = diviseursZ(f360);
    expect(z[0]).toBe(-360);
    expect(z[z.length - 1]).toBe(360);
    expect(z.every((d) => z.includes(-d))).toBe(true);
    expect(texDecomp(f360)).toBe("2^{3}\\times 3^{2}\\times 5");
  });
  it("exemples prédéfinis valides", () => {
    for (const e of EXEMPLES_DIVISEURS_NP) expect(lireEntree(e.texte).ok).toBe(true);
    expect(presetDiviseursNp("d97").texte).toBe("97");
    expect(presetDiviseursNp("inconnu").id).toBe("d360");
  });
});

describe("npdiviseurs : défis", () => {
  it("40 graines : bonne réponse acceptée, mauvaise refusée, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiDivNp(g);
      genres.add(d.genre);
      expect(genererDefiDivNp(g)).toEqual(d);
      expect(verifierDefiDivNp(d, d.bonne).ok).toBe(true);
      expect(verifierDefiDivNp(d, ` ${d.bonne} `).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiDivNp(d, String(Number(d.bonne) + 1)).ok).toBe(false);
        expect(verifierDefiDivNp(d, "abc").saisieInvalide).toBe(true);
      } else {
        const autre = (d.choix ?? []).find((c) => c !== d.bonne) as string;
        expect(verifierDefiDivNp(d, autre).ok).toBe(false);
        expect(d.choix?.length).toBe(4);
        expect(d.n % Number(d.bonne)).toBe(0);
        expect((d.choix ?? []).filter((c) => d.n % Number(c) === 0)).toEqual([d.bonne]);
      }
      expect(d.explication.length).toBeGreaterThan(10);
      expect(d.n).toBeLessThanOrEqual(100000);
    }
    expect(genres.size).toBe(4);
  });
  it("réponses recoupées avec une énumération indépendante", () => {
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiDivNp(g);
      const pos = diviseursPositifs(d.n);
      if (d.genre === "compter") expect(Number(d.bonne)).toBe(pos.length);
      if (d.genre === "dansZ") expect(Number(d.bonne)).toBe(2 * pos.length);
      if (d.genre === "multiples") expect(Number(d.bonne)).toBe(pos.filter((x) => x % d.f[0].p === 0).length);
    }
  });
  it("la difficulté croît avec la graine", () => {
    expect(genererDefiDivNp(1).f.length).toBe(1);
    expect(genererDefiDivNp(13).f.length).toBe(3);
  });
});

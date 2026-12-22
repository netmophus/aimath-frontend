import { describe, expect, it } from "vitest";

import { depuisPolaire, modC, puissanceEntiere } from "@/lib/complexes";
import { anglesMultiples, evaluerCosMultiple, evaluerSinMultiple, binomial } from "@/lib/moivreEulerSymbolique";
import { evaluerInitial, evaluerLineaire, linearise } from "@/lib/moivreEulerSymbolique";
import { estPolygoneRegulier, polygoneRacines, pointsEuler, puissanceMoivre, racinesDe, verifierRacines } from "@/lib/moivreEuler";
import { aireRegulier, chaineComplexe, coteRegulier, generateur, net, nb, pgcd, procheDe, reduireAngle } from "@/lib/moivre12/outils";
import { IDS_LAB, estIdLab } from "@/lib/moivre12/registre";
import { parserSimulerNotionDetail, parserSimulerNotion, SimulerNotionSyntaxeError } from "@/lib/lecon/simulerNotion";
import { parserBlocLaboMoivre, LaboMoivreSyntaxeError } from "@/lib/laboMoivre";

const proche = (a: number, b: number, t = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(t * Math.max(1, Math.abs(a), Math.abs(b)));

describe("puissances (Moivre)", () => {
  it("quatre quadrants et arguments négatifs : zⁿ par Moivre = produits répétés", () => {
    for (const [r, th] of [[2, 0.5], [1.3, 2.4], [0.8, -2.2], [1.7, -0.4], [1, -3.1], [2, Math.PI]] as const) {
      for (const n of [1, 2, 3, 5, 7]) {
        const m = puissanceMoivre(r, th, n);
        expect(m.ok).toBe(true);
        if (!m.ok) continue;
        const p = puissanceEntiere(depuisPolaire(r, th), n);
        proche(m.zn.re, p!.re, 1e-9);
        proche(m.zn.im, p!.im, 1e-9);
      }
    }
  });
  it("cas n = 0, 1, 2 et puissances négatives (inverse)", () => {
    const z = depuisPolaire(1.5, 0.7);
    expect(puissanceMoivre(1.5, 0.7, 0)).toMatchObject({ ok: true, moduleN: 1 });
    const un = puissanceMoivre(1.5, 0.7, 1);
    expect(un.ok && Math.abs(un.zn.re - z.re) < 1e-12).toBe(true);
    const neg = puissanceMoivre(1.5, 0.7, -3);
    const pos = puissanceMoivre(1.5, 0.7, 3);
    if (neg.ok && pos.ok) {
      const prod = { re: neg.zn.re * pos.zn.re - neg.zn.im * pos.zn.im, im: neg.zn.re * pos.zn.im + neg.zn.im * pos.zn.re };
      proche(prod.re, 1);
      proche(prod.im, 0);
    }
  });
  it("0 à une puissance négative ou nulle est refusé ; grandes puissances refusées sans dépassement", () => {
    expect(puissanceMoivre(0, 0, -2).ok).toBe(false);
    expect(puissanceMoivre(0, 0, 0).ok).toBe(false);
    expect(puissanceMoivre(0, 1, 3)).toMatchObject({ ok: true });
    expect(puissanceMoivre(10, 0.3, 40).ok).toBe(false);
    expect(puissanceMoivre(2, 0.3, 1.5).ok).toBe(false);
    expect(puissanceMoivre(Number.NaN, 0.3, 2).ok).toBe(false);
  });
  it("cycle des puissances de i", () => {
    const attendu = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let n = 0; n < 40; n++) {
      const m = puissanceMoivre(1, Math.PI / 2, n);
      expect(m.ok).toBe(true);
      if (m.ok) {
        proche(m.zn.re, attendu[n % 4][0], 1e-9);
        proche(m.zn.im, attendu[n % 4][1], 1e-9);
      }
    }
  });
  it("arguments réduits modulo 2π et nombre de tours", () => {
    const m = puissanceMoivre(1, 1, 20);
    expect(m.ok && m.argPrincipal! > -Math.PI && m.argPrincipal! <= Math.PI).toBe(true);
    if (m.ok) proche(m.argPrincipal! + 2 * Math.PI * m.tours, 20, 1e-9);
    const r = reduireAngle(7 * Math.PI);
    expect(r.tours).toBe(3);
    proche(r.reduit, Math.PI, 1e-9);
    expect(reduireAngle(0).reduit).toBe(0);
  });
});

describe("Euler", () => {
  it("e^{iθ} = cos θ + i sin θ, somme = 2cos, différence = 2i sin, sans résidu flottant", () => {
    for (const t of [0, 0.3, 1.2, Math.PI / 2, Math.PI, -2, 5]) {
      const e = pointsEuler(t);
      proche(e.ep.re, Math.cos(t));
      proche(e.ep.im, Math.sin(t));
      proche(e.somme.re, 2 * Math.cos(t));
      expect(e.somme.im).toBe(0);
      expect(e.difference.re).toBe(0);
      proche(e.difference.im, 2 * Math.sin(t));
    }
    const pi = pointsEuler(Math.PI);
    proche(pi.ep.re + 1, 0, 1e-12);
  });
});

describe("angles multiples (cos nx, sin nx)", () => {
  it("coefficients binomiaux = triangle de Pascal", () => {
    expect([0, 1, 2, 3, 4, 5].map((k) => binomial(5, k))).toEqual([1, 5, 10, 10, 5, 1]);
    expect(binomial(10, 3)).toBe(120);
  });
  it("cos nx et sin nx = polynômes trigonométriques pour n = 1..12", () => {
    for (let n = 1; n <= 12; n++) {
      const a = anglesMultiples(n);
      for (const x of [0, 0.4, 1.1, 2.9, -1.7, 4]) {
        const c = evaluerCosMultiple(a, x);
        const s = evaluerSinMultiple(a, x);
        proche(c.direct, c.polynome, 1e-8);
        proche(s.direct, s.polynome, 1e-8);
      }
    }
  });
  it("formules connues : cos 3x = 4c³ − 3c ; cos 5x = 16c⁵ − 20c³ + 5c", () => {
    expect(anglesMultiples(3).polyCos).toEqual([0, -3, 0, 4]);
    expect(anglesMultiples(5).polyCos).toEqual([0, 5, 0, -20, 0, 16]);
  });
});

describe("linéarisation, degrés 1 à 5 : toutes les combinaisons sin^p cos^q", () => {
  it("identité exacte vérifiée numériquement en de nombreux points", () => {
    for (let p = 0; p <= 5; p++)
      for (let q = 0; q <= 5 - p; q++) {
        if (p + q < 1) continue;
        const l = linearise(p, q);
        for (let i = 0; i < 40; i++) {
          const x = -6 + i * 0.31;
          proche(evaluerInitial(p, q, x), evaluerLineaire(l, x), 1e-10);
        }
      }
  });
  it("formules connues", () => {
    const c4 = linearise(0, 4);
    expect(c4.denominateurCommun).toBe(8);
    expect(c4.numConstante).toBe(3);
    expect(c4.numCos[2]).toBe(4);
    expect(c4.numCos[4]).toBe(1);
    const s2 = linearise(2, 0);
    expect(s2.denominateurCommun).toBe(2);
    expect(s2.numConstante).toBe(1);
    expect(s2.numCos[2]).toBe(-1);
    const s4 = linearise(4, 0);
    expect(s4.numConstante).toBe(3);
    expect(s4.numCos[2]).toBe(-4);
    expect(s4.numCos[4]).toBe(1);
  });
  it("entrées invalides refusées", () => {
    expect(() => linearise(-1, 2)).toThrow();
    expect(() => linearise(0, 0)).toThrow();
    expect(() => linearise(1.5, 1)).toThrow();
  });
});

describe("racines n-ièmes", () => {
  it("nombre exact, zⁿ = a, modules et écart angulaire pour n = 1..24 et plusieurs a", () => {
    for (const [rho, phi] of [[1, 0], [8, Math.PI / 2], [16, Math.PI], [0.5, -2.1], [32, 3]] as const) {
      for (let n = 1; n <= 24; n++) {
        const r = racinesDe(rho, phi, n);
        expect(r.ok).toBe(true);
        if (!r.ok) continue;
        expect(r.racines.length).toBe(n);
        expect(verifierRacines(r).toutesVerifient).toBe(true);
        expect(verifierRacines(r).distinctes).toBe(true);
        for (const x of r.racines) proche(modC(x.z), Math.pow(rho, 1 / n), 1e-9);
        proche(r.delta, (2 * Math.PI) / n);
      }
    }
  });
  it("complexe nul : une seule racine (0), pas de formule, pas de polygone", () => {
    const r = racinesDe(0, 0, 6);
    expect(r).toMatchObject({ ok: false, nul: true });
    expect(polygoneRacines(0, 0, 6).ok).toBe(false);
  });
  it("entrées invalides", () => {
    expect(racinesDe(1, 0, 0).ok).toBe(false);
    expect(racinesDe(1, 0, 2.5).ok).toBe(false);
    expect(racinesDe(-1, 0, 3).ok).toBe(false);
    expect(racinesDe(Infinity, 0, 3).ok).toBe(false);
  });
  it("polygones réguliers : côté 2R sin(π/n), périmètre, aire, somme des racines nulle pour n ≥ 2", () => {
    for (let n = 3; n <= 24; n++) {
      const p = polygoneRacines(1, 0, n);
      expect(p.ok).toBe(true);
      if (!p.ok) continue;
      expect(estPolygoneRegulier(p)).toBe(true);
      proche(p.cote!, coteRegulier(n, 1));
      proche(p.perimetre!, n * coteRegulier(n, 1));
      // aire par la formule du lacet
      let a = 0;
      for (let i = 0; i < n; i++) {
        const s = p.sommets[i];
        const t = p.sommets[(i + 1) % n];
        a += s.re * t.im - t.re * s.im;
      }
      proche(Math.abs(a) / 2, aireRegulier(n, 1), 1e-9);
    }
    for (let n = 2; n <= 24; n++) {
      const r = racinesDe(1, 0, n);
      if (!r.ok) continue;
      const s = r.racines.reduce((acc, x) => ({ re: acc.re + x.z.re, im: acc.im + x.z.im }), { re: 0, im: 0 });
      expect(Math.hypot(s.re, s.im)).toBeLessThan(1e-9);
    }
    const un = racinesDe(1, 0, 1);
    expect(un.ok && un.racines[0].z.re).toBe(1);
  });
});

describe("outils numériques", () => {
  it("jamais −0 ni 1e-16 affichés", () => {
    expect(Object.is(net(-1e-15), 0)).toBe(true);
    expect(nb(-1e-12)).toBe("0");
    expect(nb(0.30000000000000004)).toBe("0,3");
    expect(nb(-2.5)).toBe("−2,5");
    expect(chaineComplexe(1e-15, -1e-14)).toBe("0+0i");
    expect(chaineComplexe(2, -3)).toBe("2-3i");
  });
  it("comparaisons à tolérance, PGCD, générateur reproductible", () => {
    expect(procheDe(0.1 + 0.2, 0.3)).toBe(true);
    expect(procheDe(1, 1.001)).toBe(false);
    expect(pgcd(12, 18)).toBe(6);
    const a = generateur(5);
    const b = generateur(5);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("identifiants du laboratoire et pont « Simuler cette notion »", () => {
  it("12 identifiants stables, 3 par famille", () => {
    expect(IDS_LAB.length).toBe(12);
    expect(new Set(IDS_LAB).size).toBe(12);
    expect(estIdLab("racines-equation")).toBe(true);
    expect(estIdLab("affine")).toBe(false);
  });
  it("syntaxe exp / exemple", () => {
    expect(parserSimulerNotion("exp: moivre-formule")).toBe("moivre-formule");
    expect(parserSimulerNotionDetail("exp: racines-unite\nexemple: 2")).toEqual({ id: "racines-unite", exemple: 2 });
    expect(parserSimulerNotionDetail("exp: affine")).toEqual({ id: "affine", exemple: 0 });
    expect(() => parserSimulerNotionDetail("exp: affine\nexemple: 1")).toThrow(SimulerNotionSyntaxeError);
    expect(() => parserSimulerNotionDetail("exp: lin-mixtes\nexemple: x")).toThrow(/entier/);
    expect(() => parserSimulerNotionDetail("exp: lin-mixtes\nexemple: 1\nexemple: 2")).toThrow(/répétée/);
    expect(() => parserSimulerNotionDetail("exp: nimporte")).toThrow(/inconnue/);
  });
  it("bloc labo-moivre : ancien format inchangé, nouveau format reconnu", () => {
    expect(parserBlocLaboMoivre("onglet: euler")).toEqual({ onglet: "euler" });
    expect(parserBlocLaboMoivre("labo: formetrigo")).toMatchObject({ lab12: { experience: "moivre-formule", exemple: 0 } });
    expect(parserBlocLaboMoivre("labo: formetrigo\nexperience: lin-courbes\nexemple: 1").lab12).toEqual({ experience: "lin-courbes", exemple: 1 });
    expect(() => parserBlocLaboMoivre("experience: faux")).toThrow(LaboMoivreSyntaxeError);
    expect(() => parserBlocLaboMoivre("labo: autre")).toThrow(LaboMoivreSyntaxeError);
  });
});

/**
 * Tests du moteur cubique16 (expériences 13 à 16 : division par z − α, parcours du troisième degré, conjuguées, familles, géométrie).
 * Valeurs de référence recalculées indépendamment par SymPy : script scratchpad/c10/sympy/cubique16_sympy.py
 * -> lib/__tests__/fixtures16/cubique16.json (quotients, restes, racines avec multiplicités, familles P_m, triangles).
 */
import { describe, expect, it } from "vitest";

import { cx, modC, mul, sub, type Cx } from "@/lib/complexes";
import { evaluerPolynome, polynomeDepuisRacines } from "@/lib/equationsComplexes";
import {
  classerCubique,
  construireDepuisRacines,
  diagnostiquerQuotient,
  divisionPosee,
  erreurDivision,
  estReelC,
  etudierFamille2,
  etudierFamille3,
  geometrieRacines,
  multiplicite,
  pairesConjuguees,
  parcoursTroisiemeDegre,
  polyReel,
  polynomeFamille2,
  polynomeFamille3,
  tableHorner,
  type Poly,
} from "@/lib/resolution16/cubique16";
import fixtures from "./fixtures16/cubique16.json";

const C = (a: number[]): Cx => cx(a[0], a[1]);
const proche = (z: Cx, w: Cx, tol = 1e-9) => modC(sub(z, w)) <= tol * Math.max(1, modC(w));
const polyProche = (p: Poly, q: Poly, tol = 1e-9) => p.length === q.length && p.every((w, i) => proche(w, q[i], tol));

describe("cubique16 : division par z − α, comparée à SymPy", () => {
  for (const cas of fixtures.cas) {
    it(`${cas.nom} : quotient, reste, P(α) (Horner et division posée)`, () => {
      const p = cas.p.map(C);
      const a = C(cas.alpha);
      const h = tableHorner(p, a);
      expect(h.ok).toBe(true);
      if (!h.ok) return;
      expect(polyProche(h.table.quotient, cas.division.quotient.map(C))).toBe(true);
      expect(proche(h.table.reste, C(cas.division.reste))).toBe(true);
      expect(proche(h.table.reste, C(cas.pAlpha))).toBe(true);
      expect(proche(evaluerPolynome(p, a), C(cas.pAlpha))).toBe(true);
      expect(h.table.divise).toBe(modC(C(cas.pAlpha)) === 0);
      // lignes du tableau : résultats = coefficients + produits ; longueur n + 1
      expect(h.table.resultats).toHaveLength(p.length);
      h.table.resultats.forEach((r, k) => expect(proche(r, { re: p[k].re + h.table.produits[k].re, im: p[k].im + h.table.produits[k].im })).toBe(true));
      // la division posée donne les mêmes coefficients
      const d = divisionPosee(p, a);
      expect(d.ok).toBe(true);
      if (!d.ok) return;
      expect(polyProche(d.division.quotient, cas.division.quotient.map(C))).toBe(true);
      expect(proche(d.division.reste, C(cas.division.reste))).toBe(true);
      expect(d.division.lignes).toHaveLength(p.length - 1);
      // chaque ligne : le reste partiel est bien « avant − produit » sans terme de tête
      for (const l of d.division.lignes) {
        expect(l.avant).toHaveLength(l.apres.length + 1);
        const retire = [l.produit[0], l.produit[1]];
        expect(proche(l.avant[0], retire[0])).toBe(true);
        expect(proche(l.apres[0], { re: l.avant[1].re - retire[1].re, im: l.avant[1].im - retire[1].im })).toBe(true);
      }
    });
    it(`${cas.nom} : factorisation redéveloppée`, () => {
      const p = cas.p.map(C);
      const a = C(cas.alpha);
      const h = tableHorner(p, a);
      if (!h.ok || !h.table.divise) return;
      // (z − α)·Q = P
      const prod = polynomeDepuisRacines([a], cx(1));
      const q = h.table.quotient;
      const dev: Cx[] = Array.from({ length: p.length }, () => cx(0));
      q.forEach((w, i) => prod.forEach((t, j) => {
        const m = mul(w, t);
        dev[i + j] = { re: dev[i + j].re + m.re, im: dev[i + j].im + m.im };
      }));
      expect(polyProche(dev, p)).toBe(true);
    });
  }

  it("parcours complet : racines et multiplicités comme SymPy", () => {
    for (const cas of fixtures.cas) {
      if (cas.p.length !== 4 || !cas.racines) continue;
      const r = parcoursTroisiemeDegre(cas.p.map(C), C(cas.alpha));
      expect(r.ok, cas.nom).toBe(true);
      if (!r.ok) continue;
      expect(r.racines).toHaveLength(cas.racines.length);
      for (const ref of cas.racines) {
        const i = r.racines.findIndex((z) => proche(z, C(ref.z), 1e-7));
        expect(i, `${cas.nom} : racine ${ref.z}`).toBeGreaterThanOrEqual(0);
        expect(r.multiplicites[i], `${cas.nom} multiplicité`).toBe(ref.m);
      }
      expect(r.multiplicites.reduce((s, x) => s + x, 0)).toBe(3);
      expect(r.developpeOk, `${cas.nom} redéveloppement`).toBe(true);
      r.verifications.forEach((v) => expect(v.bilan.estRacine).toBe(true));
      expect(r.racinesDeveloppees).toHaveLength(3);
    }
  });
});

describe("cubique16 : cas limites", () => {
  it("coefficient dominant nul, nombres non finis, valeurs extrêmes, degré trop grand", () => {
    expect(erreurDivision([cx(0), cx(1), cx(2)], cx(1))).toMatch(/dominant/);
    expect(erreurDivision([cx(1), cx(NaN), cx(2)], cx(1))).toMatch(/fini/);
    expect(erreurDivision([cx(1), cx(2), cx(3)], cx(1e7))).toMatch(/module/);
    expect(erreurDivision([cx(1), cx(2), cx(3), cx(4), cx(5), cx(6)], cx(1))).toMatch(/quatrième/);
    expect(erreurDivision([cx(1)], cx(1))).toMatch(/premier degré/);
    expect(tableHorner([cx(0), cx(1), cx(2)], cx(1)).ok).toBe(false);
    expect(divisionPosee([cx(1), cx(1), cx(2)], cx(Infinity)).ok).toBe(false);
  });
  it("fausse racine : reste non nul, jamais de factorisation", () => {
    const p = [cx(1), cx(2), cx(-5), cx(-6)];
    const h = tableHorner(p, cx(1));
    expect(h.ok && h.table.divise).toBe(false);
    expect(h.ok && h.table.reste.re).toBe(-8);
    const r = parcoursTroisiemeDegre(p, cx(1));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.raison).toBe("pas-racine");
      expect(r.table?.reste.re).toBe(-8);
    }
    expect(parcoursTroisiemeDegre([cx(0), cx(1), cx(1), cx(1)], cx(1)).ok).toBe(false);
  });
  it("racine proche mais fausse (1e-3) refusée ; racine décimale exacte acceptée", () => {
    const p = [cx(1), cx(-1.5), cx(4), cx(-6)];
    expect(parcoursTroisiemeDegre(p, cx(1.5)).ok).toBe(true);
    expect(parcoursTroisiemeDegre(p, cx(1.501)).ok).toBe(false);
  });
  it("diagnostic des erreurs classiques du quotient", () => {
    const p = [cx(1), cx(-6), cx(11), cx(-6)]; // (z − 1)(z − 2)(z − 3)
    const a = cx(2);
    expect(diagnostiquerQuotient(p, a, [cx(1), cx(-4), cx(3)])).toBeNull();
    expect(diagnostiquerQuotient(p, a, [cx(1), cx(-8), cx(27)])).toBe("signe-alpha");
    expect(diagnostiquerQuotient(p, a, [cx(1), cx(2), cx(4)])).toBe("oubli-coefficient");
    expect(diagnostiquerQuotient(p, a, [cx(1), cx(-6), cx(11)])).toBe("oubli-produit");
    expect(diagnostiquerQuotient(p, a, [cx(1), cx(0), cx(0)])).toBe("autre");
  });
});

describe("cubique16 : classement, conjuguées, multiplicités", () => {
  it("classement des cinq situations de l'énoncé (et deux cas à coefficients complexes)", () => {
    const type = (nom: string) => {
      const c = fixtures.cas.find((x) => x.nom === nom)!;
      const r = parcoursTroisiemeDegre(c.p.map(C), C(c.alpha));
      return r.ok ? r.classement.type : "erreur";
    };
    expect(type("reelles-0-coef")).toBe("trois-reelles");
    expect(type("reel-alpha-complexe")).toBe("reelle-conjuguees");
    expect(type("trois-non-reelles")).toBe("trois-non-reelles");
    expect(type("double")).toBe("double-simple");
    expect(type("triple")).toBe("triple");
    expect(type("reelle-non-conjuguees")).toBe("reelle-non-conjuguees");
    expect(type("complexes")).toBe("reelle-non-conjuguees"); // racines i, 2, −1 + i
    expect(classerCubique([cx(1), cx(2), cx(3, 1)], [1, 1, 1]).type).toBe("deux-reelles-une-non-reelle");
  });
  it("paires conjuguées : multiplicités comprises", () => {
    expect(pairesConjuguees([cx(1, 2), cx(1, -2), cx(5)]).ok).toBe(true);
    expect(pairesConjuguees([cx(1, 2), cx(1, 2), cx(1, -2)]).ok).toBe(false);
    expect(pairesConjuguees([cx(1, 2), cx(1, 2), cx(1, -2), cx(1, -2)]).ok).toBe(true);
    expect(pairesConjuguees([cx(1, 2), cx(2, -2), cx(0)]).orphelines).toHaveLength(2);
    expect(pairesConjuguees([cx(1), cx(1), cx(1)]).ok).toBe(true);
    expect(pairesConjuguees([cx(0, 1)]).ok).toBe(false);
  });
  it("construction depuis les racines : coefficients réels ⇔ racines non réelles par paires conjuguées", () => {
    const a = construireDepuisRacines([cx(1, 2), cx(1, -2), cx(-3)]);
    expect(a.reels).toBe(true);
    expect(a.pairesConjuguees).toBe(true);
    expect(polyProche(a.coefs, [cx(1), cx(1), cx(-1), cx(15)])).toBe(true); // (z² − 2z + 5)(z + 3) = z³ + z² − z + 15
    const b = construireDepuisRacines([cx(1, 2), cx(2, -1), cx(-3)]);
    expect(b.reels).toBe(false);
    expect(b.pairesConjuguees).toBe(false);
    expect(polyReel(b.coefs)).toBe(false);
    const c = construireDepuisRacines([cx(2), cx(2), cx(2)], cx(3));
    expect(polyProche(c.coefs, [cx(3), cx(-18), cx(36), cx(-24)])).toBe(true);
    expect(multiplicite([cx(2), cx(2), cx(2)], cx(2))).toBe(3);
    expect(multiplicite([cx(2), cx(2), cx(1)], cx(1))).toBe(1);
    expect(estReelC(cx(3, 1e-12))).toBe(true);
    expect(estReelC(cx(3, 1e-3))).toBe(false);
  });
});

describe("cubique16 : familles à paramètre, comparées à SymPy", () => {
  for (const f of fixtures.famille) {
    it(`P_m pour m = ${f.m}`, () => {
      expect(polyProche(polynomeFamille3(f.m), f.p3.map(C))).toBe(true);
      expect(polyProche(polynomeFamille2(f.m), f.p2.map(C))).toBe(true);
      const e3 = etudierFamille3(f.m)!;
      expect(e3.racines).toHaveLength(f.racines3.length);
      for (const ref of f.racines3) {
        const i = e3.racines.findIndex((z) => proche(z, C(ref.z), 1e-7));
        expect(i).toBeGreaterThanOrEqual(0);
        expect(e3.multiplicites[i]).toBe(ref.m);
      }
      const e2 = etudierFamille2(f.m)!;
      expect(e2.racines).toHaveLength(f.racines2.length);
      for (const ref of f.racines2) {
        const i = e2.racines.findIndex((z) => proche(z, C(ref.z), 1e-7));
        expect(i).toBeGreaterThanOrEqual(0);
        expect(e2.multiplicites[i]).toBe(ref.m);
      }
    });
  }
  it("natures attendues et valeurs invalides", () => {
    expect(etudierFamille2(3)!.nature).toBe("deux-reelles");
    expect(etudierFamille2(2)!.nature).toBe("double");
    expect(etudierFamille2(-2)!.nature).toBe("double");
    expect(etudierFamille2(1)!.nature).toBe("conjuguees");
    expect(etudierFamille2(1)!.delta).toBe(-12);
    expect(etudierFamille3(1.25)!.classement!.type).toBe("double-simple");
    expect(etudierFamille3(0.5)!.classement!.type).toBe("reelle-conjuguees");
    expect(etudierFamille3(-3)!.classement!.type).toBe("trois-reelles");
    expect(etudierFamille3(NaN)).toBeNull();
    expect(etudierFamille2(1e9)).toBeNull();
  });
});

describe("cubique16 : géométrie des trois racines, comparée à SymPy", () => {
  for (const g of fixtures.geometrie) {
    it(g.nom, () => {
      const [a, b, c] = g.racines.map(C);
      const r = geometrieRacines(a, b, c);
      expect(r.valide).toBe(true);
      expect(proche(r.centre, C(g.centre))).toBe(true);
      expect(r.aire).toBeCloseTo(g.aire, 9);
      g.cotes.forEach((d, i) => expect(r.cotes[i]).toBeCloseTo(d, 9));
    });
  }
  it("natures : équilatéral, isocèle, rectangle ; racine multiple et alignement refusés", () => {
    const [e1, e2, e3] = fixtures.geometrie[0].racines.map(C);
    expect(geometrieRacines(e1, e2, e3).nature!.equilateral).toBe(true);
    const [i1, i2, i3] = fixtures.geometrie[1].racines.map(C);
    const iso = geometrieRacines(i1, i2, i3);
    expect(iso.nature!.isocele).toBe(true);
    expect(iso.nature!.equilateral).toBe(false);
    const [r1, r2, r3] = fixtures.geometrie[2].racines.map(C);
    expect(geometrieRacines(r1, r2, r3).nature!.rectangle).toBe(true);
    const dbl = geometrieRacines(cx(1), cx(1), cx(3));
    expect(dbl.valide).toBe(false);
    expect(dbl.motif).toMatch(/confondues/);
    const al = geometrieRacines(cx(0), cx(1), cx(2));
    expect(al.valide).toBe(false);
    expect(al.motif).toMatch(/alignés/);
    expect(geometrieRacines(cx(1), cx(1), cx(1)).aire).toBe(0);
  });
});

describe("laboratoire de synthèse (E16) : problèmes contrôlés", () => {
  it("chaque étape accepte sa solution, refuse une réponse vide et marque sa compétence", async () => {
    const { PROBLEMES, COMPETENCES } = await import("../../components/labo-resolution/exp/E16");
    expect(PROBLEMES.length).toBeGreaterThanOrEqual(8);
    const ids = new Set(COMPETENCES.map((c) => c.id));
    for (const pb of PROBLEMES) {
      expect(pb.etapes.length, pb.titre).toBeGreaterThanOrEqual(3);
      for (const e of pb.etapes) {
        expect(ids.has(e.comp as never), `${pb.titre} / ${e.titre} : compétence`).toBe(true);
        const v = e.verifier(e.solution);
        expect(v.ok, `${pb.titre} / ${e.titre} : solution « ${e.solution} » refusée (${v.message})`).toBe(true);
        expect(e.verifier("").ok, `${pb.titre} / ${e.titre} : réponse vide acceptée`).toBe(false);
        expect(e.bilan).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    // les deux types d'objectifs (O1 et O2) sont couverts par au moins un problème
    expect(new Set(PROBLEMES.map((p) => p.type)).size).toBe(5);
  }, 20000);
});

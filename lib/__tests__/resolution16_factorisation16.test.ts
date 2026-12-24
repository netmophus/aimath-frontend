/**
 * Tests du moteur factorisation16 (expériences 9 à 12). Valeurs de référence recalculées indépendamment par SymPy :
 * script scratchpad/c10/sympy/factorisation16_sympy.py -> fixtures16/factorisation16.json.
 */
import { describe, expect, it } from "vitest";

import { cx, modC, sub, type Cx } from "@/lib/complexes";
import { evaluerPolynome, polynomeDepuisRacines } from "@/lib/equationsComplexes";
import {
  calculerPdeAlpha,
  comparerQuotient,
  construireDepuisRacines,
  controleSommeProduit,
  developperFactorisation,
  developperProduitLineaire,
  diagnostiquerFactorisation,
  diagnostiquerProduit,
  diagnostiquerSomme,
  effetCoefficientDominant,
  factoriserTrinome,
  identifierQuotient,
  lireNombre,
  messageComparaison,
  messageDiagnostic,
  racinesDepuisSommeProduit,
  sommeProduit,
  sommeProduitAttendus,
} from "@/lib/resolution16/factorisation16";
import fx from "./fixtures16/factorisation16.json";

const C = (t: number[]): Cx => cx(t[0], t[1]);
const proche = (u: Cx, v: Cx, tol = 1e-9) => modC(sub(u, v)) <= tol * Math.max(1, modC(v));
const procheP = (u: Cx[], v: number[][]) => u.length === v.length && u.every((w, k) => proche(w, C(v[k])));
const PAS_PARASITE = (s: string) => expect(s).not.toMatch(/NaN|undefined|Infinity/);

describe("expérience 9 : somme et produit (référence SymPy)", () => {
  it.each(fx.sp.map((c, i) => [i, c] as const))("construction depuis les racines, cas %i", (_, c) => {
    const r = construireDepuisRacines(C(c.a), C(c.z1), C(c.z2));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(procheP(r.p, c.coefs)).toBe(true);
    expect(proche(r.somme, C(c.S))).toBe(true);
    expect(proche(r.produit, C(c.P))).toBe(true);
    // Viète relu sur les coefficients
    expect(proche(r.sommeLue, C(c.S))).toBe(true);
    expect(proche(r.produitLu, C(c.P))).toBe(true);
    // concordance avec le développement du moteur existant
    expect(procheP(polynomeDepuisRacines([C(c.z1), C(c.z2)], C(c.a)), c.coefs)).toBe(true);
    const ctl = controleSommeProduit(r.a, r.b, r.c, C(c.z1), C(c.z2));
    expect(ctl.ok && ctl.bilan.sommeOk && ctl.bilan.produitOk).toBe(true);
  });
  it("racine double détectée", () => {
    const r = construireDepuisRacines(cx(1), cx(2, -1), cx(2, -1));
    expect(r.ok && r.double).toBe(true);
  });
  it("a = 0 refusé, modules démesurés refusés, aucun NaN", () => {
    const r = construireDepuisRacines(cx(0), cx(1), cx(2));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erreur).toMatch(/a ≠ 0/);
    expect(construireDepuisRacines(cx(1), cx(2e6), cx(1)).ok).toBe(false);
    expect(construireDepuisRacines(cx(1), cx(NaN), cx(1)).ok).toBe(false);
    expect(sommeProduitAttendus(cx(0), cx(1), cx(1)).ok).toBe(false);
  });
  it.each(fx.racines.map((c, i) => [i, c] as const))("racines depuis S et P, cas %i", (_, c) => {
    const r = racinesDepuisSommeProduit(C(c.S), C(c.P));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const att = c.racines.map(C);
    const ok = (r.racines[0] && att.some((a) => proche(r.racines[0], a))) && att.some((a) => proche(r.racines[1], a));
    expect(ok).toBe(true);
    expect(proche(sommeProduit(r.racines[0], r.racines[1]).somme, C(c.S))).toBe(true);
  });
  it("coefficient dominant : b et c multipliés, S et P inchangés", () => {
    const l = effetCoefficientDominant(cx(1, 2), cx(1, -2), [1, 2, -3, 0]);
    expect(l).toHaveLength(3); // a = 0 écarté
    for (const x of l) {
      expect(proche(x.somme, cx(2))).toBe(true);
      expect(proche(x.produit, cx(5))).toBe(true);
      expect(proche(x.b, cx(-2 * x.a))).toBe(true);
      expect(proche(x.c, cx(5 * x.a))).toBe(true);
    }
  });
  it("diagnostic des erreurs de somme et de produit", () => {
    // 2z² + 6z + 4 : S = −3, P = 2
    expect(diagnostiquerSomme(cx(2), cx(6), cx(-3))).toBe("ok");
    expect(diagnostiquerSomme(cx(2), cx(6), cx(3))).toBe("signe");
    expect(diagnostiquerSomme(cx(2), cx(6), cx(-6))).toBe("oubli-a");
    expect(diagnostiquerSomme(cx(2), cx(6), cx(7))).toBe("faux");
    expect(diagnostiquerProduit(cx(2), cx(4), cx(2))).toBe("ok");
    expect(diagnostiquerProduit(cx(2), cx(4), cx(4))).toBe("oubli-a");
    expect(diagnostiquerProduit(cx(2), cx(4), cx(-2))).toBe("signe");
    expect(diagnostiquerSomme(cx(0), cx(6), cx(1))).toBe("faux");
  });
});

describe("expérience 10 : vérification et factorisation", () => {
  const p = [cx(2), cx(4), cx(10)]; // 2z² + 4z + 10 = 2(z+1−2i)(z+1+2i)
  const r1 = cx(-1, 2);
  const r2 = cx(-1, -2);
  it("factorisation juste : redéveloppement exact", () => {
    const d = diagnostiquerFactorisation(p, { a: cx(2), z1: r1, z2: r2 });
    expect(d.ok && d.diagnostic.type === "ok" && d.diagnostic.ok).toBe(true);
  });
  it("développement progressif : monique puis a·", () => {
    const dev = developperFactorisation(cx(2), r1, r2);
    expect(procheP(dev.monique, [[1, 0], [2, 0], [5, 0]])).toBe(true);
    expect(procheP(dev.poly, [[2, 0], [4, 0], [10, 0]])).toBe(true);
  });
  it("erreurs typiques reconnues", () => {
    const t = (q: { a: Cx; z1: Cx; z2: Cx }) => {
      const d = diagnostiquerFactorisation(p, q);
      return d.ok ? d.diagnostic.type : "erreur";
    };
    expect(t({ a: cx(1), z1: r1, z2: r2 })).toBe("oubli-a");
    expect(t({ a: cx(2), z1: cx(1, -2), z2: cx(1, 2) })).toBe("signe");
    expect(t({ a: cx(2), z1: cx(5), z2: r2 })).toBe("racine-fausse");
    expect(t({ a: cx(2), z1: r1, z2: r1 })).toBe("multiplicite");
    expect(t({ a: cx(2), z1: cx(-1, 2.0001), z2: cx(-1, -2.0001) })).toBe("approche");
  });
  it("multiplicité : racine double donnée avec une seule bonne racine", () => {
    const q = [cx(1), cx(-6), cx(9)]; // (z−3)²
    const d = diagnostiquerFactorisation(q, { a: cx(1), z1: cx(3), z2: cx(-3) });
    expect(d.ok && d.diagnostic.type).toBe("multiplicite");
    const ok = diagnostiquerFactorisation(q, { a: cx(1), z1: cx(3), z2: cx(3) });
    expect(ok.ok && ok.diagnostic.ok).toBe(true);
  });
  it("lignes de comparaison : trois coefficients nommés", () => {
    const d = diagnostiquerFactorisation(p, { a: cx(1), z1: r1, z2: r2 });
    expect(d.ok && d.diagnostic.lignes.map((l) => l.egal)).toEqual([false, false, false]);
    expect(d.ok && d.diagnostic.lignes.map((l) => l.nom)).toEqual(["de z²", "de z", "constant"]);
  });
  it("cas limites : a = 0, grandeurs extrêmes, polynôme du mauvais degré", () => {
    expect(diagnostiquerFactorisation([cx(0), cx(1), cx(1)], { a: cx(1), z1: cx(1), z2: cx(1) }).ok).toBe(false);
    expect(diagnostiquerFactorisation(p, { a: cx(1e9), z1: cx(1), z2: cx(1) }).ok).toBe(false);
    expect(diagnostiquerFactorisation([cx(1), cx(1)], { a: cx(1), z1: cx(1), z2: cx(1) }).ok).toBe(false);
  });
  it("factorisation par le moteur : a(z−z₁)(z−z₂) se redéveloppe en P (coefficients complexes et décimaux)", () => {
    const cas: Cx[][] = [[cx(1), cx(0), cx(4)], [cx(1.5), cx(-3), cx(7.5)], [cx(1, 1), cx(2), cx(-1, 3)], [cx(1), cx(-6), cx(9)], [cx(-2), cx(0), cx(8)]];
    for (const q of cas) {
      const f = factoriserTrinome(q);
      expect(f.ok).toBe(true);
      if (!f.ok) continue;
      expect(procheP(developperFactorisation(f.a, f.racines[0], f.racines[1]).poly, q.map((w) => [w.re, w.im]))).toBe(true);
    }
  });
  it("messages sans NaN", () => {
    for (const t of ["ok", "approche", "signe", "oubli-a", "multiplicite", "racine-fausse", "autre"] as const) PAS_PARASITE(messageDiagnostic(t));
  });
});

describe("expérience 11 : une racine connue (référence SymPy)", () => {
  it.each(fx.cubique.map((c, i) => [i, c] as const))("calcul progressif de P(α), cas %i", (_, c) => {
    const p = c.p.map(C);
    const r = calculerPdeAlpha(p, C(c.alpha));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const k = r.calcul;
    expect(proche(k.alpha2, C(c.alpha2))).toBe(true);
    expect(proche(k.alpha3, C(c.alpha3))).toBe(true);
    k.termes.forEach((t, i) => expect(proche(t, C(c.termes[i]))).toBe(true));
    expect(proche(k.somme, C(c.valeur))).toBe(true);
    expect(proche(k.valeur, C(c.valeur))).toBe(true);
    expect(proche(k.reste, C(c.reste))).toBe(true); // reste de la division = P(α)
    expect(procheP(k.quotient, c.quotient)).toBe(true);
    expect(k.divisible).toBe(modC(C(c.reste)) < 1e-9);
  });
  it("statuts : exact, proche de 0 mais non nul, non nul", () => {
    const sx = (p: Cx[], a: Cx) => {
      const r = calculerPdeAlpha(p, a);
      return r.ok ? r.calcul.statut : "erreur";
    };
    expect(sx([cx(1), cx(-6), cx(11), cx(-6)], cx(1))).toBe("nul-exact");
    expect(sx([cx(1), cx(-6), cx(11), cx(-6)], cx(4))).toBe("non-nul");
    expect(sx([cx(1), cx(0), cx(-2), cx(0)], cx(1.414))).toBe("proche"); // √2 arrondi : jamais « racine »
    expect(sx([cx(1), cx(0), cx(-2), cx(0)], cx(0))).toBe("nul-exact");
    expect(sx([cx(1), cx(0), cx(-0.25), cx(0)], cx(0.5))).toBe("nul-tolerance");
  });
  it("a = 0, mauvais degré, valeurs extrêmes, NaN refusés", () => {
    expect(calculerPdeAlpha([cx(0), cx(1), cx(1), cx(1)], cx(1)).ok).toBe(false);
    expect(calculerPdeAlpha([cx(1), cx(1), cx(1)], cx(1)).ok).toBe(false);
    expect(calculerPdeAlpha([cx(1), cx(1), cx(1), cx(1)], cx(1e7)).ok).toBe(false);
    expect(calculerPdeAlpha([cx(1), cx(1), cx(1), cx(1)], cx(NaN)).ok).toBe(false);
  });
  it("valeur limite : α de module 10⁶ accepté, résultat fini", () => {
    const r = calculerPdeAlpha([cx(1), cx(0), cx(0), cx(0)], cx(1e6));
    expect(r.ok && Number.isFinite(r.calcul.module)).toBe(true);
  });
  it("lecture des saisies", () => {
    const l = lireNombre("1,5 - 2i");
    expect(l.ok && l.valeur).toEqual({ re: 1.5, im: -2 });
    expect(lireNombre("abc").ok).toBe(false);
    expect(lireNombre("").ok).toBe(false);
    expect(lireNombre("9999999").ok).toBe(false);
    const nul0 = lireNombre("-0");
    expect(nul0.ok && Object.is(nul0.valeur.re, -0)).toBe(false);
  });
});

describe("expérience 12 : identification du quotient (référence SymPy)", () => {
  it.each(fx.ident.map((c, i) => [i, c] as const))("développement de (z−α)(Az²+Bz+C), cas %i", (_, c) => {
    const dev = developperProduitLineaire(C(c.alpha), c.q.map(C));
    expect(procheP(dev, c.dev)).toBe(true);
  });
  it.each(fx.cubique.map((c, i) => [i, c] as const))("identification = division (SymPy), cas %i", (_, c) => {
    const r = identifierQuotient(c.p.map(C), C(c.alpha));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const i = r.identification;
    expect(procheP([i.A, i.B, i.C], c.quotient)).toBe(true);
    expect(proche(i.reste, C(c.reste))).toBe(true);
    expect(i.alphaRacine).toBe(modC(C(c.reste)) < 1e-9);
    if (i.alphaRacine) expect(procheP(i.redeveloppe, c.p)).toBe(true);
  });
  const P = [cx(2), cx(-3), cx(-3), cx(2)]; // 2(z−2)(z+1)(z−1/2)... racine 2 : 16−12−6+2 = 0
  it("comparaison : bonne réponse, erreurs de signe, oubli de a, α non racine", () => {
    const bon = identifierQuotient(P, cx(2));
    expect(bon.ok).toBe(true);
    if (!bon.ok) return;
    const { A, B, C: Cq } = bon.identification;
    const t = (q: Cx[], al = cx(2)) => {
      const r = comparerQuotient(P, al, q);
      return r.ok ? r.comparaison.type : "erreur";
    };
    expect(t([A, B, Cq])).toBe("ok");
    const sg = identifierQuotient(P, cx(-2));
    expect(sg.ok).toBe(true);
    if (sg.ok) expect(t([sg.identification.A, sg.identification.B, sg.identification.C])).toBe("signe");
    expect(t([cx(1), cx(B.re / 2), cx(Cq.re / 2)])).toBe("oubli-a");
    // oubli de A = a : chaîne d'identification avec A = 1 (B = b + α, C = c + αB)
    expect(t([cx(1), cx(-1), cx(-5)])).toBe("oubli-a");
    expect(t([A, B, Cq], cx(3))).toBe("pas-racine");
    expect(t([A, cx(9), Cq])).toBe("autre");
    expect(t([A, cx(B.re + 1e-4), Cq])).toBe("approche");
  });
  it("lignes de relations : quatre relations nommées, 4 vérifiées si juste", () => {
    const bon = identifierQuotient(P, cx(2));
    if (!bon.ok) throw new Error("x");
    const r = comparerQuotient(P, cx(2), [bon.identification.A, bon.identification.B, bon.identification.C]);
    expect(r.ok && r.comparaison.lignes.every((l) => l.egal)).toBe(true);
    expect(r.ok && r.comparaison.lignes.map((l) => l.degre)).toEqual([3, 2, 1, 0]);
  });
  it("cas limites : a = 0, mauvaise taille, extrêmes ; messages sans NaN", () => {
    expect(identifierQuotient([cx(0), cx(1), cx(1), cx(1)], cx(1)).ok).toBe(false);
    expect(identifierQuotient([cx(1), cx(1)], cx(1)).ok).toBe(false);
    expect(identifierQuotient(P, cx(1e8)).ok).toBe(false);
    expect(comparerQuotient(P, cx(2), [cx(1), cx(1)]).ok).toBe(false);
    for (const t of ["ok", "approche", "signe", "oubli-a", "pas-racine", "autre"] as const) PAS_PARASITE(messageComparaison(t));
  });
  it("racine double/triple : (z−1)³", () => {
    const r = identifierQuotient([cx(1), cx(-3), cx(3), cx(-1)], cx(1));
    expect(r.ok && r.identification.alphaRacine).toBe(true);
    expect(r.ok && procheP([r.identification.A, r.identification.B, r.identification.C], [[1, 0], [-2, 0], [1, 0]])).toBe(true);
    // la valeur de P en une racine est nulle
    expect(modC(evaluerPolynome([cx(1), cx(-3), cx(3), cx(-1)], cx(1)))).toBe(0);
  });
});

// Utilitaire de recette : DUMP16=<fichier.json> écrit les solutions des guidées et des défis (graine 1) pour piloter le navigateur.
describe("recette : export des solutions (désactivé sans DUMP16)", () => {
  it.runIf(!!process.env.DUMP16)("écrit le fichier", async () => {
    const { writeFileSync } = await import("node:fs");
    const ids = ["E09", "E10", "E11", "E12"];
    const sortie: Record<string, unknown> = {};
    for (const id of ids) {
      const { SPEC } = await import(`../../components/labo-resolution/exp/${id}.tsx`);
      sortie[SPEC.id] = {
        guidees: SPEC.guidees.map((g: { question: { solution: string; fausse: string } }) => ({ solution: g.question.solution, fausse: g.question.fausse })),
        defis: SPEC.defis.map((f: (g: number) => { solution: string; fausse: string; niveau: number }) => {
          const d = f(1);
          return { solution: d.solution, fausse: d.fausse, niveau: d.niveau };
        }),
      };
    }
    writeFileSync(process.env.DUMP16 as string, JSON.stringify(sortie, null, 1));
  });
});

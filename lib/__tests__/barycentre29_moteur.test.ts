import { describe, expect, it } from "vitest";

import {
  alignes, analyserRegroupement, barycentre, centreGravite, colineaires, concoursTriangle, dansTriangleFerme, droite, egalPt, fois, intersection,
  memeBarycentre, membreGauche, milieu, moments, multiplier, natureTriangle, normaliser, parametreT, plus, pointBarycentre, positionEquilibre, positionT,
  positionTriangle, pp, pt, relationBarycentrique, relationFondamentale, sommeCoeffs, sommesPartielles, thales, varignon, vecteurOG, vecteurPondere,
  verifierDeuxTiers, vec, type PP,
} from "@/lib/barycentre29/moteur";
import { ZERO, add, depuisPas, egal, estNul, lireQ, mul, q, sub, texQ, txtQ, UN, type Q } from "@/lib/barycentre29/rationnel";
import { generateur } from "@/lib/moivre12/outils";

const alea = (r: () => number, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const systemeAlea = (r: () => number, n: number, somme: "libre" | "nulle" = "libre"): PP[] => {
  const ps: PP[] = [];
  for (let i = 0; i < n; i++) ps.push(pp(String.fromCharCode(65 + i), q(alea(r, -8, 8), alea(r, 1, 3)), q(alea(r, -8, 8), alea(r, 1, 3)), q(alea(r, -6, 6), alea(r, 1, 3))));
  if (somme === "nulle") {
    const S = sommeCoeffs(ps.slice(0, -1));
    ps[n - 1] = { ...ps[n - 1], a: sub(ZERO, S) };
  }
  return ps;
};

describe("rationnels exacts", () => {
  it("opérations et réduction", () => {
    expect(add(q(1, 2), q(1, 3))).toEqual(q(5, 6));
    expect(mul(q(-2, 3), q(3, -4))).toEqual(q(1, 2));
    expect(q(4, -6)).toEqual({ n: -BigInt(2), d: BigInt(3) });
    expect(() => q(1, 0)).toThrow(RangeError);
  });
  it("lecture tolérante et refus des saisies incorrectes", () => {
    const ok = (s: string, v: Q) => {
      const l = lireQ(s);
      expect(l.ok, s).toBe(true);
      if (l.ok) expect(egal(l.valeur, v), s).toBe(true);
    };
    ok("3", q(3)); ok("−2", q(-2)); ok("0,5", q(1, 2)); ok("1.25", q(5, 4)); ok("3/4", q(3, 4)); ok("-7/2", q(-7, 2)); ok(" ( -3 ) / ( 6 ) ", q(-1, 2)); ok("0,3", q(3, 10));
    for (const s of ["", "abc", "1/0", "1/2/3", "--2", "2,,5", "12345678901234567890", "∞", "NaN", "1e5"]) expect(lireQ(s).ok, s).toBe(false);
  });
  it("affichage : jamais -0, fractions réduites", () => {
    expect(txtQ(q(0))).toBe("0");
    expect(txtQ(q(-3, 2))).toBe("−3/2");
    expect(texQ(q(-3, 2))).toBe("-\\dfrac{3}{2}");
    expect(depuisPas(0.34, q(1, 10))).toEqual(q(3, 10));
    expect(depuisPas(-0.01, q(1, 10))).toEqual(ZERO);
  });
});

describe("barycentre de deux points", () => {
  it("formule AG = β/(α+β) AB et relation barycentrique (100 tirages)", () => {
    const r = generateur(7);
    for (let k = 0; k < 100; k++) {
      const A = pt(q(alea(r, -9, 9), 2), q(alea(r, -9, 9)));
      const B = pt(q(alea(r, -9, 9)), q(alea(r, -9, 9), 2));
      const a = q(alea(r, -5, 5), alea(r, 1, 3));
      const b = q(alea(r, -5, 5), alea(r, 1, 3));
      const ps = [pp("A", A.x, A.y, a), pp("B", B.x, B.y, b)];
      const res = barycentre(ps);
      if (estNul(add(a, b))) {
        expect(res.type.startsWith("somme-nulle")).toBe(true);
        continue;
      }
      expect(res.type).toBe("unique");
      if (res.type !== "unique") continue;
      const t = parametreT(a, b)!;
      expect(egalPt(res.G, plus(A, fois(t, vec(A, B))))).toBe(true);
      expect(relationBarycentrique(ps)!.nul).toBe(true);
    }
  });
  it("positions selon t", () => {
    expect(positionT(q(-1, 2))).toBe("avant-A");
    expect(positionT(q(0))).toBe("en-A");
    expect(positionT(q(1, 3))).toBe("entre");
    expect(positionT(UN)).toBe("en-B");
    expect(positionT(q(3, 2))).toBe("apres-B");
    expect(positionT(parametreT(q(2), q(-2)))).toBe("indefinie");
    // deux coefficients négatifs : t ne dépend que du rapport
    expect(positionT(parametreT(q(-1), q(-3)))).toBe("entre");
  });
});

describe("n points : existence, unicité, somme nulle", () => {
  it("G vérifie Σ αᵢ GAᵢ = 0 et Σ αᵢ MAᵢ = S MG pour tout M (150 systèmes)", () => {
    const r = generateur(11);
    for (let k = 0; k < 150; k++) {
      const ps = systemeAlea(r, alea(r, 2, 6));
      const b = barycentre(ps);
      if (b.type !== "unique") continue;
      expect(relationBarycentrique(ps)!.nul).toBe(true);
      const M = pt(q(alea(r, -20, 20), 3), q(alea(r, -20, 20), 7));
      expect(relationFondamentale(ps, M)!.egaux).toBe(true);
    }
  });
  it("indépendance de l'origine : OG calculé depuis n'importe quel O désigne le même G", () => {
    const r = generateur(13);
    for (let k = 0; k < 100; k++) {
      const ps = systemeAlea(r, alea(r, 2, 6));
      const G = pointBarycentre(ps);
      if (G === null) continue;
      const O2 = pt(q(alea(r, -30, 30), 4), q(alea(r, -30, 30), 5));
      const OG = vecteurOG(ps, O2)!;
      expect(egalPt(plus(O2, OG), G)).toBe(true);
    }
  });
  it("somme nulle : le vecteur Σ αᵢ MAᵢ ne dépend pas de M ; trois situations distinctes (100 systèmes)", () => {
    const r = generateur(17);
    let nonNul = 0;
    for (let k = 0; k < 100; k++) {
      const ps = systemeAlea(r, alea(r, 2, 5), "nulle");
      expect(estNul(sommeCoeffs(ps))).toBe(true);
      const v0 = vecteurPondere(ps, pt(0, 0));
      const M = pt(q(alea(r, -9, 9), 2), q(alea(r, -9, 9), 3));
      expect(egalPt(membreGauche(ps, M), v0)).toBe(true);
      const b = barycentre(ps);
      expect(b.type === "somme-nulle-constant-non-nul" || b.type === "somme-nulle-constant-nul").toBe(true);
      if (b.type === "somme-nulle-constant-non-nul") nonNul++;
      expect(pointBarycentre(ps)).toBeNull();
      expect(relationFondamentale(ps, M)).toBeNull();
    }
    expect(nonNul).toBeGreaterThan(50);
    // cas « tous les points conviennent » : A, B de coefficients 1 et −1 en un même point
    expect(barycentre([pp("A", 2, 3, 1), pp("B", 2, 3, -1)]).type).toBe("somme-nulle-constant-nul");
    expect(barycentre([]).type).toBe("vide");
  });
  it("homogénéité et normalisation", () => {
    const r = generateur(19);
    for (let k = 0; k < 100; k++) {
      const ps = systemeAlea(r, alea(r, 2, 6));
      const G = pointBarycentre(ps);
      if (G === null) continue;
      const kk = q(alea(r, -7, 7), alea(r, 1, 4));
      if (estNul(kk)) {
        expect(pointBarycentre(multiplier(ps, kk))).toBeNull();
        continue;
      }
      expect(egalPt(pointBarycentre(multiplier(ps, kk))!, G)).toBe(true);
      const N = normaliser(ps)!;
      expect(egal(sommeCoeffs(N), UN)).toBe(true);
      expect(egalPt(pointBarycentre(N)!, G)).toBe(true);
    }
    expect(normaliser([pp("A", 0, 0, 1), pp("B", 1, 0, -1)])).toBeNull();
  });
  it("sommes partielles", () => {
    const ps = [pp("A", 1, 2, 2), pp("B", 3, 0, -1), pp("C", 0, 4, 3)];
    const s = sommesPartielles(ps, pt(0, 0));
    expect(egalPt(s[2], vecteurPondere(ps, pt(0, 0)))).toBe(true);
    expect(s).toHaveLength(3);
  });
});

describe("associativité et regroupements", () => {
  it("tout regroupement valide redonne le même barycentre (200 tirages)", () => {
    const r = generateur(23);
    let valides = 0;
    for (let k = 0; k < 200; k++) {
      const n = alea(r, 3, 6);
      const ps = systemeAlea(r, n);
      if (pointBarycentre(ps) === null) continue;
      const idx = Array.from({ length: n }, (_, i) => i).filter(() => r() < 0.5);
      if (idx.length < 2 || idx.length === n) continue;
      const an = analyserRegroupement(ps, [idx]);
      const res = memeBarycentre(ps, [idx]);
      if (an.valide) {
        valides++;
        expect(res).toBe(true);
      } else expect(an.problemes.some((p) => p.type === "somme-nulle")).toBe(true);
    }
    expect(valides).toBeGreaterThan(40);
  });
  it("diagnostics : somme nulle, recouvrement, oubli, groupe vide, indice invalide", () => {
    const ps = [pp("A", 0, 0, 1), pp("B", 1, 0, -1), pp("C", 0, 1, 2), pp("D", 1, 1, 1)];
    expect(analyserRegroupement(ps, [[0, 1]]).problemes).toContainEqual({ type: "somme-nulle", groupe: 0 });
    expect(analyserRegroupement(ps, [[0, 2], [2, 3]]).problemes.some((p) => p.type === "recouvrement")).toBe(true);
    expect(analyserRegroupement(ps, [[0, 2]], true).problemes.filter((p) => p.type === "oublie")).toHaveLength(2);
    expect(analyserRegroupement(ps, [[]]).problemes.some((p) => p.type === "groupe-vide")).toBe(true);
    expect(analyserRegroupement(ps, [[0, 9]]).problemes.some((p) => p.type === "indice-invalide")).toBe(true);
    const ok = analyserRegroupement(ps, [[0, 2]]);
    expect(ok.valide).toBe(true);
    expect(ok.systemeReduit).toHaveLength(3);
  });
});

describe("triangle", () => {
  it("centre de gravité : isobarycentre, AG = (2/3) AI (100 triangles)", () => {
    const r = generateur(29);
    for (let k = 0; k < 100; k++) {
      const A = pt(alea(r, -9, 9), alea(r, -9, 9));
      const B = pt(alea(r, -9, 9), alea(r, -9, 9));
      const C = pt(alea(r, -9, 9), alea(r, -9, 9));
      const G = pointBarycentre([pp("A", A.x, A.y, 1), pp("B", B.x, B.y, 1), pp("C", C.x, C.y, 1)])!;
      expect(egalPt(G, centreGravite(A, B, C))).toBe(true);
      expect(verifierDeuxTiers(A, B, C)).toBe(true);
      expect(egalPt(vec(A, G), fois(q(2, 3), vec(A, milieu(B, C))))).toBe(true);
    }
  });
  it("positions : intérieur, côté, sommet, extérieur, dégénéré, somme nulle", () => {
    const A = pt(0, 0), B = pt(6, 0), C = pt(0, 6);
    expect(positionTriangle(A, B, C, [q(1), q(1), q(1)]).type).toBe("interieur");
    expect(positionTriangle(A, B, C, [q(1), q(1), q(0)]).type).toBe("sur-un-cote");
    expect(positionTriangle(A, B, C, [q(0), q(0), q(5)]).type).toBe("sommet");
    expect(positionTriangle(A, B, C, [q(2), q(-1), q(1)]).type).toBe("exterieur");
    expect(positionTriangle(A, B, C, [q(1), q(-1), q(0)]).type).toBe("sans-barycentre");
    expect(positionTriangle(A, B, pt(12, 0), [q(1), q(1), q(1)]).type).toBe("degenere");
    // le critère est cohérent avec la géométrie : tous coefficients > 0 ⇒ G dans le triangle (coordonnées)
    const r = generateur(31);
    for (let k = 0; k < 100; k++) {
      const co: [Q, Q, Q] = [q(alea(r, 1, 6)), q(alea(r, 1, 6)), q(alea(r, 1, 6))];
      const p = positionTriangle(A, B, C, co);
      expect(dansTriangleFerme(p)).toBe(true);
      const G = pointBarycentre([pp("A", 0, 0, co[0]), pp("B", 6, 0, co[1]), pp("C", 0, 6, co[2])])!;
      expect(G.x.n > BigInt(0) && G.y.n > BigInt(0) && num(add(G.x, G.y)) < 6).toBe(true);
    }
  });
  it("nature d'un triangle", () => {
    expect(natureTriangle(pt(0, 0), pt(4, 0), pt(0, 3))).toBe("rectangle");
    expect(natureTriangle(pt(0, 0), pt(4, 0), pt(0, 4))).toBe("isocele-rectangle");
    expect(natureTriangle(pt(0, 0), pt(4, 0), pt(2, 5))).toBe("isocele");
    expect(natureTriangle(pt(0, 0), pt(6, 0), pt(7, 1))).toBe("obtusangle");
    expect(natureTriangle(pt(0, 0), pt(6, 0), pt(3, 1))).toBe("isocele-obtusangle");
    expect(natureTriangle(pt(0, 0), pt(4, 0), pt(1, 3))).toBe("acutangle");
    expect(natureTriangle(pt(0, 0), pt(4, 0), pt(8, 0))).toBe("degenere");
  });
  it("concours de (AD), (BE), (CF) en G ; cas indéfinis signalés (100 tirages)", () => {
    const r = generateur(37);
    for (let k = 0; k < 100; k++) {
      const A = pt(alea(r, -9, 9), alea(r, -9, 9)), B = pt(alea(r, -9, 9), alea(r, -9, 9)), C = pt(alea(r, -9, 9), alea(r, -9, 9));
      const a = q(alea(r, -5, 5)), b = q(alea(r, -5, 5)), c = q(alea(r, -5, 5));
      const cfg = concoursTriangle(A, B, C, a, b, c);
      if (cfg.concourantes !== null && cfg.droites.every((d) => d !== null)) expect(cfg.concourantes).toBe(true);
      if (estNul(add(b, c))) expect(cfg.pieds.D).toBeNull();
      if (estNul(add(add(a, b), c))) expect(cfg.G).toBeNull();
    }
  });
});

describe("droites, alignement, quadrilatère, planche, Thalès", () => {
  it("intersection exacte, parallèles, confondues, droite non définie", () => {
    const d1 = droite(pt(0, 0), pt(2, 2)), d2 = droite(pt(0, 4), pt(4, 0));
    const i = intersection(d1, d2);
    expect(i.type === "point" && egalPt(i.M, pt(2, 2))).toBe(true);
    expect(intersection(d1, droite(pt(0, 1), pt(1, 2))).type).toBe("paralleles");
    expect(intersection(d1, droite(pt(1, 1), pt(3, 3))).type).toBe("confondues");
    expect(droite(pt(1, 1), pt(1, 1))).toBeNull();
    expect(intersection(d1, null).type).toBe("indefinie");
    expect(alignes(pt(0, 0), pt(1, 1), pt(5, 5))).toBe(true);
    expect(colineaires(pt(1, 2), pt(2, 4))).toBe(true);
  });
  it("quadrilatère : segments des milieux ont même milieu, = isobarycentre (100 quadrilatères, croisés et dégénérés inclus)", () => {
    const r = generateur(41);
    for (let k = 0; k < 100; k++) {
      const [A, B, C, D] = [0, 1, 2, 3].map(() => pt(alea(r, -6, 6), alea(r, -6, 6)));
      const v = varignon(A, B, C, D);
      expect(v.milieuxCommuns).toBe(true);
      expect(v.parallelogrammeDesMilieux).toBe(true);
    }
  });
  it("planche : équilibre au barycentre, moments nuls ; déséquilibre dans le bon sens", () => {
    const ch = [{ x: q(-3), m: q(2) }, { x: q(6), m: q(1) }];
    const eq = positionEquilibre(ch)!;
    expect(eq).toEqual(ZERO);
    expect(moments(ch, eq).etat).toBe("equilibre");
    expect(moments(ch, q(-1)).etat).toBe("penche-droite");
    expect(moments(ch, q(2)).etat).toBe("penche-gauche");
    expect(positionEquilibre([{ x: q(0), m: q(0) }])).toBeNull();
  });
  it("Thalès : (QG) ∥ (PB) pour tous les signes (100 tirages)", () => {
    const r = generateur(43);
    for (let k = 0; k < 100; k++) {
      const A = pt(alea(r, -9, 0), alea(r, -5, 5)), B = pt(alea(r, 1, 9), alea(r, -5, 5));
      const a = q(alea(r, -6, 6)), b = q(alea(r, -6, 6));
      const t = thales(A, B, a, b, pt(1, 3));
      if (estNul(add(a, b)) || (A.y.n === B.y.n && false)) {
        expect(t).toBeNull();
        continue;
      }
      if (t === null) continue; // u colinéaire à AB
      expect(t.paralleles).toBe(true);
      expect(egalPt(t.G, pointBarycentre([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b)])!)).toBe(true);
    }
  });
});

function num(a: Q): number {
  return Number(a.n) / Number(a.d);
}

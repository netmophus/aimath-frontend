import { describe, expect, it } from "vitest";

import {
  FONCTIONS,
  IDS_EQUATION,
  IDS_ERREUR,
  IDS_FONCTION,
  IDS_LIMITE,
  IDS_PROPRIETE,
  LIMITES,
  PARAMS_EQUATION,
  conditionsPropriete,
  contient,
  evaluerErreur,
  evaluerPropriete,
  fenetreLimite,
  fmtAxe,
  fmtNb,
  graduations,
  penteLn,
  pointInterieur,
  resoudre,
  signeLn,
  tangente,
  verifieNumeriquement,
  xDe,
} from "@/lib/logarithme";

describe("formats", () => {
  it("fmtNb : virgule, infinis, notation scientifique", () => {
    expect(fmtNb(0.5)).toBe("0,5");
    expect(fmtNb(Infinity)).toBe("+∞");
    expect(fmtNb(-Infinity)).toBe("-∞");
    expect(fmtNb(1e-6)).toBe("1×10⁻⁶");
    expect(fmtNb(0)).toBe("0");
  });
  it("fmtAxe et graduations", () => {
    expect(fmtAxe(0)).toBe("0");
    expect(fmtAxe(2e-6)).toBe("2×10⁻⁶");
    const g = graduations(0, 3e-6, 6);
    expect(g.length).toBeGreaterThan(2);
    expect(g.every((v) => v >= 0 && v <= 3e-6 + 1e-15)).toBe(true);
  });
});

describe("explorer", () => {
  it("signe de ln x : démontré par ln 1 = 0 et la croissance, confronté à Math.log", () => {
    for (let x = 0.01; x < 20; x += 0.01) {
      const s = signeLn(x);
      const v = Math.log(x);
      if (s === "negatif") expect(v).toBeLessThan(0);
      else if (s === "positif") expect(v).toBeGreaterThan(0);
      else expect(Math.abs(v)).toBeLessThan(1e-8);
    }
    expect(signeLn(1)).toBe("nul");
  });
  it("tangente : pente 1/x, ln e = 1 et ln 1 = 0", () => {
    expect(penteLn(4)).toBe(0.25);
    expect(Math.log(1)).toBe(0);
    expect(Math.abs(Math.log(Math.E) - 1)).toBeLessThan(1e-15);
    const t = tangente(Math.E, 1, penteLn(Math.E));
    expect(t.ordonnee).toBeCloseTo(0, 12);
  });
});

describe("propriétés", () => {
  const cas: Array<[(typeof IDS_PROPRIETE)[number], number, number, number]> = [
    ["produit", 2, 3, 2],
    ["quotient", 7, 2, 2],
    ["inverse", 5, 1, 2],
    ["puissance", 3, 1, 4],
    ["puissance", 3, 1, -2],
    ["racine", 9, 1, 2],
  ];
  for (const [id, a, b, n] of cas) {
    it(`${id} (${a}, ${b}, ${n}) : les deux membres sont égaux`, () => {
      const r = evaluerPropriete(id, a, b, n);
      expect(r.valide).toBe(true);
      expect(r.egal).toBe(true);
      expect(r.etapes.length).toBeGreaterThanOrEqual(2);
    });
  }
  it("balayage : les cinq propriétés valent sur 2000 triplets", () => {
    let k = 0;
    for (const id of IDS_PROPRIETE) {
      for (let a = 0.1; a <= 20; a += 0.7) {
        for (let b = 0.1; b <= 20; b += 3.1) {
          for (const n of [-3, -1, 1, 2, 5]) {
            const r = evaluerPropriete(id, a, b, n);
            expect(r.egal).toBe(true);
            k++;
          }
        }
      }
    }
    expect(k).toBeGreaterThan(500);
  });
  it("conditions de définition", () => {
    expect(conditionsPropriete("produit", -1, 2, 1)).not.toBeNull();
    expect(conditionsPropriete("produit", 2, 0, 1)).not.toBeNull();
    expect(conditionsPropriete("puissance", 2, 1, 1.5)).not.toBeNull();
    expect(conditionsPropriete("racine", 4, -5, 1)).toBeNull();
    expect(evaluerPropriete("produit", -2, 3, 1).valide).toBe(false);
  });
  it("erreurs classiques : fausses en général, coïncidence à signaler", () => {
    expect(evaluerErreur("somme", 2, 3, 2).coincide).toBe(false);
    // a + b = ab  (a = b = 2) : ln 4 = 2 ln 2, coïncidence
    expect(evaluerErreur("somme", 2, 2, 2).coincide).toBe(true);
    expect(evaluerErreur("difference", 2, 5, 1).defini).toBe(false);
    expect(evaluerErreur("quotient-ln", 5, 1, 1).defini).toBe(false);
    for (const id of IDS_ERREUR) expect(evaluerErreur(id, 3, 7, 3).texFausse).not.toBe("");
  });
});

describe("limites : valeurs cohérentes avec la limite démontrée", () => {
  it("ln en 0+ et +∞, ln x/x, x ln x, ln x/√x", () => {
    expect(Math.log(1e-300)).toBeLessThan(-600);
    expect(Math.log(1e300)).toBeGreaterThan(600);
    for (const id of ["ln-sur-x", "croissances-comparees"] as const) {
      const l = LIMITES[id];
      let prec = Infinity;
      for (let t = 4; t <= 8; t++) {
        const v = Math.abs(l.f(10 ** t));
        expect(v).toBeLessThan(prec);
        prec = v;
      }
      expect(Math.abs(l.f(1e8))).toBeLessThan(1e-2);
    }
    expect(Math.abs(LIMITES["x-ln-x"].f(1e-8))).toBeLessThan(1e-6);
  });
  it("preuve ln x < 2√x : borne de ln x/x par 2/√x pour x > 1", () => {
    for (let x = 1.01; x < 1e6; x *= 1.07) {
      expect(Math.log(x)).toBeLessThan(2 * Math.sqrt(x));
      expect(Math.log(x) / x).toBeLessThan(2 / Math.sqrt(x));
    }
  });
  it("ln x ≤ x − 1 (étude de x − 1 − ln x, minimum en 1)", () => {
    for (let x = 0.001; x < 100; x *= 1.1) expect(Math.log(x)).toBeLessThanOrEqual(x - 1 + 1e-12);
  });
  it("xDe et fenêtres : finies, bien ordonnées, contiennent le point", () => {
    for (const id of IDS_LIMITE) {
      const l = LIMITES[id];
      for (let t = l.tMin; t <= l.tMax + 1e-9; t += 0.5) {
        const x = xDe(l, t);
        for (const vue of ["auto", "ensemble"] as const) {
          const w = fenetreLimite(id, x, vue);
          for (const v of [w.xmin, w.xmax, w.ymin, w.ymax]) expect(Number.isFinite(v)).toBe(true);
          expect(w.xmax).toBeGreaterThan(w.xmin);
          expect(w.ymax).toBeGreaterThan(w.ymin);
          if (vue === "auto" && id !== "asymptote") expect(x).toBeLessThanOrEqual(w.xmax);
        }
      }
    }
  });
});

describe("équations et inéquations : balayage de contrôle", () => {
  for (const id of IDS_EQUATION) {
    const pr = PARAMS_EQUATION[id];
    const valeurs = pr.valeurs ?? Array.from({ length: pr.max - pr.min + 1 }, (_, i) => pr.min + i);
    for (const p of valeurs) {
      it(`${id} (paramètre ${p})`, () => {
        const r = resoudre(id, p);
        expect(r.etapes[0]).toMatch(/Domaine/);
        expect(r.etapes[r.etapes.length - 1]).toMatch(/Vérification/);
        if (r.relation === "=") {
          expect(r.solutions.length).toBeGreaterThan(0);
          for (const s of r.solutions) {
            expect(contient(r.domaine, s)).toBe(true);
            expect(Math.abs(r.g(s) - r.h(s))).toBeLessThan(1e-9);
          }
          // aucune autre solution : on balaie le domaine
          for (let x = r.domaine.lo + 0.003; x < 40; x += 0.003) {
            if (Math.abs(x - r.solutions[0]) < 0.01) continue;
            expect(Math.abs(r.g(x) - r.h(x))).toBeGreaterThan(1e-6);
          }
          // les candidats rejetés sont bien hors du domaine
          for (const c of r.candidats) expect(contient(r.domaine, c.x)).toBe(c.retenu);
        } else {
          const sol = r.solution!;
          for (let x = -5; x < 60; x += 0.0137) {
            const attendu = contient(sol, x) && contient(r.domaine, x);
            const g = r.g(x);
            const h = r.h(x);
            if (!contient(r.domaine, x)) continue;
            if (Math.abs(g - h) < 1e-9) continue; // frontière
            expect(verifieNumeriquement(r, x)).toBe(attendu);
          }
          for (const c of r.candidats) expect(verifieNumeriquement(r, c.x)).toBe(c.retenu);
        }
      });
    }
  }
  it("ln x = k : la solution est e^k et ln(e^k) = k", () => {
    for (let k = -3; k <= 3; k++) {
      const r = resoudre("ln-egal-k", k);
      expect(Math.abs(Math.log(r.solutions[0]) - k)).toBeLessThan(1e-12);
    }
  });
});

describe("dérivation : dérivées, signes, extremums, tableaux", () => {
  for (const id of IDS_FONCTION) {
    const F = FONCTIONS[id];
    it(`${id} : dérivée = limite du taux d'accroissement`, () => {
      const [a, b] = F.plage;
      for (let x = a; x <= b; x += (b - a) / 40) {
        const h = 1e-6 * Math.max(1, Math.abs(x)) * Math.min(1, x - F.lo > 0 && Number.isFinite(F.lo) ? x - F.lo : 1);
        const num = (F.f(x + h) - F.f(x - h)) / (2 * h);
        expect(Math.abs(num - F.fp(x))).toBeLessThan(1e-4 * Math.max(1, Math.abs(F.fp(x))));
      }
    });
    it(`${id} : signes du tableau = signes de f′ ; valeurs aux points critiques`, () => {
      const xs = F.abscisses;
      expect(F.signes.length).toBe(xs.length - 1);
      expect(F.points.length).toBe(xs.length);
      expect(F.valeurs.length).toBe(xs.length);
      for (let i = 0; i < F.signes.length; i++) {
        const lo = xs[i];
        const hi = xs[i + 1];
        for (let k = 1; k <= 20; k++) {
          const x = Number.isFinite(lo) && Number.isFinite(hi) ? lo + ((hi - lo) * k) / 21 : pointInterieur(lo, hi) + (k - 10) * 0.37 * (Number.isFinite(hi) ? -1 : 1) * (Number.isFinite(lo) ? 1 : 1);
          if (!(x > lo && x < hi) || x <= F.lo || x >= F.hi) continue;
          expect(Math.sign(F.fp(x))).toBe(F.signes[i] === "+" ? 1 : -1);
        }
      }
      if (F.extremum) {
        const e = F.extremum;
        expect(Math.abs(F.fp(e.x))).toBeLessThan(1e-12);
        expect(Math.abs(F.f(e.x) - e.y)).toBeLessThan(1e-12);
        for (let x = Math.max(F.lo + 0.01, F.plage[0]); x <= F.plage[1]; x += 0.01) {
          if (e.type === "min") expect(F.f(x)).toBeGreaterThanOrEqual(e.y - 1e-12);
          else expect(F.f(x)).toBeLessThanOrEqual(e.y + 1e-12);
        }
      } else {
        expect(F.signes.every((s) => s === F.signes[0])).toBe(true);
      }
    });
    it(`${id} : fenêtre, plage et x0 dans le domaine, guide cohérent`, () => {
      expect(F.x0).toBeGreaterThan(F.lo);
      expect(F.x0).toBeGreaterThanOrEqual(F.plage[0]);
      expect(F.x0).toBeLessThanOrEqual(F.plage[1]);
      expect(F.plage[0]).toBeGreaterThan(F.lo);
      expect(F.fenetre.xmax).toBeGreaterThan(F.fenetre.xmin);
      expect(F.guide.length).toBe(4);
      for (const q of F.guide) {
        expect(q.options.length).toBe(3);
        expect(q.bonne).toBeGreaterThanOrEqual(0);
        expect(q.bonne).toBeLessThan(3);
      }
    });
  }
  it("limites aux bornes cohérentes avec les valeurs numériques", () => {
    expect(FONCTIONS.ln.f(1e-12)).toBeLessThan(-25);
    expect(FONCTIONS["ln-2x-plus-1"].f(-0.5 + 1e-12)).toBeLessThan(-25);
    expect(FONCTIONS["ln-x2-plus-1"].f(1e6)).toBeGreaterThan(25);
    expect(Math.abs(FONCTIONS["x-ln-x"].f(1e-12))).toBeLessThan(1e-10);
    expect(FONCTIONS["ln-sur-x"].f(1e-12)).toBeLessThan(-1e12);
    expect(Math.abs(FONCTIONS["ln-sur-x"].f(1e12))).toBeLessThan(1e-10);
  });
});

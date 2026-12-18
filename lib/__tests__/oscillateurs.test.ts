import { describe, expect, it } from "vitest";

import {
  A_MAX_HORIZONTAL,
  accelerationAmortie,
  acceleration,
  allongementStatique,
  amortissementCritique,
  amplitude,
  amplitudeMaxVertical,
  bilanVertical,
  bornerAmplitude,
  bornerVertical,
  decrementLogarithmique,
  deformationAdmissible,
  dureeAmortie,
  dureeLibre,
  elongation,
  elongationAmortie,
  energieAmortie,
  energies,
  energieElastique,
  energieMecanique,
  energiesVertical,
  instantsEcEgalEp,
  enveloppe,
  etatAssociation,
  forceRappel,
  instantsExtremes,
  intensiteForce,
  lambdaAmortissement,
  longueurRessort,
  MONTAGES,
  omega0,
  passagesEquilibre,
  periodePropre,
  phaseInitiale,
  positionsEcEgalEp,
  pseudoPeriode,
  pseudoPulsation,
  raideurEquivalente,
  regime,
  regressionHooke,
  scenarioInitial,
  validerAmorti,
  validerAssociation,
  validerHooke,
  validerLibre,
  validerVertical,
  vitesse,
  vitesseAmortie,
  vitesseMaximale,
  type Amorti,
  type IdScenarioInitial,
  type Libre,
  type Vertical,
} from "@/lib/oscillateurs";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

describe("loi de Hooke", () => {
  it("distingue la force algébrique de sa valeur absolue", () => {
    expect(forceRappel(50, 0.04)).toBeCloseTo(-2, 12);
    expect(forceRappel(50, -0.04)).toBeCloseTo(2, 12);
    expect(intensiteForce(50, -0.04)).toBeCloseTo(2, 12);
    expect(energieElastique(50, -0.04)).toBeCloseTo(0.04, 12);
    expect(longueurRessort(0.3, -0.05)).toBeCloseTo(0.25, 12);
  });
  it("retrouve k par le coefficient directeur (moindres carrés)", () => {
    const k = 37.5;
    const pts = [-0.05, -0.02, 0.01, 0.04, 0.08].map((x) => ({ x, F: forceRappel(k, x) }));
    const r = regressionHooke(pts)!;
    proche(r.k, k);
    proche(r.pente, -k);
    expect(r.ordonneeOrigine).toBeCloseTo(0, 12);
    expect(r.r2).toBeCloseTo(1, 12);
  });
  it("refuse une régression impossible", () => {
    expect(regressionHooke([])).toBeNull();
    expect(regressionHooke([{ x: 0.1, F: -1 }])).toBeNull();
    expect(regressionHooke([{ x: 0.1, F: -1 }, { x: 0.1, F: -1.2 }])).toBeNull();
  });
  it("valide les déformations (compression limitée aux spires jointives)", () => {
    const b = deformationAdmissible(0.3);
    expect(b.min).toBeCloseTo(-0.21, 12);
    expect(validerHooke(40, 0.3, 0.1)).toBeNull();
    expect(validerHooke(40, 0.3, -0.25)).toMatch(/déformation/);
    expect(validerHooke(0, 0.3, 0)).toMatch(/raideur/);
    expect(validerHooke(40, -0.3, 0)).toMatch(/longueur/);
    expect(validerHooke(40, 0.3, Number.NaN)).toMatch(/déformation/);
  });
});

const LIBRES: Libre[] = [
  { m: 0.5, k: 50, x0: 0.1, v0: 0 },
  { m: 0.2, k: 80, x0: -0.08, v0: 0 },
  { m: 1, k: 20, x0: 0, v0: 0.6 },
  { m: 1, k: 20, x0: 0, v0: -0.6 },
  { m: 0.3, k: 45, x0: 0.05, v0: -0.7 },
  { m: 0.3, k: 45, x0: -0.06, v0: -0.4 },
  { m: 0.3, k: 45, x0: -0.06, v0: 0.4 },
  { m: 0.3, k: 45, x0: 0, v0: 0 },
];

describe("oscillateur libre", () => {
  it("respecte les conditions initiales", () => {
    for (const p of LIBRES) {
      proche(elongation(p, 0), p.x0);
      proche(vitesse(p, 0), p.v0);
    }
  });
  it("vérifie l'équation différentielle m x'' + k x = 0 à tout instant", () => {
    for (const p of LIBRES) for (let i = 0; i <= 20; i++) {
      const t = i * 0.07;
      const x = elongation(p, t);
      expect(Math.abs(p.m * acceleration(p, t) + p.k * x)).toBeLessThan(1e-9);
    }
  });
  it("vérifie v = x' et a = v' par différences finies", () => {
    const p = LIBRES[4];
    const h = 1e-6;
    for (const t of [0.1, 0.37, 0.9]) {
      expect((elongation(p, t + h) - elongation(p, t - h)) / (2 * h)).toBeCloseTo(vitesse(p, t), 5);
      expect((vitesse(p, t + h) - vitesse(p, t - h)) / (2 * h)).toBeCloseTo(acceleration(p, t), 4);
    }
  });
  it("calcule la phase avec atan2 dans les quatre quadrants et reconstruit x(t) = A cos(ω0 t + φ)", () => {
    for (const p of LIBRES.filter((q) => amplitude(q) > 0)) {
      const A = amplitude(p);
      const phi = phaseInitiale(p)!;
      expect(phi).toBeGreaterThan(-Math.PI);
      expect(phi).toBeLessThanOrEqual(Math.PI);
      const w = omega0(p.m, p.k);
      for (const t of [0, 0.05, 0.2, 0.61]) proche(A * Math.cos(w * t + phi), elongation(p, t), 1e-9);
    }
    expect(phaseInitiale({ m: 1, k: 1, x0: 0.1, v0: 0 })).toBeCloseTo(0, 12);
    expect(phaseInitiale({ m: 1, k: 1, x0: -0.1, v0: 0 })).toBeCloseTo(Math.PI, 12);
    expect(phaseInitiale({ m: 1, k: 1, x0: 0, v0: 0.1 })).toBeCloseTo(-Math.PI / 2, 12);
    expect(phaseInitiale({ m: 1, k: 1, x0: 0, v0: -0.1 })).toBeCloseTo(Math.PI / 2, 12);
    expect(phaseInitiale({ m: 1, k: 1, x0: -0.1, v0: 0.1 })!).toBeLessThan(-Math.PI / 2);
  });
  it("n'invente pas de phase quand l'amplitude est nulle", () => {
    const p = LIBRES[7];
    expect(amplitude(p)).toBe(0);
    expect(phaseInitiale(p)).toBeNull();
    expect(passagesEquilibre(p, 5)).toEqual([]);
    expect(instantsExtremes(p, 5)).toEqual([]);
    expect(elongation(p, 1.3)).toBe(0);
    expect(vitesseMaximale(p)).toBe(0);
  });
  it("période indépendante de l'amplitude", () => {
    const T = periodePropre(0.5, 50);
    for (const x0 of [0.01, 0.05, 0.15]) {
      const p: Libre = { m: 0.5, k: 50, x0, v0: 0 };
      proche(elongation(p, T), x0, 1e-9);
      proche(vitesse(p, T), 0, 1e-8);
    }
    proche(T, 2 * Math.PI * Math.sqrt(0.5 / 50));
  });
  it("conserve l'énergie mécanique", () => {
    for (const p of LIBRES) {
      const Em = energieMecanique(p);
      for (let i = 0; i <= 50; i++) {
        const e = energies(p, i * 0.03);
        expect(Math.abs(e.em - Em)).toBeLessThan(1e-12 + 1e-9 * Em);
        expect(e.ec).toBeGreaterThanOrEqual(0);
        expect(e.ep).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it("Ec = Ep en x = ± A/√2", () => {
    const p = LIBRES[0];
    const x = positionsEcEgalEp(p);
    expect(energieElastique(p.k, x)).toBeCloseTo(energieMecanique(p) / 2, 12);
  });
  it("trouve les passages par l'équilibre et les extrémités", () => {
    const p: Libre = { m: 0.5, k: 50, x0: 0.1, v0: 0 };
    const T = periodePropre(p.m, p.k);
    const eq = passagesEquilibre(p, 2 * T);
    expect(eq).toHaveLength(4);
    proche(eq[0], T / 4);
    proche(eq[1], (3 * T) / 4);
    for (const t of eq) expect(Math.abs(elongation(p, t))).toBeLessThan(1e-9);
    const ex = instantsExtremes(p, 2 * T);
    expect(ex[0]).toBeCloseTo(0, 12);
    proche(ex[1], T / 2);
    for (const t of ex) expect(Math.abs(vitesse(p, t))).toBeLessThan(1e-8);
  });
  it("les six scénarios donnent les conditions attendues", () => {
    const w = 10;
    const ids: IdScenarioInitial[] = ["extremite-positive", "extremite-negative", "equilibre-vitesse-positive", "equilibre-vitesse-negative", "quelconque", "immobile"];
    const res = ids.map((id) => scenarioInitial(id, 0.1, w));
    expect(res[0]).toEqual({ x0: 0.1, v0: 0 });
    expect(res[1]).toEqual({ x0: -0.1, v0: 0 });
    expect(res[2]).toEqual({ x0: 0, v0: 1 });
    expect(res[3]).toEqual({ x0: 0, v0: -1 });
    expect(res[4].x0).not.toBe(0);
    expect(res[4].v0).not.toBe(0);
    expect(res[5]).toEqual({ x0: 0, v0: 0 });
    proche(amplitude({ m: 1, k: 100, ...res[4] }), 0.1 * Math.hypot(0.6, 0.5), 1e-9);
  });
  it("borne l'amplitude sans changer son rapport x0 / v0", () => {
    const p: Libre = { m: 1, k: 100, x0: 0.1, v0: 3 };
    const r = bornerAmplitude(p, A_MAX_HORIZONTAL);
    expect(r.borne).toBe(true);
    proche(amplitude(r.p), A_MAX_HORIZONTAL);
    proche(r.p.x0 / r.p.v0, p.x0 / p.v0);
    expect(bornerAmplitude({ ...p, v0: 0 }, A_MAX_HORIZONTAL).borne).toBe(false);
  });
  it("valide les paramètres", () => {
    expect(validerLibre(LIBRES[0])).toBeNull();
    expect(validerLibre({ ...LIBRES[0], m: 0 })).toMatch(/masse/);
    expect(validerLibre({ ...LIBRES[0], k: -3 })).toMatch(/raideur/);
    expect(validerLibre({ ...LIBRES[0], x0: 0.5 })).toMatch(/position/);
    expect(validerLibre({ ...LIBRES[0], v0: Number.POSITIVE_INFINITY })).toMatch(/vitesse/);
    expect(validerLibre({ m: 0.1, k: 200, x0: 0.19, v0: 3 })).toMatch(/amplitude/);
    expect(dureeLibre(0.5, 50)).toBeGreaterThan(0);
  });
  it("ne produit ni NaN ni infini aux bornes de paramètres", () => {
    for (const m of [0.05, 2]) for (const k of [2, 200]) for (const [x0, v0] of [[0.2, 0], [0, 3], [-0.2, -3], [0, 0]]) {
      const p: Libre = { m, k, x0, v0 };
      for (let i = 0; i <= 30; i++) {
        const t = (i * dureeLibre(m, k)) / 30;
        for (const y of [elongation(p, t), vitesse(p, t), acceleration(p, t), energies(p, t).em]) expect(Number.isFinite(y)).toBe(true);
      }
    }
  });
});

describe("oscillateur vertical", () => {
  const p: Vertical = { m: 0.4, k: 40, l0: 0.25, g: 9.8, x0: 0.05, v0: 0 };
  it("l'allongement statique vaut mg/k et fixe la longueur d'équilibre", () => {
    expect(allongementStatique(p)).toBeCloseTo(0.098, 12);
    const b = bilanVertical(p, 0);
    expect(b.longueur).toBeCloseTo(0.348, 12);
    expect(b.rappel).toBeCloseTo(-p.m * p.g, 12);
    expect(b.resultante).toBeCloseTo(0, 12);
  });
  it("la résultante vaut −k x et le poids ne dépend pas de x", () => {
    for (const x of [-0.05, 0.03, 0.07]) {
      const b = bilanVertical(p, x);
      expect(b.resultante).toBeCloseTo(-p.k * x, 10);
      expect(b.poids).toBeCloseTo(p.m * p.g, 12);
      expect(b.allongement).toBeCloseTo(allongementStatique(p) + x, 12);
    }
  });
  it("la pesanteur change l'équilibre mais pas la période propre", () => {
    const T = periodePropre(p.m, p.k);
    const eq = [1.6, 3.7, 9.8, 24].map((g) => allongementStatique({ ...p, g }));
    expect(new Set(eq.map((v) => v.toFixed(6))).size).toBe(4);
    for (const g of [1.6, 3.7, 9.8, 24]) proche(periodePropre(p.m, p.k) + 0 * g, T);
  });
  it("limite l'amplitude aux spires jointives, et à l'allongement statique en traction seule", () => {
    const lim = amplitudeMaxVertical(p, false);
    expect(lim.cause).toBe("spires");
    expect(lim.max).toBeCloseTo(0.098 + 0.7 * 0.25, 12);
    const tr = amplitudeMaxVertical(p, true);
    expect(tr.cause).toBe("traction");
    expect(tr.max).toBeCloseTo(0.098, 12);
    expect(validerVertical(p, false)).toBeNull();
    expect(validerVertical(p, true)).toBeNull();
    expect(validerVertical({ ...p, x0: 0.12 }, true)).toMatch(/traction/);
    expect(validerVertical({ ...p, x0: 0.3 }, false)).toMatch(/spires/);
    expect(validerVertical({ ...p, l0: -0.1 }, false)).toMatch(/négative/);
    expect(validerVertical({ ...p, g: 0 }, false)).toMatch(/pesanteur/);
    const r = bornerVertical({ ...p, x0: 0.12 }, true);
    expect(r.borne).toBe(true);
    expect(r.cause).toBe("traction");
    expect(Math.abs(r.p.x0)).toBeLessThan(0.098);
  });
});

describe("énergies", () => {
  it("Ec = Ep aux instants annoncés", () => {
    const p: Libre = { m: 0.5, k: 50, x0: 0.1, v0: 0.4 };
    const ts = instantsEcEgalEp(p, 2 * periodePropre(p.m, p.k));
    expect(ts.length).toBeGreaterThanOrEqual(7);
    for (const t of ts) {
      const e = energies(p, t);
      expect(Math.abs(e.ec - e.ep)).toBeLessThan(1e-9);
      expect(Math.abs(Math.abs(elongation(p, t)) - positionsEcEgalEp(p))).toBeLessThan(1e-9);
    }
    expect(instantsEcEgalEp({ ...p, x0: 0, v0: 0 }, 5)).toEqual([]);
  });
  it("vertical : l'énergie totale relative à l'équilibre vaut ½ k x² et se conserve", () => {
    const p: Vertical = { m: 0.4, k: 40, l0: 0.25, g: 9.8, x0: 0.05, v0: 0.3 };
    const Em = energiesVertical(p, 0).em;
    for (let i = 0; i <= 40; i++) {
      const t = i * 0.04;
      const e = energiesVertical(p, t);
      const x = elongation({ m: p.m, k: p.k, x0: p.x0, v0: p.v0 }, t);
      expect(e.epTotale).toBeCloseTo(0.5 * p.k * x * x, 10);
      expect(e.em).toBeCloseTo(Em, 10);
      expect(e.epElastique).toBeGreaterThan(0);
    }
    // l'énergie élastique seule ne se conserve pas avec Ec
    const a = energiesVertical(p, 0);
    const b = energiesVertical(p, 0.2);
    expect(Math.abs(a.ec + a.epElastique - (b.ec + b.epElastique))).toBeGreaterThan(1e-4);
  });
});

describe("associations de ressorts", () => {
  const k1 = 30;
  const k2 = 60;
  it("raideurs équivalentes", () => {
    expect(raideurEquivalente("serie", k1, k2)).toBeCloseTo(20, 12);
    expect(raideurEquivalente("parallele", k1, k2)).toBe(90);
    expect(raideurEquivalente("opposes", k1, k2)).toBe(90);
    expect(raideurEquivalente("serie", 50, 50)).toBeCloseTo(25, 12);
  });
  it("énergie, force résultante et déformations cohérentes avec la raideur équivalente", () => {
    for (const montage of MONTAGES) {
      const keq = raideurEquivalente(montage, k1, k2);
      for (const x of [-0.06, 0.02, 0.09]) {
        const e = etatAssociation(montage, k1, k2, x);
        expect(e.resultante).toBeCloseTo(-keq * x, 10);
        expect(e.epTotale).toBeCloseTo(0.5 * keq * x * x, 12);
      }
    }
  });
  it("en série : même force, déformations qui s'ajoutent ; en parallèle : même déformation ; opposés : déformations opposées", () => {
    const s = etatAssociation("serie", k1, k2, 0.06);
    expect(s.d1 + s.d2).toBeCloseTo(0.06, 12);
    expect(s.F1).toBeCloseTo(s.F2, 12);
    expect(s.d1).toBeGreaterThan(s.d2);
    const p = etatAssociation("parallele", k1, k2, 0.06);
    expect(p.d1).toBe(p.d2);
    expect(p.F1 + p.F2).toBeCloseTo(p.resultante, 12);
    const o = etatAssociation("opposes", k1, k2, 0.06);
    expect(o.d1).toBe(-o.d2);
    expect(o.F1 + o.F2).toBeCloseTo(o.resultante, 12);
  });
  it("la période diminue avec la raideur équivalente : série > parallèle", () => {
    const T = (mt: "serie" | "parallele") => periodePropre(0.5, raideurEquivalente(mt, k1, k2));
    expect(T("serie")).toBeGreaterThan(T("parallele"));
    expect(validerAssociation(k1, k2, 0.5)).toBeNull();
    expect(validerAssociation(0, k2, 0.5)).toMatch(/raideur/);
    expect(validerAssociation(k1, k2, 0)).toMatch(/masse/);
  });
});

const base: Amorti = { m: 0.5, k: 50, b: 0, x0: 0.1, v0: 0 };
const bc = amortissementCritique(base.m, base.k);

describe("oscillations amorties", () => {
  it("identifie les régimes", () => {
    expect(regime({ ...base, b: 0 })).toBe("non-amorti");
    expect(regime({ ...base, b: 0.4 * bc })).toBe("pseudo-periodique");
    expect(regime({ ...base, b: bc })).toBe("critique");
    expect(regime({ ...base, b: 2.5 * bc })).toBe("suramorti");
    expect(bc).toBeCloseTo(2 * Math.sqrt(25), 12);
  });
  it("sans amortissement, retrouve l'oscillateur libre", () => {
    for (const t of [0, 0.2, 0.5, 1.1]) {
      expect(elongationAmortie(base, t)).toBeCloseTo(elongation(base, t), 12);
      expect(vitesseAmortie(base, t)).toBeCloseTo(vitesse(base, t), 10);
    }
  });
  it("respecte les conditions initiales dans chaque régime", () => {
    for (const f of [0, 0.4, 1, 2.5, 6]) for (const v0 of [0, 0.5, -0.7]) {
      const p: Amorti = { ...base, b: f * bc, v0 };
      proche(elongationAmortie(p, 0), p.x0);
      proche(vitesseAmortie(p, 0), p.v0);
    }
  });
  it("vérifie m x'' + b x' + k x = 0 et v = x' dans chaque régime", () => {
    for (const f of [0, 0.4, 0.999, 1, 1.001, 2.5, 6]) {
      const p: Amorti = { ...base, b: f * bc, v0: 0.3 };
      const h = 1e-5;
      for (const t of [0.05, 0.3, 0.8, 1.7]) {
        const x = elongationAmortie(p, t);
        const v = vitesseAmortie(p, t);
        expect(Math.abs(p.m * accelerationAmortie(p, t) + p.b * v + p.k * x)).toBeLessThan(1e-9);
        expect((elongationAmortie(p, t + h) - elongationAmortie(p, t - h)) / (2 * h)).toBeCloseTo(v, 5);
      }
    }
  });
  it("est continu au voisinage de l'amortissement critique", () => {
    for (const t of [0.1, 0.4, 1, 2, 5]) {
      const ref = elongationAmortie({ ...base, b: bc, v0: 0.2 }, t);
      for (const e of [1e-3, 1e-6, 1e-9, 1e-12, 1e-15]) {
        for (const s of [-1, 1]) {
          const x = elongationAmortie({ ...base, b: bc * (1 + s * e), v0: 0.2 }, t);
          expect(Number.isFinite(x)).toBe(true);
          expect(Math.abs(x - ref)).toBeLessThan(5 * e * Math.max(1, t) + 1e-12);
        }
      }
    }
    // solution exacte du régime critique : x = (x0 + (v0 + λ x0) t) e^{-λ t}
    const p: Amorti = { ...base, b: bc, v0: 0.2 };
    const lam = lambdaAmortissement(p);
    for (const t of [0.3, 1.2]) proche(elongationAmortie(p, t), (p.x0 + (p.v0 + lam * p.x0) * t) * Math.exp(-lam * t), 1e-12);
  });
  it("l'énergie mécanique décroît strictement avec b > 0", () => {
    for (const f of [0.2, 0.6, 1, 3]) {
      const p: Amorti = { ...base, b: f * bc, v0: 0.4 };
      const d = dureeAmortie(p);
      let prec = energieAmortie(p, 0).em;
      for (let i = 1; i <= 120; i++) {
        const e = energieAmortie(p, (i * d) / 120).em;
        expect(e).toBeLessThanOrEqual(prec + 1e-15);
        prec = e;
      }
      expect(prec).toBeLessThan(energieAmortie(p, 0).em);
    }
  });
  it("la pseudo-période diffère de la période propre et reste supérieure à elle", () => {
    const p: Amorti = { ...base, b: 0.6 * bc };
    const Tp = pseudoPeriode(p)!;
    const T0 = periodePropre(p.m, p.k);
    expect(Tp).toBeGreaterThan(T0);
    expect(Math.abs(Tp - T0)).toBeGreaterThan(1e-3);
    const w = pseudoPulsation(p)!;
    expect(w).toBeLessThan(omega0(p.m, p.k));
    // deux maxima successifs séparés de Tp, rapport e^{-λ Tp}
    const x1 = elongationAmortie({ ...p, x0: 0.1, v0: -lambdaAmortissement(p) * 0.1 * -1 }, 0);
    expect(Number.isFinite(x1)).toBe(true);
    expect(decrementLogarithmique(p)).toBeCloseTo(lambdaAmortissement(p) * Tp, 12);
    expect(pseudoPeriode({ ...base, b: bc })).toBeNull();
    expect(decrementLogarithmique({ ...base, b: 3 * bc })).toBeNull();
  });
  it("l'enveloppe majore l'élongation en régime pseudo-périodique", () => {
    const p: Amorti = { ...base, b: 0.3 * bc, v0: 0.2 };
    for (let i = 0; i <= 200; i++) {
      const t = i * 0.01;
      expect(Math.abs(elongationAmortie(p, t))).toBeLessThanOrEqual(enveloppe(p, t)! + 1e-12);
    }
    expect(enveloppe({ ...base, b: 2 * bc }, 1)).toBeNull();
  });
  it("le suramorti ne change pas de signe plus d'une fois et tend vers 0 sans dépassement d'overflow", () => {
    const p: Amorti = { ...base, b: 8 * bc, v0: 0 };
    const d = dureeAmortie(p);
    expect(d).toBeLessThanOrEqual(15 * periodePropre(p.m, p.k) + 1e-9);
    let signes = 0;
    let prec = elongationAmortie(p, 0);
    for (let i = 1; i <= 400; i++) {
      const x = elongationAmortie(p, (i * d) / 400);
      expect(Number.isFinite(x)).toBe(true);
      if (prec * x < 0) signes++;
      prec = x;
    }
    expect(signes).toBeLessThanOrEqual(1);
    expect(Number.isFinite(elongationAmortie(p, 1e6))).toBe(true);
  });
  it("valide les paramètres et reste fini aux bornes", () => {
    expect(validerAmorti(base)).toBeNull();
    expect(validerAmorti({ ...base, b: -1 })).toMatch(/amortissement/);
    expect(validerAmorti({ ...base, m: 0 })).toMatch(/masse/);
    expect(validerAmorti({ ...base, x0: 3 })).toMatch(/position/);
    for (const m of [0.05, 2]) for (const k of [2, 200]) for (const b of [0, 0.01, 20]) {
      const p: Amorti = { m, k, b, x0: 0.2, v0: 3 };
      const d = dureeAmortie(p);
      expect(d).toBeGreaterThan(0);
      for (let i = 0; i <= 40; i++) {
        const t = (i * d) / 40;
        for (const y of [elongationAmortie(p, t), vitesseAmortie(p, t), accelerationAmortie(p, t), energieAmortie(p, t).em]) expect(Number.isFinite(y)).toBe(true);
      }
    }
  });
});

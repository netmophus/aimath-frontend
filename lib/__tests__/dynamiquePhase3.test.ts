import { describe, expect, it } from "vitest";

import {
  ANGLE_LIMITE_IDEAL,
  SPHERE_SOMMET,
  angleSeparation,
  bilanSphere,
  cosDetachement,
  ecartEnergieSphere,
  reactionInitialeSphere,
  simulerSphere,
  verifierSphere,
  type ParamsSphere,
} from "@/lib/dynamiqueSphereApp";
import {
  CIRCULAIRE_DEFAUT,
  HORIZONTAL_DEFAUT,
  INCLINE_COURS_ENERGIE,
  INCLINE_ENERGIE_DEFAUT,
  analyserEnergie,
  cascadeEnergie,
  ecartMaxEnergie,
  energieCinetique,
  etatEnergie,
  forceDecollage,
  modeleCirculaire,
  modeleHorizontal,
  modeleIncline,
  reactionHorizontale,
  travailForceConstante,
  travailPoidsPente,
  type ParamsHorizontal,
  type ParamsInclineE,
} from "@/lib/dynamiqueEnergie";

const fini = (x: unknown): boolean => {
  if (typeof x === "number") return Number.isFinite(x);
  if (Array.isArray(x)) return x.every(fini);
  if (x && typeof x === "object") return Object.values(x as Record<string, unknown>).every(fini);
  return true;
};
const rad = (d: number) => (d * Math.PI) / 180;

describe("sphère : contact, séparation, vol", () => {
  const p: ParamsSphere = { m: 1, R: 2, g: 10, theta0: 5, v0: 1 };
  const tr = simulerSphere(p);

  it("réaction normale initiale m g cos θ₀ − m v₀²/R", () => {
    expect(reactionInitialeSphere(p)).toBeCloseTo(10 * Math.cos(rad(5)) - 1 / 2, 9);
  });
  it("angle de séparation : formule du cours (signe + de v₀²) et moteur concordent", () => {
    const c = cosDetachement(p);
    expect(angleSeparation(p)).toBeCloseTo((Math.acos(c) * 180) / Math.PI, 9);
    // v₀ plus grande ⇒ séparation plus tôt
    expect(angleSeparation({ ...p, v0: 3 })!).toBeLessThan(angleSeparation({ ...p, v0: 0 })!);
  });
  it("limite classique : cos θ_d = 2/3, θ_d ≈ 48,19°", () => {
    expect(ANGLE_LIMITE_IDEAL).toBeCloseTo(48.1897, 3);
    const t = simulerSphere({ ...SPHERE_SOMMET, theta0: 0.01 });
    expect(t.thetaD).toBeCloseTo(48.19, 1);
  });
  it("l'angle calculé dépend des paramètres (pas toujours 48,19°)", () => {
    expect(angleSeparation({ ...p, v0: 3 })!).not.toBeCloseTo(48.19, 0);
  });
  it("conservation de l'énergie mécanique (contact et vol)", () => {
    expect(ecartEnergieSphere(p, tr)).toBeLessThan(1e-6);
    expect(ecartEnergieSphere({ ...p, v0: 4, theta0: 20 }, simulerSphere({ ...p, v0: 4, theta0: 20 }))).toBeLessThan(1e-6);
  });
  it("accélérations tangentielle g sin θ et normale v²/R pendant le contact", () => {
    const t = tr.tD / 2;
    const b = bilanSphere(p, tr, t);
    expect(b.enContact).toBe(true);
    expect(b.aT).toBeCloseTo(10 * Math.sin(rad(b.theta!)), 9);
    expect(b.aN).toBeCloseTo((b.v * b.v) / 2, 9);
    // N = m g cos θ − m v²/R ≥ 0
    expect(b.N).toBeCloseTo(Math.max(0, 10 * Math.cos(rad(b.theta!)) - (b.v * b.v) / 2), 6);
  });
  it("jamais de réaction normale négative ; N ≈ 0 à la séparation et après", () => {
    for (let i = 0; i <= 200; i++) expect(bilanSphere(p, tr, (tr.duree * i) / 200).N).toBeGreaterThanOrEqual(0);
    expect(bilanSphere(p, tr, tr.tD * 0.999999).N).toBeLessThan(1e-3);
    expect(bilanSphere(p, tr, tr.tD + 0.1).N).toBe(0);
  });
  it("continuité de la position et de la vitesse à la séparation", () => {
    const e = 1e-6;
    const a = bilanSphere(p, tr, tr.tD - e);
    const b = bilanSphere(p, tr, tr.tD + e);
    expect(Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y)).toBeLessThan(1e-4);
    expect(Math.hypot(a.vitesse.x - b.vitesse.x, a.vitesse.y - b.vitesse.y)).toBeLessThan(1e-4);
  });
  it("vol balistique après la séparation : x = x_d + v_x τ, y = y_d + v_y τ − ½ g τ²", () => {
    const tau = Math.min(0.2, tr.tVol / 2);
    const b = bilanSphere(p, tr, tr.tD + tau);
    expect(b.enContact).toBe(false);
    expect(b.pos.x).toBeCloseTo(tr.position.x + tr.vitesse.x * tau, 9);
    expect(b.pos.y).toBeCloseTo(tr.position.y + tr.vitesse.y * tau - 0.5 * 10 * tau * tau, 9);
    expect(b.acc).toEqual({ x: 0, y: -10 });
    expect(b.aN).toBe(0);
  });
  it("le vol s'arrête au sol (y ≥ −R)", () => {
    const b = bilanSphere(p, tr, tr.duree + 5);
    expect(b.pos.y).toBeGreaterThanOrEqual(-2 - 1e-6);
  });
  it("départ exactement immobile au sommet refusé ; conditions hors domaine refusées", () => {
    expect(verifierSphere({ ...p, theta0: 0, v0: 0 })).toContain("équilibre instable");
    expect(verifierSphere({ ...p, theta0: 95 })).toContain("angle initial");
    expect(verifierSphere({ ...p, v0: -1 })).toContain("vitesse initiale");
    expect(verifierSphere({ ...p, R: 0 })).not.toBeNull();
    expect(verifierSphere(p)).toBeNull();
    expect(verifierSphere(SPHERE_SOMMET)).toBeNull();
  });
  it("condition initiale inadmissible : N(θ₀) < 0 ⇒ vol libre immédiat, sans réaction négative", () => {
    const q: ParamsSphere = { m: 1, R: 2, g: 10, theta0: 10, v0: 8 };
    expect(reactionInitialeSphere(q)).toBeLessThan(0);
    const t = simulerSphere(q);
    expect(t.immediat).toBe(true);
    const b = bilanSphere(q, t, 0.05);
    expect(b.N).toBe(0);
    expect(b.enContact).toBe(false);
    expect(fini(b)).toBe(true);
  });
  it("la masse n'influence ni la vitesse ni l'angle ; N est proportionnelle à m", () => {
    const t2 = simulerSphere({ ...p, m: 5 });
    expect(t2.thetaD).toBeCloseTo(tr.thetaD, 9);
    expect(bilanSphere({ ...p, m: 5 }, t2, 0.1).N).toBeCloseTo(5 * bilanSphere(p, tr, 0.1).N, 6);
  });
  it("aucune valeur non finie", () => {
    for (let i = 0; i <= 100; i++) expect(fini(bilanSphere(p, tr, (tr.duree * i) / 100))).toBe(true);
  });
});

describe("énergie cinétique : exemple du cours (4 kg, 30°, 9,81 m)", () => {
  const m = modeleIncline(INCLINE_COURS_ENERGIE);
  const a = analyserEnergie(m);
  const e = etatEnergie(a, m.tFin);
  it("v = 9,81 m/s, E_c = 192,4722 J", () => {
    expect(m.fin).toBe("butee");
    expect(m.tFin).toBeCloseTo(2, 9);
    expect(e.v).toBeCloseTo(9.81, 6);
    expect(e.Ec).toBeCloseTo(192.4722, 3);
    expect(energieCinetique(4, 9.81)).toBeCloseTo(192.4722, 3);
  });
  it("W(P) = m g d sin α = 192,4722 J (intégré, indépendant de E_c) ; W(R_N) = 0", () => {
    expect(travailPoidsPente(4, 9.81, 9.81, 30)).toBeCloseTo(192.4722, 3);
    expect(e.W.P).toBeCloseTo(192.4722, 3);
    expect(e.W.N!).toBeCloseTo(0, 9);
    expect(e.W.f!).toBeCloseTo(0, 9);
  });
  it("théorème : ΔE_c = ΣW, écart numérique négligeable", () => {
    expect(e.dEc).toBeCloseTo(e.Wtot, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
    expect(ecartMaxEnergie(a)).toBeLessThan(1e-9);
  });
  it("cascade : les travaux s'enchaînent de E_c initiale à E_c finale", () => {
    const c = cascadeEnergie(e);
    expect(c[0].y1).toBe(0);
    expect(c[c.length - 2].y1).toBeCloseTo(c[c.length - 1].y1, 6);
  });
});

describe("énergie cinétique : plan incliné avec frottement", () => {
  const base: ParamsInclineE = { ...INCLINE_ENERGIE_DEFAUT, mus: 0.3, muk: 0.2, L: 8 };
  it("descente : W(f) = −f d, bilan vérifié", () => {
    const m = modeleIncline(base);
    const a = analyserEnergie(m);
    const e = etatEnergie(a, m.tFin);
    const f = 0.2 * 4 * 9.81 * Math.cos(rad(30));
    expect(e.W.f!).toBeCloseTo(-f * 8, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("changement de sens : le travail du frottement porte sur la distance PARCOURUE", () => {
    // lancé vers le haut : monte, s'arrête (tan α = 0,3 < μs=0,6 ⇒ reste), ici on prend μs faible pour qu'il redescende
    const p: ParamsInclineE = { ...INCLINE_ENERGIE_DEFAUT, alpha: 30, mus: 0.2, muk: 0.2, v0: -4, x0: 6, L: 12 };
    const m = modeleIncline(p);
    const a = analyserEnergie(m);
    const e = etatEnergie(a, m.tFin);
    const f = 0.2 * 4 * 9.81 * Math.cos(rad(30));
    expect(e.distance).toBeGreaterThan(Math.abs(e.abscisse - 6) + 0.5);
    expect(e.W.f!).toBeCloseTo(-f * e.distance, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("freinage jusqu'à l'arrêt : ΔE_c = −E_c initiale, W(f) = −E_c0 − W(P)", () => {
    const p: ParamsInclineE = { ...INCLINE_ENERGIE_DEFAUT, alpha: 10, mus: 0.8, muk: 0.6, v0: -3, x0: 7, L: 12 };
    const m = modeleIncline(p);
    const a = analyserEnergie(m);
    const e = etatEnergie(a, m.tFin);
    expect(e.v).toBeCloseTo(0, 6);
    expect(e.dEc).toBeCloseTo(-e.Ec0, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("force supplémentaire parallèle au plan", () => {
    const p: ParamsInclineE = { ...INCLINE_ENERGIE_DEFAUT, Fplan: 10, L: 5 };
    const m = modeleIncline(p);
    const e = etatEnergie(analyserEnergie(m), m.tFin);
    expect(e.W.F!).toBeCloseTo(50, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
});

describe("énergie cinétique : plan horizontal", () => {
  const base: ParamsHorizontal = { ...HORIZONTAL_DEFAUT };
  it("travail moteur sans frottement : W = F d cos β > 0, force oblique", () => {
    const p: ParamsHorizontal = { ...base, F: 10, beta: 30, d: 6 };
    const m = modeleHorizontal(p);
    expect(m.contactValide).toBe(true);
    expect(m.N).toBeCloseTo(2 * 10 - 10 * Math.sin(rad(30)), 9);
    const e = etatEnergie(analyserEnergie(m), m.tFin);
    expect(e.W.F!).toBeCloseTo(travailForceConstante(10, e.abscisse, 30), 6);
    expect(e.W.F!).toBeGreaterThan(0);
    expect(e.W.N!).toBeCloseTo(0, 9);
    expect(e.W.P!).toBeCloseTo(0, 9);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("travail résistant : force opposée, vitesse initiale, arrêt", () => {
    const q: ParamsHorizontal = { ...base, F: 0, mus: 0.5, muk: 0.4, v0: 4, d: 20 };
    const m = modeleHorizontal(q);
    const e = etatEnergie(analyserEnergie(m), m.tFin);
    expect(e.v).toBeCloseTo(0, 6);
    expect(e.W.f!).toBeLessThan(0);
    expect(e.W.f!).toBeCloseTo(-0.4 * 2 * 10 * e.distance, 6);
    expect(e.dEc).toBeCloseTo(-e.Ec0, 6);
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("changement de sens : force vers la gauche sur un solide lancé vers la droite", () => {
    // solide lancé vers la gauche, force appliquée vers la droite : il freine, s'arrête, repart vers la droite
    const m2 = modeleHorizontal({ ...base, F: 6, v0: -4, d: 20 });
    const e = etatEnergie(analyserEnergie(m2), m2.tFin);
    expect(e.distance).toBeGreaterThan(Math.abs(e.abscisse));
    expect(Math.abs(e.ecart)).toBeLessThan(1e-9);
  });
  it("force oblique vers le haut : R_N = m g − F sin β, décollage détecté", () => {
    const p: ParamsHorizontal = { ...base, F: 30, beta: 40 };
    expect(reactionHorizontale(p)).toBeCloseTo(20 - 30 * Math.sin(rad(40)), 9);
    expect(modeleHorizontal(p).contactValide).toBe(true);
    const q: ParamsHorizontal = { ...base, F: 40, beta: 40 };
    expect(reactionHorizontale(q)).toBeLessThan(0);
    expect(modeleHorizontal(q).contactValide).toBe(false);
    expect(modeleHorizontal(q).N).toBe(0); // jamais de réaction négative
    expect(forceDecollage(p)).toBeCloseTo(20 / Math.sin(rad(40)), 9);
  });
  it("limite R_N = 0 : contact marginal (valide, frottement nul)", () => {
    const F = forceDecollage({ ...base, beta: 30 })!;
    const m = modeleHorizontal({ ...base, F, beta: 30, mus: 0.5, muk: 0.4 });
    expect(m.contactValide).toBe(true);
    expect(m.N).toBeCloseTo(0, 6);
  });
  it("maintenu au repos par le frottement statique : travaux nuls", () => {
    const m = modeleHorizontal({ ...base, F: 5, mus: 0.5, muk: 0.4 });
    const e = etatEnergie(analyserEnergie(m), m.tFin);
    expect(e.v).toBe(0);
    expect(e.W.F!).toBeCloseTo(0, 9);
    expect(e.W.f!).toBeCloseTo(0, 9);
    expect(m.regime(1)).toBe("maintenu au repos");
  });
  it("butée : l'expérience s'arrête à la distance disponible", () => {
    const m = modeleHorizontal({ ...base, F: 20, d: 2 });
    expect(m.fin).toBe("butee");
    expect(etatEnergie(analyserEnergie(m), m.tFin).abscisse).toBeCloseTo(2, 6);
  });
});

describe("énergie cinétique : mouvement circulaire uniforme", () => {
  const m = modeleCirculaire(CIRCULAIRE_DEFAUT);
  const a = analyserEnergie(m);
  it("résultante non nulle mais F·v = 0 à chaque instant ; W = 0 ; ΔE_c = 0", () => {
    for (let i = 0; i <= 20; i++) {
      const e = etatEnergie(a, (m.tFin * i) / 20);
      const F = e.forces.Rres!;
      expect(Math.hypot(F.x, F.y)).toBeCloseTo(1 * 16 / 2, 9);
      expect(F.x * e.vitesse.x + F.y * e.vitesse.y).toBeCloseTo(0, 9);
      expect(e.puissance.Rres!).toBeCloseTo(0, 9);
      expect(e.v).toBeCloseTo(4, 12);
      expect(e.Wtot).toBeCloseTo(0, 9);
      expect(e.dEc).toBeCloseTo(0, 9);
    }
  });
  it("sur un demi-tour, la direction de la vitesse s'inverse mais sa norme reste constante", () => {
    const v0 = etatEnergie(a, 0).vitesse;
    const v1 = etatEnergie(a, m.tFin / 2).vitesse;
    expect(v1.x).toBeCloseTo(-v0.x, 6);
    expect(v1.y).toBeCloseTo(-v0.y, 6);
    expect(Math.hypot(v1.x, v1.y)).toBeCloseTo(Math.hypot(v0.x, v0.y), 12);
  });
  it("la distance parcourue est l'arc (et non la corde)", () => {
    const e = etatEnergie(a, m.tFin);
    expect(e.distance).toBeCloseTo(2 * Math.PI * 2, 2);
  });
});

describe("énergie : bilan exact à tout instant (pas seulement aux points de grille)", () => {
  it("écart ε < 10⁻⁹ J à des instants quelconques, avec frottement et changement de sens", () => {
    const m = modeleIncline({ ...INCLINE_ENERGIE_DEFAUT, alpha: 30, mus: 0.2, muk: 0.2, v0: -4, x0: 6, L: 12 });
    const a = analyserEnergie(m);
    for (const f of [0.0137, 0.2718, 0.5, 0.7311, 0.9999]) expect(Math.abs(etatEnergie(a, m.tFin * f).ecart)).toBeLessThan(1e-9);
    const m2 = modeleIncline(INCLINE_COURS_ENERGIE);
    const a2 = analyserEnergie(m2);
    for (const t of [0.123, 0.9137, 1.7654]) expect(Math.abs(etatEnergie(a2, t).ecart)).toBeLessThan(1e-9);
  });
});

describe("énergie : robustesse numérique", () => {
  it("aucun NaN ni Infinity sur des cas variés", () => {
    const cas = [
      modeleHorizontal({ ...HORIZONTAL_DEFAUT, F: 0, v0: 0 }),
      modeleHorizontal({ ...HORIZONTAL_DEFAUT, F: 50, beta: 80, mus: 1, muk: 1, d: 0.5 }),
      modeleIncline({ ...INCLINE_ENERGIE_DEFAUT, alpha: 80, mus: 1, muk: 1, v0: -8 }),
      modeleIncline({ ...INCLINE_ENERGIE_DEFAUT, alpha: 5, mus: 0.2, muk: 0.1 }),
      modeleCirculaire({ m: 100, R: 1000, v: 0.5, g: 10 }),
    ];
    for (const m of cas) {
      const a = analyserEnergie(m);
      for (let i = 0; i <= 50; i++) expect(fini(etatEnergie(a, (m.tFin * i) / 50))).toBe(true);
      expect(Math.abs(ecartMaxEnergie(a))).toBeLessThan(1e-7);
    }
  });
});

import { describe, expect, it } from "vitest";
import {
  EXEMPLES_ENREG, analyseFrenet, changeDeSens, dureeVitessePositive, equationTrajectoire, etatCercleAlpha, etatPoly, frequenceDepuisOmega, genererDefi,
  instantArretFreinage, mouvementEnreg, natureTrajectoire, omegaDepuisToursParMinute, positionFreinage, raisonProgression, rencontre, tableauSuccessifs, toursParMinute, vitesseFreinage,
} from "@/lib/cinematiqueTc";
import { accelerationTroisPoints, accelerationVitessesCentrees, distanceParcourueMRUV, deplacementMRUV, norme, positionMRUV, positionsChrono, vitesseCentree, vitesseMRUV } from "@/lib/cinematique";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe("Simulation 2 : polynômes", () => {
  const c = { Ax: 0, Bx: 3, Cx: 0, Ay: 1, By: 0, Cy: 0 };
  it("exemple de référence à t = 2 s", () => {
    const e = etatPoly(c, 2);
    expect(e.position).toEqual({ x: 6, y: 4 });
    expect(e.vitesse).toEqual({ x: 3, y: 4 });
    proche(e.v, 5);
    expect(e.acceleration).toEqual({ x: 0, y: 2 });
    proche(e.dvdt!, 1.6);
    expect(natureTrajectoire(c)).toBe("parabole");
    const q = equationTrajectoire(c)!;
    proche(q.alpha, 1 / 9); proche(q.beta, 0); proche(q.gamma, 0);
  });
  it("vitesse nulle : pas de dv/dt ; rectiligne avec changement de sens", () => {
    const s = { Ax: 1, Bx: -6, Cx: 0, Ay: 0, By: 0, Cy: 0 };
    expect(natureTrajectoire(s)).toBe("droite");
    expect(etatPoly(s, 3).dvdt).toBeNull();
    expect(etatPoly(s, 1).dvdt!).toBeLessThan(0);
    expect(natureTrajectoire({ Ax: 0, Bx: 0, Cx: 1, Ay: 0, By: 0, Cy: 2 })).toBe("point");
    expect(equationTrajectoire(s)).toBeNull();
  });
});

describe("Simulation 5 : rencontre", () => {
  it("exemple 7,5 s ; 47,5 m", () => {
    const r = rencontre({ xA0: 10, vA: 5, xB0: 70, vB: -3, retard: 0 }, 20);
    expect(r.type).toBe("rencontre");
    if (r.type === "rencontre") { proche(r.t, 7.5); proche(r.x, 47.5); }
  });
  it("cas limites", () => {
    expect(rencontre({ xA0: 0, vA: 2, xB0: 10, vB: 2, retard: 0 }, 10)).toEqual({ type: "aucune", raison: "vitesses-egales" });
    expect(rencontre({ xA0: 5, vA: 2, xB0: 5, vB: 2, retard: 0 }, 10).type).toBe("confondus");
    expect(rencontre({ xA0: 5, vA: 2, xB0: 5, vB: -1, retard: 0 }, 10)).toMatchObject({ type: "rencontre", t: 0, x: 5 });
    expect(rencontre({ xA0: 0, vA: 1, xB0: 100, vB: -1, retard: 0 }, 10)).toEqual({ type: "aucune", raison: "hors-intervalle" });
    expect(rencontre({ xA0: 0, vA: -1, xB0: 10, vB: -2, retard: 0 }, 5).type).toBe("aucune");
  });
  it("départ retardé : B attend en xB0", () => {
    // A : 0 + 5t ; B part à t = 4 de 60 avec −5 : rencontre dans la phase 2 : 5t = 60 − 5(t−4) → t = 8, x = 40
    const r = rencontre({ xA0: 0, vA: 5, xB0: 60, vB: -5, retard: 4 }, 20);
    expect(r).toMatchObject({ type: "rencontre" });
    if (r.type === "rencontre") { proche(r.t, 8); proche(r.x, 40); }
    // A atteint xB0 = 10 avant le départ de B (t = 2 < 5)
    const r2 = rencontre({ xA0: 0, vA: 5, xB0: 10, vB: 1, retard: 5 }, 20);
    if (r2.type === "rencontre") { proche(r2.t, 2); proche(r2.x, 10); } else throw new Error("attendue");
    expect(rencontre({ xA0: 0, vA: 1, xB0: 100, vB: 0, retard: 50 }, 20)).toMatchObject({ type: "aucune" });
  });
});

describe("Simulation 6 : MRUV", () => {
  const p = { x0: 4, v0: -8, a: 2 };
  it("exemple de contrôle", () => {
    proche(positionMRUV(p, 4), -12);
    proche(positionMRUV(p, 7), -3);
    proche(vitesseMRUV(p, 7), 6);
    proche(deplacementMRUV(p, 7), -7);
    proche(distanceParcourueMRUV(p, 7), 25);
    expect(instantArretFreinage(p)).toBe(4);
  });
  it("freinage : arrêt définitif", () => {
    proche(positionFreinage(p, 7), -12);
    proche(vitesseFreinage(p, 7), 0);
    expect(instantArretFreinage({ x0: 0, v0: 0, a: 2 })).toBeNull();
    expect(instantArretFreinage({ x0: 0, v0: 3, a: 2 })).toBeNull();
  });
  it("progression arithmétique et nombres impairs", () => {
    proche(raisonProgression({ x0: 0, v0: 0, a: 4 }, 0.5), 1);
    const t = tableauSuccessifs({ x0: 0, v0: 0, a: 2 }, 1, 5);
    expect(t.map((l) => l.xFin)).toEqual([1, 4, 9, 16, 25]);
    expect(t.map((l) => l.distance)).toEqual([1, 3, 5, 7, 9]);
    const f = tableauSuccessifs({ x0: 0, v0: 12, a: -4 }, 0.5, 6);
    expect(f.map((l) => l.deplacement)).toEqual([5.5, 4.5, 3.5, 2.5, 1.5, 0.5]);
    expect(changeDeSens({ x0: 0, v0: 12, a: -4 }, 0.5, 6)).toBe(false);
    expect(changeDeSens(p, 1, 6)).toBe(true);
    const s = tableauSuccessifs(p, 1, 6);
    expect(s[3].deplacement).toBeCloseTo(-1, 9); // Δx₄ = −8 + (7/2)·2 = −1 ; x passe de −8 à ... arrêt exactement à t = 4
    expect(s[3].distance).toBeCloseTo(1, 9);
  });
});

describe("Simulation 4 : Frenet", () => {
  it("analyse vectorielle de l'examen : v = (3 ; 4), a = (0 ; 2)", () => {
    const r = analyseFrenet({ x: 3, y: 4 }, { x: 0, y: 2 });
    if (r.cas !== "courbe") throw new Error("courbe attendue");
    proche(r.aT, 1.6); proche(r.aN, 1.2); proche(r.R, 125 / 6);
    proche(r.T.x, 0.6); proche(r.T.y, 0.8); proche(r.N.x, -0.8); proche(r.N.y, 0.6);
  });
  it("cas limites", () => {
    expect(analyseFrenet({ x: 0, y: 0 }, { x: 1, y: 1 }).cas).toBe("vitesse-nulle");
    const r = analyseFrenet({ x: 2, y: 0 }, { x: 3, y: 0 });
    expect(r.cas).toBe("rectiligne");
    expect(analyseFrenet({ x: 2, y: 0 }, { x: 0, y: 0 }).cas).toBe("rectiligne");
  });
  it("R = 25 m, v = 10 m/s, aT = 3 m/s² : aN = 4, a = 5", () => {
    const aN = (10 * 10) / 25;
    proche(aN, 4); proche(Math.hypot(3, aN), 5);
    proche(dureeVitessePositive(10, -2), 5);
    expect(dureeVitessePositive(10, 1)).toBe(Infinity);
  });
});

describe("Simulation 7 : cercle", () => {
  it("R = 0,5 m, ω = 4 rad/s", () => {
    const e = etatCercleAlpha({ R: 0.5, omega0: 4, alpha: 0, theta0: 0 }, 0);
    proche(norme(e.vitesse), 2); proche(norme(e.acceleration), 8); proche(e.aN, 8);
    proche(2 * Math.PI / 4, Math.PI / 2); proche(frequenceDepuisOmega(4), 2 / Math.PI);
  });
  it("ω négatif, α ≠ 0, conversions", () => {
    const e = etatCercleAlpha({ R: 2, omega0: -3, alpha: 1, theta0: 0 }, 2);
    proche(e.omega, -1);
    proche(e.theta, -3 * 2 + 0.5 * 4);
    proche(e.aT, 2);
    proche(toursParMinute(2 * Math.PI), 60);
    proche(omegaDepuisToursParMinute(30, -1), -Math.PI);
  });
});

describe("Simulation 8 : enregistrements", () => {
  it("rectiligne τ = 0,5 s : x = 2t + 2t²", () => {
    const { params, tau, n } = EXEMPLES_ENREG.rectiligne;
    const P = positionsChrono(mouvementEnreg(params), tau, n);
    expect(P.map((q) => q.x)).toEqual([0, 1.5, 4, 7.5, 12]);
    proche(vitesseCentree(P, 1, tau)!.x, 4); proche(vitesseCentree(P, 2, tau)!.x, 6); proche(vitesseCentree(P, 3, tau)!.x, 8);
    proche(accelerationTroisPoints(P, 2, tau)!.x, 4); proche(accelerationVitessesCentrees(P, 2, tau)!.x, 4);
  });
  it("circulaire R = 2 m, τ = 0,25 s", () => {
    const { params, tau, n } = EXEMPLES_ENREG.circulaire;
    const P = positionsChrono(mouvementEnreg(params), tau, n);
    proche(P[2].x, 2); proche(P[2].y, 0, 1e-12);
    const v0 = vitesseCentree(P, 2, tau)!;
    proche(v0.x, 0, 1e-9); proche(v0.y, 4 * Math.SQRT2);
    const a1 = accelerationVitessesCentrees(P, 2, tau)!;
    proche(a1.x, -16); proche(a1.y, 0, 1e-9);
    const a2 = accelerationTroisPoints(P, 2, tau)!;
    proche(a2.x, 32 * (Math.SQRT2 - 2)); proche(norme(a2), 18.745, 1e-3);
    proche(2 * Math.PI, 6.283185307, 1e-8); proche(2 * Math.PI ** 2, 19.7392088, 1e-6);
  });
  it("défis déterministes et cohérents", () => {
    expect(genererDefi(7)).toEqual(genererDefi(7));
    for (let g = 1; g < 40; g++) {
      const d = genererDefi(g);
      expect(d.n).toBeGreaterThanOrEqual(5);
      expect(Number.isFinite(mouvementEnreg(d.params).position(d.i * d.tau).x)).toBe(true);
      if (d.vraiType === "retarde") expect(d.params.v0 + d.params.a * (d.n - 1) * d.tau).toBeGreaterThan(0);
    }
  });
});

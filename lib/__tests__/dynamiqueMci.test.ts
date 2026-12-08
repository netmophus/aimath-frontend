import { describe, expect, it } from "vitest";
import { centreGeometrique, centreInertie, deg, detachementSphere, ecartEnergieMci, masseTotale, PRESETS_CENTRE, rad, simulerSphereMci, sommeBarycentrique, sphereAccNormale, sphereAccTangentielle, sphereReaction, sphereVitesse2, vitesseInitialeMax } from "@/lib/dynamiqueMci";
import { MONTE_DEFAUT, accelerationPlan, cableTendu, tensionCable, vMonte, yMonte, adherenceSuffisante, frottementMax, forceCentripete, vitesseMaxAdherence, accelerationCentripete, accelerationAtwood } from "@/lib/dynamique";
import { accelerationAtwoodApp, bilanPendule, bilanVirage, kmhVersMs, tensionAtwoodApp, msVersKmh, accelerationChariotGlissement, tensionChariotSansFrottement, chariotDemarre } from "@/lib/dynamiqueApplications";
import { accelerationDescente, accelerationMontee, composanteMotricePlanF, normalePlanF, poidsPlanF, resteImmobile, trajetPlanFrottement } from "@/lib/dynamiqueSolide";
import { bilanChoc } from "@/lib/dynamiqueSolide";

const pres = (a: number, b: number, d = 9) => expect(a).toBeCloseTo(b, d);

describe("monte-charge (réf.)", () => {
  const base = { ...MONTE_DEFAUT, m: 500, g: 10, v0: 0, hauteur: 100 };
  it("tension pour a = +2, 0, −2", () => {
    expect(tensionCable({ ...base, a: 2 })).toBe(6000);
    expect(tensionCable({ ...base, a: 0 })).toBe(5000);
    expect(tensionCable({ ...base, a: -2 })).toBe(4000);
  });
  it("départ du repos, a = 2, 3 s : v = 6 m/s, d = 9 m", () => {
    const p = { ...base, a: 2 };
    pres(vMonte(p, 3), 6);
    pres(yMonte(p, 3) - yMonte(p, 0), 9);
  });
  it("câble détendu si a ≤ −g", () => {
    expect(cableTendu({ ...base, a: -10 })).toBe(false);
    expect(cableTendu({ ...base, a: -9.99 })).toBe(true);
  });
});

describe("plan incliné (réf.)", () => {
  const p = { m: 5, alpha: 30, g: 10, mus: 0.3, muk: 0.2, v0: 0, L: 10, x0: 0 };
  it("projections et réaction", () => {
    pres(poidsPlanF(p), 50);
    pres(composanteMotricePlanF(p), 25);
    pres(normalePlanF(p), 25 * Math.sqrt(3));
    pres(normalePlanF(p), 43.30, 2);
  });
  it("accélérations", () => {
    pres(accelerationPlan({ m: 5, alpha: 30, g: 10, v0: 0, distance: 10 }), 5);
    pres(accelerationDescente({ ...p, muk: 0.2 }), 5 - Math.sqrt(3));
    pres(accelerationDescente({ ...p, muk: 0.2 }), 3.268, 3);
    pres(accelerationMontee({ ...p, muk: 0.2 }), 5 + Math.sqrt(3));
  });
  it("repos : μs = 0,6 → fs,max ≈ 25,98 N, reste immobile ; μs = 0,5 → glisse", () => {
    pres(0.6 * normalePlanF(p), 25.98, 2);
    expect(resteImmobile({ ...p, mus: 0.6 })).toBe(true);
    expect(resteImmobile({ ...p, mus: 0.5 })).toBe(false);
    const tr = trajetPlanFrottement({ ...p, mus: 0.6, muk: 0.4 });
    expect(tr.v(3)).toBe(0);
    expect(tr.x(3)).toBe(0);
  });
  it("lancé vers le haut : arrêt puis redescente (μs < tanα) ou arrêt définitif (μs ≥ tanα)", () => {
    const monte = trajetPlanFrottement({ ...p, mus: 0.3, muk: 0.2, v0: -6, x0: 9, L: 10 });
    const tArret = 6 / accelerationMontee({ ...p, muk: 0.2 });
    expect(monte.v(tArret - 0.01)).toBeLessThan(0);
    expect(monte.v(tArret + 0.5)).toBeGreaterThan(0);
    const bloque = trajetPlanFrottement({ ...p, mus: 0.7, muk: 0.4, v0: -6, x0: 9, L: 10 });
    expect(bloque.v(10)).toBe(0);
  });
});

describe("virage (réf.)", () => {
  const p = { m: 1200, v: kmhVersMs(72), R: 80, mu: 0.6, g: 10 };
  it("valeurs de référence", () => {
    pres(p.v, 20);
    const b = bilanVirage(p);
    pres(b.aN, 5);
    pres(b.Fnec, 6000);
    pres(b.Fmax, 7200);
    pres(b.vlimKmh, 78.87, 2);
    expect(b.etat).toBe("suffisante");
    pres(msVersKmh(b.vlim), 3.6 * Math.sqrt(0.6 * 10 * 80), 9);
  });
  it("adhérence insuffisante au-delà de la vitesse limite ; vitesse nulle", () => {
    expect(bilanVirage({ ...p, v: kmhVersMs(80) }).suit).toBe(false);
    expect(bilanVirage({ ...p, v: 0 }).aN).toBe(0);
  });
  it("v × 2 → aN × 4 ; R × 2 → aN ÷ 2", () => {
    pres(bilanVirage({ ...p, v: 2 * p.v }).aN, 4 * bilanVirage(p).aN);
    pres(bilanVirage({ ...p, R: 2 * p.R }).aN, bilanVirage(p).aN / 2);
  });
  it("modèle historique identique", () => {
    const h = { m: 1200, v: 20, R: 80, g: 10, mu: 0.6, adherence: true };
    pres(forceCentripete(h), 6000);
    pres(frottementMax(h), 7200);
    pres(accelerationCentripete(h), 5);
    expect(adherenceSuffisante(h)).toBe(true);
    pres(vitesseMaxAdherence(h) * 3.6, 78.87, 2);
  });
});

describe("Atwood (réf.)", () => {
  it("m1 = 3, m2 = 7 : a = 4, T = 42", () => {
    pres(accelerationAtwoodApp({ m1: 3, m2: 7, g: 10, course: 1 }), 4);
    pres(tensionAtwoodApp({ m1: 3, m2: 7, g: 10, course: 1 }), 42);
  });
  it("masses égales : a = 0, T = 50", () => {
    pres(accelerationAtwoodApp({ m1: 5, m2: 5, g: 10, course: 1 }), 0);
    pres(tensionAtwoodApp({ m1: 5, m2: 5, g: 10, course: 1 }), 50);
  });
  it("m1 = 7, m2 = 3 : a = −4, T = 42", () => {
    pres(accelerationAtwoodApp({ m1: 7, m2: 3, g: 10, course: 1 }), -4);
    pres(tensionAtwoodApp({ m1: 7, m2: 3, g: 10, course: 1 }), 42);
  });
  it("variante table : a = (m2 g − f)/(m1 + m2)", () => {
    const p = { m1: 3, m2: 2, mus: 0.5, muk: 0.4, g: 10, longueur: 5, hauteur: 5, v0: 0 };
    expect(chariotDemarre(p)).toBe(true);
    pres(accelerationChariotGlissement(p), (2 * 10 - 0.4 * 3 * 10) / 5);
    expect(accelerationAtwood({ m1: 3, m2: 2, g: 10, course: 1 })).toBeDefined();
    expect(tensionChariotSansFrottement({ ...p, muk: 0, mus: 0 })).toBeGreaterThan(0);
  });
});

describe("pendule conique (réf.)", () => {
  const b = bilanPendule({ m: 0.5, L: 2, alpha: 60, g: 10 });
  it("valeurs de référence", () => {
    pres(b.R, Math.sqrt(3));
    pres(b.T, 10);
    pres(b.aN, 10 * Math.sqrt(3));
    pres(b.v, Math.sqrt(30));
    pres(b.omega, Math.sqrt(10));
    pres(b.periode, 1.987, 3);
  });
  it("période indépendante de la masse", () => {
    pres(bilanPendule({ m: 4, L: 2, alpha: 60, g: 10 }).periode, b.periode);
  });
});

describe("quantité de mouvement (réf.)", () => {
  const p = { mode: "collision" as const, m1: 2, m2: 4, v1: 7, v2: -2, e: 0, E: 0, ecart: 6 };
  const b = bilanChoc(p);
  it("accrochage : p = 6, vf = 1, 57 J → 3 J", () => {
    pres(b.pAvant, 6);
    pres(b.v1apres, 1);
    pres(b.v2apres, 1);
    pres(b.EcAvant, 57);
    pres(b.EcApres, 3);
    pres(b.deltaEc, -54);
    pres(b.vG, 1);
    pres(b.tc, 6 / 9);
  });
  it("pas de rencontre si vA ≤ vB ; ΔEc ≤ 0 ; p total nul", () => {
    expect(bilanChoc({ ...p, v1: -2, v2: 3 }).existe).toBe(false);
    expect(bilanChoc({ ...p, v1: 5, v2: -2 }).deltaEc).toBeLessThanOrEqual(0);
    const z = bilanChoc({ ...p, m1: 2, m2: 4, v1: 4, v2: -2 });
    pres(z.pAvant, 0);
    pres(z.v1apres, 0);
  });
});

describe("centre d'inertie (réf.)", () => {
  const pts = [{ m: 2, x: 0, y: 0 }, { m: 3, x: 6, y: 0 }, { m: 5, x: 2, y: 4 }];
  it("A, B, C : m = 10, G(2,8 ; 2)", () => {
    const G = centreInertie(pts)!;
    pres(masseTotale(pts), 10);
    pres(G.x, 2.8);
    pres(G.y, 2);
  });
  it("relation barycentrique, invariance par homothétie des masses, coordonnées négatives", () => {
    for (const pr of PRESETS_CENTRE) {
      const s = sommeBarycentrique(pr.points)!;
      expect(Math.abs(s.x)).toBeLessThan(1e-9);
      expect(Math.abs(s.y)).toBeLessThan(1e-9);
      const G = centreInertie(pr.points)!;
      const G2 = centreInertie(pr.points.map((q) => ({ ...q, m: 2.5 * q.m })))!;
      pres(G.x, G2.x);
      pres(G.y, G2.y);
    }
    const G = centreInertie([{ m: 1, x: -4, y: -2 }, { m: 3, x: 2, y: 6 }])!;
    pres(G.x, 0.5);
    pres(G.y, 4);
  });
  it("deux masses égales : milieu ; symétrique : centre géométrique ; masse nulle refusée", () => {
    pres(centreInertie([{ m: 4, x: -3, y: 0 }, { m: 4, x: 3, y: 0 }])!.x, 0);
    const sym = PRESETS_CENTRE.find((x) => x.id === "symetrique")!.points;
    pres(centreInertie(sym)!.x, centreGeometrique(sym)!.x);
    expect(centreInertie([{ m: 0, x: 1, y: 1 }])).toBeNull();
  });
  it("G plus proche de la masse la plus grande", () => {
    const G = centreInertie([{ m: 2, x: 0, y: 0 }, { m: 4, x: 6, y: 0 }])!;
    pres(G.x, 4);
  });
});

describe("sphère (réf.)", () => {
  it("cas classique R = 3, v0 = 0 : cos = 2/3, 48,19°, √20, h = 1", () => {
    const d = detachementSphere({ m: 1, R: 3, g: 10, v0: 0 });
    pres(d.cosD, 2 / 3);
    pres(deg(d.thetaD), 48.19, 2);
    pres(d.vD, Math.sqrt(20));
    pres(d.hD, 1);
  });
  it("sujet d'examen : N0 = 4,8 ; N = 18cosθ − 13,2 ; cos = 11/15 ; vd = √33 ; h = 1,2", () => {
    const p = { m: 0.6, R: 4.5, g: 10, v0: 3 };
    const d = detachementSphere(p);
    pres(d.N0, 4.8);
    pres(sphereReaction(p, 0), 4.8);
    for (const a of [0, 10, 30, 42.83]) pres(sphereReaction(p, rad(a)), 18 * Math.cos(rad(a)) - 13.2);
    pres(d.cosD, 11 / 15);
    pres(deg(d.thetaD), 42.83, 2);
    pres(d.vD, Math.sqrt(33));
    pres(d.vD, 5.745, 3);
    pres(d.hD, 1.2);
    pres(Math.sqrt(sphereVitesse2(p, rad(30))), 4.59, 2);
    pres(sphereReaction(p, rad(30)), 2.39, 2);
    pres(sphereAccTangentielle(p, rad(30)), 5);
    pres(sphereAccNormale(p, 0), 2);
  });
  it("contact initial limite v0 = √(gR) : détachement immédiat ; au-delà : impossible", () => {
    const R = 4.5, g = 10;
    const lim = detachementSphere({ m: 1, R, g, v0: vitesseInitialeMax({ R, g }) });
    expect(lim.etat).toBe("immediat");
    expect(lim.thetaD).toBe(0);
    expect(detachementSphere({ m: 1, R, g, v0: 7 }).etat).toBe("impossible");
    expect(simulerSphereMci({ m: 1, R, g, v0: 7 }).echantillons).toHaveLength(0);
  });
  it("angle de détachement plus petit quand v0 augmente ; indépendant de la masse", () => {
    const a = detachementSphere({ m: 1, R: 4.5, g: 10, v0: 0 }).thetaD;
    const b = detachementSphere({ m: 1, R: 4.5, g: 10, v0: 3 }).thetaD;
    expect(b).toBeLessThan(a);
    pres(detachementSphere({ m: 5, R: 4.5, g: 10, v0: 3 }).thetaD, b);
  });
  it("intégration RK4 : détachement exact, énergie conservée, N décroissante", () => {
    const p = { m: 0.6, R: 4.5, g: 10, v0: 3 };
    const tr = simulerSphereMci(p);
    const d = detachementSphere(p);
    expect(tr.etat).toBe("detache");
    expect(Math.abs(tr.thetaD - d.thetaD)).toBeLessThan(1e-6);
    expect(Math.abs(tr.vD - d.vD)).toBeLessThan(1e-6);
    expect(ecartEnergieMci(p, tr)).toBeLessThan(1e-9);
    for (let i = 1; i < tr.echantillons.length; i++) expect(tr.echantillons[i].N).toBeLessThanOrEqual(tr.echantillons[i - 1].N + 1e-12);
    expect(Math.min(...tr.echantillons.map((e) => e.N))).toBeGreaterThanOrEqual(0);
  });
  it("départ au repos animé avec perturbation explicite : angle ≈ 48,19°", () => {
    const p = { m: 1, R: 3, g: 10, v0: 0 };
    const tr = simulerSphereMci(p);
    expect(tr.perturbation).toBeGreaterThan(0);
    expect(Math.abs(deg(tr.thetaD) - 48.19)).toBeLessThan(0.05);
  });
});

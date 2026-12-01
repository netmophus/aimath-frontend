import { describe, expect, it } from "vitest";

import {
  CHOC_DEFAUT,
  FORCE_MASSE_DEFAUT,
  FORMES,
  PLAN_FROTTEMENT_DEFAUT,
  SOLIDE_DEFAUT,
  accelerationDescente,
  accelerationForceMasse,
  accelerationMontee,
  angleLimiteAdherence,
  bilanChoc,
  centreInertieLie,
  dureeChoc,
  dureePlanFrottement,
  distancePoints,
  energieCinetiqueDirecte,
  etatChoc,
  etatSolide,
  masseSolide,
  momentInertieG,
  normeVitesse,
  perteEnergieChoc,
  quantiteMouvementDirecte,
  reactionTotale,
  resteImmobile,
  simulerRectiligne,
  trajetForceMasse,
  trajetPlanFrottement,
  type ParamsChoc,
  type ParamsForceMasse,
  type ParamsPlanFrottement,
  type ParamsSolide,
} from "@/lib/dynamiqueSolide";
import { rad } from "@/lib/dynamique";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe("mouvement rectiligne avec frottement : résolution par segments", () => {
  it("sans force ni frottement : mouvement rectiligne uniforme", () => {
    const tr = simulerRectiligne({ m: 1, N: 10, mus: 0, muk: 0, x0: 1, v0: 2, forces: [{ t: 0, F: 0 }], duree: 5 });
    proche(tr.x(3), 7);
    proche(tr.v(5), 2);
    expect(tr.a(2)).toBe(0);
    expect(tr.fin).toBe("duree");
  });
  it("force constante sans frottement : a = F/m, v = at, x = ½at²", () => {
    const tr = simulerRectiligne({ m: 2, N: 20, mus: 0, muk: 0, x0: 0, v0: 0, forces: [{ t: 0, F: 6 }], duree: 4 });
    proche(tr.a(1), 3);
    proche(tr.v(2), 6);
    proche(tr.x(2), 6);
  });
  it("frottement statique : la force ne met pas le solide en mouvement tant que F ≤ μs·N, et f = −F équilibre F", () => {
    const tr = simulerRectiligne({ m: 2, N: 20, mus: 0.5, muk: 0.3, x0: 0, v0: 0, forces: [{ t: 0, F: 10 }], duree: 3 });
    expect(tr.regime(1)).toBe("bloque");
    proche(tr.v(3), 0);
    proche(tr.x(3), 0);
    proche(tr.frottement(1), -10);
  });
  it("au-delà du seuil μs·N, le glissement est cinétique : a = (F − μk N)/m (et non (F − μs N)/m)", () => {
    const tr = simulerRectiligne({ m: 2, N: 20, mus: 0.5, muk: 0.3, x0: 0, v0: 0, forces: [{ t: 0, F: 11 }], duree: 2 });
    expect(tr.regime(0.5)).toBe("glissement");
    proche(tr.a(0.5), (11 - 6) / 2);
    proche(tr.frottement(0.5), -6);
  });
  it("force supprimée avec frottement : décélération −μk g puis arrêt exact et repos", () => {
    const tr = simulerRectiligne({ m: 2, N: 20, mus: 0.4, muk: 0.2, x0: 0, v0: 0, forces: [{ t: 0, F: 12 }, { t: 2, F: 0 }], duree: 10 });
    // 0–2 s : a = (12 − 4)/2 = 4 ; v(2) = 8 ; ensuite a = −2 → arrêt à t = 2 + 4 = 6 s
    proche(tr.v(2), 8);
    proche(tr.a(3), -2);
    proche(tr.v(6), 0);
    proche(tr.v(9), 0);
    proche(tr.x(9), tr.x(6));
    proche(tr.x(6), 0.5 * 4 * 4 + 8 * 4 - 0.5 * 2 * 16); // x(2) = 8 ; puis 8·4 − 16 = 16 → 24
    expect(tr.regime(8)).toBe("repos");
    proche(tr.v(7), 0);
  });
  it("jamais de vitesse de signe opposé à celle d'avant l'arrêt si la force motrice est nulle (le frottement ne fait pas repartir)", () => {
    const tr = simulerRectiligne({ m: 1, N: 10, mus: 0.5, muk: 0.4, x0: 0, v0: 5, forces: [{ t: 0, F: 0 }], duree: 10 });
    for (let t = 0; t <= 10; t += 0.1) expect(tr.v(t)).toBeGreaterThanOrEqual(-1e-12);
  });
  it("butée : le mouvement s'arrête à l'extrémité", () => {
    const tr = simulerRectiligne({ m: 1, N: 0, mus: 0, muk: 0, x0: 0, v0: 4, forces: [{ t: 0, F: 0 }], max: 6, duree: 10 });
    expect(tr.fin).toBe("butee-max");
    proche(tr.tFin, 1.5);
    proche(tr.x(5), 6);
  });
});

describe("force et masse : deuxième loi de Newton", () => {
  const base: ParamsForceMasse = { ...FORCE_MASSE_DEFAUT, m: 2, F: 6, tF: 4, mus: 0, muk: 0, v0: 0 };
  it("a = F/m ; doubler la masse divise l'accélération par 2 ; doubler la force la multiplie par 2", () => {
    proche(accelerationForceMasse(base), 3);
    proche(accelerationForceMasse({ ...base, m: 4 }), 1.5);
    proche(accelerationForceMasse({ ...base, F: 12 }), 6);
  });
  it("la trajectoire concorde avec a = F/m pendant l'application, puis vitesse constante (surface lisse)", () => {
    const tr = trajetForceMasse(base);
    proche(tr.a(2), 3);
    proche(tr.v(4), 12);
    proche(tr.v(6), 12); // F supprimée : mouvement uniforme
    proche(tr.a(6), 0);
    proche(tr.x(4), 24);
  });
  it("m·a vaut toujours la force résultante, pour plusieurs couples (m, F)", () => {
    for (const [m, F] of [[1, 5], [2.5, 7], [10, 40], [0.5, 1]]) {
      const tr = trajetForceMasse({ ...base, m, F });
      proche(m * tr.a(1), F, 1e-9);
    }
  });
  it("avec frottement : bloqué si F ≤ μ m g, sinon a = (F − μ m g)/m", () => {
    const p = { ...base, mus: 0.4, muk: 0.4 }; // seuil μ m g = 8 N
    proche(accelerationForceMasse({ ...p, F: 6 }), 0);
    proche(trajetForceMasse({ ...p, F: 6 }).x(5), 0);
    proche(accelerationForceMasse({ ...p, F: 12 }), 2);
    proche(trajetForceMasse({ ...p, F: 12 }).a(1), 2);
  });
  it("après suppression de la force avec frottement, le solide s'arrête (jamais de recul)", () => {
    const tr = trajetForceMasse({ ...base, mus: 0.2, muk: 0.2, F: 10, tF: 2 });
    for (let t = 0; t <= 8; t += 0.1) expect(tr.v(t)).toBeGreaterThanOrEqual(-1e-12);
    proche(tr.v(8), 0);
  });
});

describe("plan incliné avec et sans frottement", () => {
  const p0: ParamsPlanFrottement = { ...PLAN_FROTTEMENT_DEFAUT, m: 2, alpha: 30, g: 10, mus: 0, muk: 0, v0: 0, x0: 0, L: 100 };
  it("sans frottement : a = g sin α, indépendante de la masse (retrouve le modèle du cours)", () => {
    const a1 = trajetPlanFrottement(p0).a(1);
    const a2 = trajetPlanFrottement({ ...p0, m: 8 }).a(1);
    proche(a1, 10 * Math.sin(rad(30)));
    proche(a2, a1);
    proche(trajetPlanFrottement(p0).x(2), 0.5 * 5 * 4);
  });
  it("adhérence : le solide lâché reste immobile si tan α ≤ μs, et se met à glisser sinon", () => {
    const p = { ...p0, alpha: 20, mus: 0.5, muk: 0.3 }; // tan 20° = 0,364 < 0,5
    expect(resteImmobile(p)).toBe(true);
    const tr = trajetPlanFrottement(p);
    proche(tr.v(5), 0);
    expect(tr.regime(1)).toBe("bloque");
    const q = { ...p0, alpha: 30, mus: 0.5, muk: 0.3 }; // tan 30° = 0,577 > 0,5
    expect(resteImmobile(q)).toBe(false);
    proche(trajetPlanFrottement(q).a(1), accelerationDescente(q));
  });
  it("seuil exact : à α = arctan(μs) le solide est encore à l'équilibre, un peu au-dessus il glisse", () => {
    const mus = 0.6;
    const lim = angleLimiteAdherence(mus);
    expect(resteImmobile({ ...p0, mus, muk: 0.4, alpha: lim - 0.01 })).toBe(true);
    expect(resteImmobile({ ...p0, mus, muk: 0.4, alpha: lim + 0.01 })).toBe(false);
    proche(lim, (Math.atan(0.6) * 180) / Math.PI, 1e-9);
  });
  it("la mise en glissement utilise μk (accélération g(sin α − μk cos α)), pas μs", () => {
    const p = { ...p0, alpha: 40, mus: 0.9, muk: 0.2 }; // tan 40° = 0,839 < 0,9 : bloqué
    expect(resteImmobile(p)).toBe(true);
    const q = { ...p, alpha: 45 }; // tan 45° = 1 > 0,9 : glisse avec μk
    proche(trajetPlanFrottement(q).a(1), 10 * (Math.sin(rad(45)) - 0.2 * Math.cos(rad(45))));
  });
  it("lancement vers le haut : décélération g(sin α + μk cos α), arrêt, puis redescente si tan α > μs", () => {
    const p = { ...p0, alpha: 30, mus: 0.4, muk: 0.3, v0: -6, x0: 90 };
    const tr = trajetPlanFrottement(p);
    proche(tr.a(0.1), -accelerationMontee(p) * -1); // accélération algébrique vers le bas (x vers le bas) : +g(sin + μk cos)
    const tArret = 6 / accelerationMontee(p);
    proche(tr.v(tArret), 0, 1e-6);
    expect(tr.v(tArret - 0.01)).toBeLessThan(0);
    expect(tr.v(tArret + 0.5)).toBeGreaterThan(0); // tan 30° = 0,577 > μs = 0,4 : redescend
    proche(tr.a(tArret + 0.5), accelerationDescente(p));
  });
  it("lancement vers le haut puis arrêt définitif si tan α ≤ μs (changement de sens impossible)", () => {
    const p = { ...p0, alpha: 20, mus: 0.5, muk: 0.3, v0: -4, x0: 50 };
    const tr = trajetPlanFrottement(p);
    const tArret = 4 / accelerationMontee(p);
    proche(tr.v(tArret + 1), 0);
    proche(tr.x(tArret + 1), tr.x(tArret + 5));
    for (let t = 0; t < 10; t += 0.05) expect(tr.v(t)).toBeLessThanOrEqual(1e-12);
  });
  it("descente avec vitesse initiale et tan α < μk : décélération jusqu'à l'arrêt, sans repartir", () => {
    const p = { ...p0, alpha: 10, mus: 0.5, muk: 0.4, v0: 3, x0: 0 };
    const tr = trajetPlanFrottement(p);
    expect(tr.a(0.1)).toBeLessThan(0);
    const tArret = 3 / -tr.a(0.1);
    proche(tr.v(tArret), 0, 1e-6);
    proche(tr.v(tArret + 3), 0);
  });
  it("le bas du plan est atteint : arrêt de la simulation à x = L", () => {
    const p = { ...p0, L: 4, x0: 0 };
    const tr = trajetPlanFrottement(p);
    expect(tr.fin).toBe("butee-max");
    proche(tr.x(tr.tFin), 4);
    proche(tr.tFin, Math.sqrt((2 * 4) / 5), 1e-9);
    expect(dureePlanFrottement(p)).toBeCloseTo(tr.tFin, 9);
  });
  it("le sommet est atteint si le lancement est assez vif : butée haute", () => {
    const p = { ...p0, L: 6, x0: 2, v0: -10, alpha: 30, mus: 0.2, muk: 0.1 };
    expect(trajetPlanFrottement(p).fin).toBe("butee-min");
  });
  it("la réaction totale est inclinée de φ avec tan φ = f/N ; à l'équilibre limite tan φ = μs", () => {
    const p = { ...p0, alpha: 30, mus: Math.tan(rad(30)) + 0.01, muk: 0.3 };
    const N = p.m * p.g * Math.cos(rad(30));
    const f = p.m * p.g * Math.sin(rad(30));
    const { R, phi } = reactionTotale(N, f);
    proche(R, p.m * p.g, 1e-9); // à l'équilibre, la réaction totale équilibre le poids : R = P
    proche(phi, 30, 1e-9);
  });
});

describe("conservation de la quantité de mouvement : collisions et séparations", () => {
  const base: ParamsChoc = { ...CHOC_DEFAUT, mode: "collision", m1: 2, m2: 4, v1: 3, v2: 0, e: 1, ecart: 2 };
  it("choc élastique : p et Ec conservées ; formules des vitesses après choc", () => {
    const b = bilanChoc(base);
    proche(b.pApres, b.pAvant);
    proche(b.EcApres, b.EcAvant);
    proche(b.v1apres, ((2 - 4) / 6) * 3);
    proche(b.v2apres, ((2 * 2) / 6) * 3);
    expect(b.nature).toBe("elastique");
  });
  it("choc parfaitement inélastique : les deux mobiles repartent à la vitesse du centre d'inertie ; p conservée, Ec perdue", () => {
    const b = bilanChoc({ ...base, e: 0 });
    proche(b.v1apres, b.v2apres);
    proche(b.v1apres, (2 * 3) / 6);
    proche(b.pApres, b.pAvant);
    expect(b.EcApres).toBeLessThan(b.EcAvant);
    proche(b.EcAvant - b.EcApres, 0.5 * ((2 * 4) / 6) * 9, 1e-9);
    expect(b.nature).toBe("parfaitement-inelastique");
  });
  it("choc partiellement élastique : la vitesse relative d'éloignement vaut e fois celle d'approche", () => {
    for (const e of [0.25, 0.5, 0.8]) {
      const b = bilanChoc({ ...base, e });
      proche(b.v2apres - b.v1apres, e * (b.v1avant - b.v2avant));
      proche(b.pApres, b.pAvant);
      proche(b.EcAvant - b.EcApres, perteEnergieChoc({ ...base, e }), 1e-9);
      expect(b.nature).toBe("inelastique");
    }
  });
  it("conservation de p pour des paramètres aléatoires (vitesses de signes quelconques)", () => {
    for (let i = 0; i < 200; i++) {
      const p: ParamsChoc = { ...base, m1: 0.2 + ((i * 37) % 90) / 10, m2: 0.2 + ((i * 53) % 90) / 10, v1: ((i * 7) % 21) - 4, v2: -((i * 11) % 9), e: ((i * 13) % 11) / 10 };
      const b = bilanChoc(p);
      if (!b.existe) continue;
      proche(b.pApres, b.pAvant, 1e-9);
      expect(b.EcApres).toBeLessThanOrEqual(b.EcAvant + 1e-9);
      proche(b.v2apres - b.v1apres, p.e * (p.v1 - p.v2), 1e-9);
    }
  });
  it("le centre d'inertie du système a une vitesse constante avant, pendant et après le choc", () => {
    const p = { ...base, e: 0.5, v2: -1 };
    const b = bilanChoc(p);
    const dur = dureeChoc(p);
    for (let t = 0; t <= dur; t += dur / 40) {
      const s = etatChoc(p, t);
      const M = p.m1 + p.m2;
      proche((p.m1 * s.c1 + p.m2 * s.c2) / M - (p.m1 * etatChoc(p, 0).c1 + p.m2 * etatChoc(p, 0).c2) / M, b.vG * t, 1e-9);
      proche(s.p, b.pAvant, 1e-9);
    }
  });
  it("le contact a lieu exactement à t = écart / (v1 − v2) : les faces se touchent", () => {
    const b = bilanChoc(base);
    proche(b.tc, 2 / 3);
    const s = etatChoc(base, b.tc);
    proche(s.c2 - s.c1, 0.8, 1e-9); // largeur d'un mobile : centres distants de w
  });
  it("sans approche (v1 ≤ v2) il n'y a pas de choc : aucune modification des vitesses", () => {
    const b = bilanChoc({ ...base, v1: 1, v2: 2 });
    expect(b.existe).toBe(false);
    expect(b.nature).toBe("aucun-choc");
    proche(b.v1apres, 1);
    proche(b.deltaEc, 0);
  });
  it("les mobiles ne se traversent pas : c2 − c1 ≥ largeur à tout instant (choc élastique et mou)", () => {
    for (const e of [0, 0.5, 1]) for (const v2 of [0, -2, 1]) {
      const p = { ...base, e, v2 };
      const b = bilanChoc(p);
      if (!b.existe) continue;
      const dur = dureeChoc(p);
      for (let t = 0; t <= dur; t += dur / 80) expect(etatChoc(p, t).c2 - etatChoc(p, t).c1).toBeGreaterThanOrEqual(0.8 - 1e-9);
    }
  });
  it("séparation par ressort : p totale inchangée, énergie du ressort libérée, mobile léger plus rapide (rapport inverse des masses)", () => {
    const p: ParamsChoc = { ...base, mode: "separation", m1: 2, m2: 4, v1: 0, v2: 0, E: 18 };
    const b = bilanChoc(p);
    proche(b.pAvant, 0);
    proche(b.pApres, 0, 1e-9);
    proche(b.EcApres, 18, 1e-9);
    proche(b.v1apres / b.v2apres, -4 / 2, 1e-9);
    // vitesses du cours : v_A = +3 m/s pour A (2 kg) à droite si on inverse les rôles ; ici le mobile 1 (2 kg) part à gauche à 2√(...)
    proche(Math.abs(b.v1apres), Math.sqrt((2 * 18 * 4) / (2 * 6)), 1e-9);
  });
  it("séparation avec vitesse initiale commune V : p = M V conservée et vG = V", () => {
    const p: ParamsChoc = { ...base, mode: "separation", v1: 2, v2: 2, E: 6 };
    const b = bilanChoc(p);
    proche(b.pApres, 6 * 2, 1e-9);
    proche(b.vG, 2);
    proche(((p.m1 * b.v1apres + p.m2 * b.v2apres) / 6), 2, 1e-9);
  });
  it("cas de la figure du cours : mobiles de 2 kg et 4 kg qui se repoussent, |vA| = 2 |vB|, pA = −pB", () => {
    // A (2 kg) à droite, B (4 kg) à gauche : on place B en 1 et A en 2
    const p: ParamsChoc = { ...base, mode: "separation", m1: 4, m2: 2, v1: 0, v2: 0, E: 13.5 };
    const b = bilanChoc(p);
    proche(b.v2apres, 3, 1e-9);
    proche(b.v1apres, -1.5, 1e-9);
    proche(b.v2apres / -b.v1apres, 2, 1e-9);
    proche(p.m2 * b.v2apres + p.m1 * b.v1apres, 0, 1e-9);
  });
});

describe("solide indéformable : translation et rotation", () => {
  const base: ParamsSolide = { ...SOLIDE_DEFAUT, forme: "triangle", vGx: 3, vGy: 0, aGx: 0, aGy: 0, omega: 2, theta0: 0 };
  it("G est le centre d'inertie des points (origine du repère lié) et la masse totale vaut 3 kg (triangle)", () => {
    for (const f of ["triangle", "barre"] as const) {
      const c = centreInertieLie(f);
      proche(c.x, 0);
      proche(c.y, 0);
    }
    proche(masseSolide("triangle"), 3);
    proche(masseSolide("barre"), 4);
    proche(momentInertieG("triangle"), 1 * (1 + 1 / 9) * 2 + 4 / 9);
  });
  it("le solide est indéformable : les distances entre points sont constantes à tout instant", () => {
    const d0 = [0, 1, 2].map((k) => distancePoints(etatSolide(base, 0), k, (k + 1) % 3));
    for (let t = 0; t <= 4; t += 0.25) {
      const e = etatSolide({ ...base, aGx: 0.5, aGy: -1 }, t);
      [0, 1, 2].forEach((k, i) => proche(distancePoints(e, k, (k + 1) % 3), d0[i], 1e-9));
    }
  });
  it("vitesse de chaque point v_i = v_G + ω ∧ GA_i (composantes vx = vGx − ω y, vy = vGy + ω x)", () => {
    const e = etatSolide(base, 0);
    const [A1, A2, A3] = e.points;
    proche(A1.vx, 3 - 2 * (-1 / 3));
    proche(A1.vy, 0 + 2 * -1);
    proche(A2.vx, 3 - 2 * (-1 / 3));
    proche(A2.vy, 2);
    proche(A3.vx, 3 - 2 * (2 / 3));
    proche(A3.vy, 0);
  });
  it("compatibilité avec un solide rigide : (v_i − v_j)·(A_i − A_j) = 0 à tout instant", () => {
    for (let t = 0; t <= 4; t += 0.4) {
      const e = etatSolide({ ...base, aGx: 1, aGy: 0.5, theta0: 25 }, t);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        const dv = { x: e.points[i].vx - e.points[j].vx, y: e.points[i].vy - e.points[j].vy };
        const dr = { x: e.points[i].x - e.points[j].x, y: e.points[i].y - e.points[j].y };
        proche(dv.x * dr.x + dv.y * dr.y, 0, 1e-9);
      }
    }
  });
  it("la rotation se compense dans la quantité de mouvement : Σ m_i v_i = M v_G (triangle et barre)", () => {
    for (const forme of ["triangle", "barre"] as const) for (const omega of [-3, 0, 2, 7]) {
      const e = etatSolide({ ...base, forme, omega, aGx: 0.3 }, 1.7);
      const M = masseSolide(forme);
      const q = quantiteMouvementDirecte(e);
      proche(q.x, M * e.vG.x, 1e-9);
      proche(q.y, M * e.vG.y, 1e-9);
      proche(e.p.x, M * e.vG.x, 1e-12);
    }
  });
  it("théorème de König : Σ ½ m_i v_i² = ½ M vG² + ½ J ω²", () => {
    for (const forme of ["triangle", "barre"] as const) for (const omega of [-3, 0, 2]) {
      const e = etatSolide({ ...base, forme, omega, vGy: 1, aGx: 0.2 }, 0.9);
      proche(energieCinetiqueDirecte(e), e.Ec, 1e-9);
      proche(e.Ec, e.EcTrans + e.EcRot, 1e-12);
    }
  });
  it("translation pure (ω = 0) : tous les points ont la même vitesse et la même trajectoire translatée", () => {
    const e = etatSolide({ ...base, omega: 0 }, 1.3);
    for (const q of e.points) {
      proche(q.vx, e.vG.x);
      proche(q.vy, e.vG.y);
    }
    const e0 = etatSolide({ ...base, omega: 0 }, 0);
    e.points.forEach((q, i) => proche(q.x - e0.points[i].x, e.G.x - e0.G.x, 1e-12));
  });
  it("rotation pure autour de G (v_G = 0) : G immobile et |v_i| = |ω| r_i", () => {
    const e = etatSolide({ ...base, vGx: 0, vGy: 0, omega: 3 }, 0.8);
    proche(e.G.x, 0);
    proche(e.G.y, 0);
    for (const q of e.points) proche(normeVitesse(q), 3 * Math.hypot(q.rx, q.ry), 1e-9);
    proche(e.p.x, 0);
    proche(e.EcTrans, 0);
  });
  it("accélérations : a_i = a_G − ω² GA_i (rotation uniforme) ; somme pondérée = M a_G (théorème du centre d'inertie)", () => {
    const e = etatSolide({ ...base, aGx: 1, aGy: -0.5, omega: 3 }, 0.6);
    for (const q of e.points) {
      proche(q.ax, 1 - 9 * q.rx, 1e-9);
      proche(q.ay, -0.5 - 9 * q.ry, 1e-9);
    }
    proche(e.points.reduce((a, q) => a + q.m * q.ax, 0), 3 * 1, 1e-9);
    proche(e.points.reduce((a, q) => a + q.m * q.ay, 0), 3 * -0.5, 1e-9);
  });
  it("G suit une trajectoire rectiligne uniforme sans force, parabolique avec ΣF constante", () => {
    proche(etatSolide(base, 2).G.x, 6);
    proche(etatSolide({ ...base, aGy: -2 }, 2).G.y, -4);
    proche(etatSolide({ ...base, aGy: -2 }, 2).vG.y, -4);
  });
  it("l'angle de rotation vaut θ0 + ω t, et la position tourne de 2π en une période", () => {
    const e0 = etatSolide({ ...base, vGx: 0, omega: 2 }, 0);
    const eT = etatSolide({ ...base, vGx: 0, omega: 2 }, Math.PI);
    e0.points.forEach((q, i) => {
      proche(eT.points[i].x, q.x, 1e-9);
      proche(eT.points[i].y, q.y, 1e-9);
    });
    expect(FORMES.triangle.points).toHaveLength(3);
  });
});

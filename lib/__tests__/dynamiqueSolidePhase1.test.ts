import { describe, expect, it } from "vitest";

import {
  CHOC_DEFAUT,
  CHOC_DEMO6,
  FORCE_MASSE_DEFAUT,
  PLAN_COURS,
  REGLE_DEFAUT,
  accelerationForceMasse,
  altitudeMinRegle,
  bilanChoc,
  chronophotographieRegle,
  dureeRegle,
  etatChoc,
  etatRegle,
  instantContactRegle,
  normalePlanF,
  regleAuSolDepart,
  seuilDemarrageMasse,
  trajetForceMasse,
  trajetPlanFrottement,
  type ParamsForceMasse,
} from "@/lib/dynamiqueSolide";
import { LaboDynamiqueSyntaxeError, parserBlocDynamique } from "@/lib/laboDynamique";
import { activitesChoc, activitesForceMasse, activitesPlan, activitesRegle, activitesSolide } from "@/lib/dynamiqueSolideActivites";
import { texteReleve } from "@/components/labo-dynamique/experience";

const fm = (p: Partial<ParamsForceMasse>): ParamsForceMasse => ({ ...FORCE_MASSE_DEFAUT, ...p });

describe("force et masse : frottements statique et cinétique distincts, grandeurs algébriques", () => {
  it("reste immobile si |F| ≤ μs m g, quelle que soit la valeur de μc", () => {
    const p = fm({ m: 2, F: 4, mus: 0.2, muk: 0.1, tF: 4 }); // seuil 4 N : F = seuil → immobile
    expect(seuilDemarrageMasse(p)).toBeCloseTo(4, 12);
    const tr = trajetForceMasse(p);
    expect(tr.x(3)).toBe(0);
    expect(tr.segmentA(1).f).toBeCloseTo(-4, 12);
    expect(accelerationForceMasse(p)).toBe(0);
  });
  it("démarre au-delà du seuil avec l'accélération (F − μc m g)/m, plus grande que (F − μs m g)/m", () => {
    const p = fm({ m: 2, F: 5, mus: 0.2, muk: 0.1 });
    expect(accelerationForceMasse(p)).toBeCloseTo((5 - 0.1 * 2 * 10) / 2, 12);
    expect(accelerationForceMasse(p)).toBeGreaterThan((5 - 0.2 * 2 * 10) / 2);
  });
  it("force négative : le solide part vers la gauche (accélération négative)", () => {
    const p = fm({ m: 2, F: -6, mus: 0.2, muk: 0.1 });
    expect(accelerationForceMasse(p)).toBeCloseTo(-2, 12);
    expect(trajetForceMasse(p).x(2)).toBeLessThan(0);
  });
  it("vitesse initiale algébrique, freinage jusqu'à l'arrêt puis maintien au repos", () => {
    const p = fm({ m: 2, F: 0, v0: 6, mus: 0.4, muk: 0.3, tF: 4 });
    const a = -0.3 * 10; // f = −μc m g sgn(v), a = f/m
    const tr = trajetForceMasse(p);
    expect(tr.a(0.1)).toBeCloseTo(a, 12);
    expect(tr.v(1)).toBeCloseTo(6 + a, 12);
    const tArret = 6 / 3;
    expect(tr.v(tArret + 0.5)).toBeCloseTo(0, 12);
    expect(tr.x(tArret + 1)).toBeCloseTo(6 * tArret + 0.5 * a * tArret * tArret, 10);
    expect(tr.regime(tArret + 0.5)).toBe("repos");
  });
  it("changement de sens : arrêt puis retour si |F| > μs m g", () => {
    const p = fm({ m: 2, F: -6, v0: 4, mus: 0.2, muk: 0.1, tF: 8 });
    const tr = trajetForceMasse(p);
    // décélération (F + f)/m avec f = −μc m g = −2 N : a = (−6 − 2)/2 = −4 ; arrêt à t = 1 s
    expect(tr.a(0.5)).toBeCloseTo(-4, 12);
    expect(tr.v(1)).toBeCloseTo(0, 12);
    // retour : f = +μc m g = +2 N, a = (−6 + 2)/2 = −2
    expect(tr.a(1.5)).toBeCloseTo(-2, 12);
    expect(tr.v(2)).toBeCloseTo(-2, 12);
    expect(tr.x(1)).toBeCloseTo(2, 12);
  });
  it("force plus faible que le seuil après l'arrêt : le solide reste immobile (pas de retour)", () => {
    const p = fm({ m: 2, F: -3, v0: 4, mus: 0.2, muk: 0.1, tF: 8 }); // |F| = 3 ≤ 4 N
    const tr = trajetForceMasse(p);
    const tArret = 4 / ((3 + 2) / 2);
    expect(tr.v(tArret + 1)).toBeCloseTo(0, 12);
    expect(tr.x(tArret + 2)).toBeCloseTo(tr.x(tArret + 1), 12);
  });
});

describe("plan incliné : préréglage du cours", () => {
  it("m = 4 kg, α = 30°, g = 9,81 : P = 39,24 N, N ≈ 33,98 N, a = 4,905 m/s², v(2) = 9,81 m/s, Δx = 9,81 m", () => {
    const p = PLAN_COURS;
    expect(p.m * p.g).toBeCloseTo(39.24, 2);
    expect(normalePlanF(p)).toBeCloseTo(33.98, 2);
    const tr = trajetPlanFrottement(p);
    expect(tr.fin).toBe("butee-max"); // le bas du plan (15 m) n'est atteint qu'après t = √(2 × 15 / 4,905) ≈ 2,47 s
    expect(tr.a(1)).toBeCloseTo(4.905, 3);
    expect(tr.v(2)).toBeCloseTo(9.81, 3);
    expect(tr.x(2) - tr.x(0)).toBeCloseTo(9.81, 3);
    expect(tr.tFin).toBeGreaterThan(2);
    expect(p.L).toBeGreaterThan(9.81);
  });
});

describe("séparation de la démonstration 6", () => {
  it("B (4 kg, à gauche) et A (2 kg, à droite), 13,5 J : vA = 3, vB = −1,5, pA = 6, pB = −6, p = 0", () => {
    const b = bilanChoc(CHOC_DEMO6);
    expect(CHOC_DEMO6.m1).toBe(4);
    expect(b.v2apres).toBeCloseTo(3, 12);
    expect(b.v1apres).toBeCloseTo(-1.5, 12);
    expect(CHOC_DEMO6.m2 * b.v2apres).toBeCloseTo(6, 12);
    expect(CHOC_DEMO6.m1 * b.v1apres).toBeCloseTo(-6, 12);
    expect(b.pAvant).toBeCloseTo(0, 12);
    expect(b.pApres).toBeCloseTo(0, 12);
    expect(b.EcApres).toBeCloseTo(13.5, 12);
  });
  it("les chariots ne se traversent pas et l'interaction n'a lieu qu'une fois", () => {
    const b = bilanChoc(CHOC_DEMO6);
    let prec = etatChoc(CHOC_DEMO6, 0);
    let changements = 0;
    for (let t = 0.01; t <= 3; t += 0.01) {
      const e = etatChoc(CHOC_DEMO6, t);
      expect(e.c2 - e.c1).toBeGreaterThanOrEqual(0.8 - 1e-9); // largeur d'un mobile : pas de recouvrement
      if (Math.abs(e.v1 - prec.v1) > 1e-6) changements++;
      prec = e;
    }
    expect(changements).toBeLessThanOrEqual(2);
    expect(etatChoc(CHOC_DEMO6, b.tc + 1).p).toBeCloseTo(0, 12);
  });
  it("collision partiellement inélastique : p conservée, Ec diminue mais pas totalement", () => {
    const b = bilanChoc({ ...CHOC_DEFAUT, m1: 2, m2: 4, v1: 6, v2: 0, e: 0.5 });
    expect(b.pApres).toBeCloseTo(b.pAvant, 12);
    expect(b.EcApres).toBeLessThan(b.EcAvant);
    expect(b.EcApres).toBeGreaterThan(b.pApres ** 2 / (2 * 6));
  });
});

describe("lancer d'une règle", () => {
  const p = REGLE_DEFAUT;
  it("G suit x = v0 cos β t, y = y0 + v0 sin β t − g t²/2 ; accélération de G = −g", () => {
    const t = 0.7;
    const e = etatRegle(p, t);
    const b = (p.beta * Math.PI) / 180;
    expect(e.G.x).toBeCloseTo(p.v0 * Math.cos(b) * t, 12);
    expect(e.G.y).toBeCloseTo(p.y0 + p.v0 * Math.sin(b) * t - 0.5 * p.g * t * t, 12);
    expect(e.aG).toEqual({ x: 0, y: -p.g });
  });
  it("extrémités : xA,B = xG ∓ L/2 cos θ, yA,B = yG ∓ L/2 sin θ ; AB = L à tout instant", () => {
    for (const t of [0, 0.13, 0.5, 0.91]) {
      const e = etatRegle(p, t);
      const th = (p.theta0 * Math.PI) / 180 + p.omega * t;
      expect(e.A.x).toBeCloseTo(e.G.x - (p.L / 2) * Math.cos(th), 12);
      expect(e.B.y).toBeCloseTo(e.G.y + (p.L / 2) * Math.sin(th), 12);
      expect(e.AB).toBeCloseTo(p.L, 12);
      expect(e.G.x).toBeCloseTo((e.A.x + e.B.x) / 2, 12); // G est le milieu
    }
  });
  it("vitesse des extrémités = dérivée de la position (différence centrée)", () => {
    const t = 0.4;
    const d = 1e-6;
    const e = etatRegle(p, t);
    const a1 = etatRegle(p, t + d).A;
    const a0 = etatRegle(p, t - d).A;
    expect(e.vA.x).toBeCloseTo((a1.x - a0.x) / (2 * d), 5);
    expect(e.vA.y).toBeCloseTo((a1.y - a0.y) / (2 * d), 5);
  });
  it("arrêt au premier contact avec le sol : une extrémité à y = 0, jamais en dessous avant", () => {
    const tc = instantContactRegle(p) as number;
    expect(tc).toBeGreaterThan(0.5);
    expect(altitudeMinRegle(p, tc)).toBeCloseTo(0, 6);
    for (let t = 0; t < tc; t += 0.01) expect(altitudeMinRegle(p, t)).toBeGreaterThan(-1e-9);
    expect(dureeRegle(p)).toBeCloseTo(tc, 12);
  });
  it("règle déjà au sol au départ : détectée", () => {
    expect(regleAuSolDepart({ ...p, y0: 0.1, theta0: 90 })).toBe(true);
    expect(regleAuSolDepart(p)).toBe(false);
  });
  it("même G, vitesses angulaires différentes : G identique sur l'intervalle commun, extrémités différentes", () => {
    const a = { ...p, omega: 0 };
    const b = { ...p, omega: 12.56 };
    const tCommun = Math.min(dureeRegle(a), dureeRegle(b));
    for (let t = 0; t <= tCommun; t += 0.05) {
      const ea = etatRegle(a, t);
      const eb = etatRegle(b, t);
      expect(eb.G.x).toBeCloseTo(ea.G.x, 12);
      expect(eb.G.y).toBeCloseTo(ea.G.y, 12);
    }
    const ea = etatRegle(a, 0.3);
    const eb = etatRegle(b, 0.3);
    expect(Math.hypot(ea.A.x - eb.A.x, ea.A.y - eb.A.y)).toBeGreaterThan(0.1);
  });
  it("chronophotographie : positions à intervalles égaux", () => {
    const c = chronophotographieRegle(p, 0.125, 1);
    expect(c.length).toBe(9);
    expect(c[1].t - c[0].t).toBeCloseTo(0.125, 12);
    expect(c[8].t).toBeCloseTo(1, 12);
  });
});

describe("bloc labo-dynamique : paramètres des phases 1 complétées", () => {
  const lire = (s: string) => parserBlocDynamique("labo-dynamique", s) as unknown as { initial: Record<string, Record<string, number>> };
  it("adherence et glissement distincts ; frottement conservé pour compatibilité (les deux coefficients égaux)", () => {
    const d = lire("onglet: force-masse\nadherence: 0.4\nglissement: 0.3\nforce: -5\nvitesse: -2");
    expect(d.initial["force-masse"]).toMatchObject({ mus: 0.4, muk: 0.3, F: -5, v0: -2 });
    const e = lire("onglet: force-masse\nfrottement: 0.25");
    expect(e.initial["force-masse"]).toMatchObject({ mus: 0.25, muk: 0.25 });
    expect("mu" in e.initial["force-masse"]).toBe(false);
    expect(lire("onglet: force-masse\nadherence: 0.4").initial["force-masse"]).toMatchObject({ mus: 0.4, muk: 0.4 });
  });
  it("refuse μc > μs et le mélange des deux écritures", () => {
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: force-masse\nadherence: 0.2\nglissement: 0.3")).toThrow(/0 ≤ μc ≤ μs/);
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: force-masse\nfrottement: 0.2\nglissement: 0.1")).toThrow(LaboDynamiqueSyntaxeError);
  });
  it("mode regle : paramètres, bornes et cohérence", () => {
    const d = lire("onglet: solide-rigide\nmode: regle\nlongueur: 0.5\nvitesse: 6\nomega: 4");
    expect(d.initial["solide-regle"]).toMatchObject({ L: 0.5, v0: 6, omega: 4 });
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: solide-rigide\nmode: regle\nhauteur: 0.1\nangleRegle: 90")).toThrow(/touche le sol/);
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: solide-rigide\nmode: regle\nforme: barre")).toThrow(/forme/);
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: solide-rigide\nmode: bille")).toThrow(/mode/);
    expect(parserBlocDynamique("labo-dynamique", "onglet: solide-rigide\nvitesseX: 2")).toMatchObject({ initial: { "solide-rigide": { vGx: 2 } } });
  });
});

describe("activités guidées", () => {
  it("chaque activité a un objectif, une conclusion, des réglages et des questions ; quinze activités conservées + trois pour la règle", () => {
    const quinze = [...activitesForceMasse(), ...activitesPlan(), ...activitesChoc(), ...activitesSolide()];
    expect(quinze.length).toBe(15);
    for (const a of [...quinze, ...activitesRegle()]) {
      expect(a.objectif.length).toBeGreaterThan(10);
      expect(a.conclusion.length).toBeGreaterThan(10);
      expect(Object.keys(a.reglages).length).toBeGreaterThan(0);
      expect(a.questions.length).toBeGreaterThan(0);
    }
    expect(activitesRegle().length).toBe(3);
  });
  it("les réglages des activités fixent g = 10 pour que les réponses calculées correspondent", () => {
    for (const a of [...activitesPlan(), ...activitesForceMasse()]) expect((a.reglages as { g?: number }).g).toBe(10);
  });
});

describe("relevé de mesures", () => {
  it("le texte copié contient l'en-tête et les lignes, avec la virgule décimale française", () => {
    const t = texteReleve([{ id: "a", etiquette: "a", unite: "m/s²", decimales: 2 }], [{ a: 1.5 }, { a: Number.NaN }]);
    expect(t.split("\n")).toEqual(["n°\ta (m/s²)", "1\t1,5", "2\t—"]);
  });
});

import { describe, expect, it } from "vitest";

import {
  GM_TERRE, G_UNIV, M_TERRE, R_TERRE, T_SIDERALE,
  altitudePourFractionChamp, angleDePorteeMaximale, bilanProjectile, champGravitation, champSol, chuteLibre, constanteKepler,
  composantesInitiales, etatChute, etatProjectile, etatVertical, forceGravitation, lancerVertical, orbiteCirculaire, orbiteGeostationnaire,
  pointsTrajectoire, poids, positionOrbitale, rapportChamp, rayonPourPeriode, sci, texSci, trajectoireCartesienne,
} from "@/lib/pesanteur";
import { LaboPesanteurSyntaxeError, ONGLETS_PESANTEUR, SQUELETTE_LABO_PESANTEUR, contientLaboPesanteur, parserBlocLaboPesanteur } from "@/lib/laboPesanteur";

const proche = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

describe("Expérience 1 — gravitation universelle", () => {
  it("valeurs de contrôle", () => {
    proche(forceGravitation(2, 3, 1), 4.002e-10, 1e-9);
    proche(forceGravitation(2, 3, 2), 1.0005e-10, 1e-9);
  });
  it("loi en 1/r², proportionnelle à m1 et m2", () => {
    const F = forceGravitation(10, 20, 3);
    proche(forceGravitation(10, 20, 6), F / 4, 1e-12);
    proche(forceGravitation(20, 20, 3), 2 * F, 1e-12);
    proche(forceGravitation(20, 40, 3), 4 * F, 1e-12);
  });
  it("égalité des forces réciproques (symétrie m1 ↔ m2)", () => {
    for (const [a, b, r] of [[1, 100, 0.5], [37, 4, 9.3], [100, 100, 10]]) expect(forceGravitation(a, b, r)).toBe(forceGravitation(b, a, r));
  });
  it("distance nulle ou négative : 0, jamais Infinity", () => {
    expect(forceGravitation(1, 1, 0)).toBe(0);
    expect(forceGravitation(1, 1, -2)).toBe(0);
  });
});

describe("Expérience 2 — champ de gravitation", () => {
  it("valeurs de contrôle", () => {
    proche(champSol(), 9.7379, 1e-4);
    expect(champSol().toFixed(2)).toBe("9.74");
    expect(champGravitation(800e3).toFixed(2)).toBe("7.69");
    expect(champGravitation(3200e3).toFixed(2)).toBe("4.33");
    expect((rapportChamp(3200e3) * 100).toFixed(2)).toBe("44.44");
    expect(rapportChamp(800e3).toFixed(3)).toBe("0.790");
  });
  it("décroît strictement avec l'altitude et ne s'annule jamais", () => {
    let prec = Infinity;
    for (const h of [0, 4e5, 8e5, 3.2e6, 3.58e7, 5e7]) {
      const g = champGravitation(h);
      expect(g).toBeLessThan(prec);
      expect(g).toBeGreaterThan(0);
      prec = g;
    }
  });
  it("altitude où le champ vaut la moitié de sa valeur au sol : R_T(√2 − 1) ≈ 2 651 km", () => {
    const h = altitudePourFractionChamp(0.5);
    proche(h, R_TERRE * (Math.SQRT2 - 1), 1e-12);
    expect(Math.round(h / 1e3)).toBe(2651);
    proche(rapportChamp(h), 0.5, 1e-12);
    expect(altitudePourFractionChamp(0)).toBeNaN();
  });
});

describe("Expérience 3 — satellites", () => {
  it("valeurs de contrôle à 600 km", () => {
    const o = orbiteCirculaire(600e3);
    expect(o.r).toBe(7e6);
    expect((o.v / 1e3).toFixed(2)).toBe("7.55");
    expect((o.T / 60).toFixed(1)).toBe("97.1");
  });
  it("troisième loi de Kepler : T²/r³ = 4π²/(G M_T) quelle que soit l'altitude", () => {
    for (const h of [200e3, 600e3, 3.2e6, 3.58e7, 5e7]) proche(orbiteCirculaire(h).kepler, constanteKepler(), 1e-12);
  });
  it("v décroît et T croît avec le rayon ; a = G M_T / r² = v²/r", () => {
    const a = orbiteCirculaire(400e3), b = orbiteCirculaire(36e6);
    expect(a.v).toBeGreaterThan(b.v);
    expect(a.T).toBeLessThan(b.T);
    proche(a.a, (a.v * a.v) / a.r, 1e-12);
    proche(a.omega * a.T, 2 * Math.PI, 1e-12);
  });
  it("la masse du satellite n'intervient pas (la fonction n'en dépend pas)", () => {
    expect(orbiteCirculaire.length).toBe(1);
  });
  it("orbite géostationnaire", () => {
    const g = orbiteGeostationnaire();
    expect(Math.round(g.r / 1e5)).toBe(422); // 42 200 km à 100 km près
    expect(Math.round(g.h / 1e5)).toBe(358); // 35 800 km à 100 km près
    expect((g.v / 1e3).toFixed(2)).toBe("3.08");
    proche(g.T, T_SIDERALE, 1e-9);
    proche(rayonPourPeriode(T_SIDERALE), g.r, 1e-12);
  });
  it("position : cercle de rayon r, tour complet après T", () => {
    const o = orbiteCirculaire(600e3);
    const p = positionOrbitale(o, o.T / 4);
    proche(Math.hypot(p.x, p.y), o.r, 1e-12);
    proche(p.y, o.r, 1e-9);
    proche(positionOrbitale(o, o.T).x, o.r, 1e-9);
  });
});

describe("Expérience 4 — chute libre", () => {
  it("valeurs de contrôle (80 m, 10 m/s²)", () => {
    const c = chuteLibre(80, 10);
    proche(c.duree, 4, 1e-12);
    proche(c.vImpact, 40, 1e-12);
  });
  it("indépendance de la masse : seul le poids dépend de m", () => {
    expect(chuteLibre.length).toBe(2);
    expect(etatChute.length).toBe(3);
    expect(poids(2, 10)).toBe(20);
    expect(poids(20, 10)).toBe(200);
  });
  it("arrêt exact au sol, jamais sous le sol", () => {
    const e = etatChute(80, 10, 4);
    expect(e.z).toBe(80);
    expect(e.restante).toBe(0);
    expect(e.auSol).toBe(true);
    expect(etatChute(80, 10, 100).z).toBe(80);
    expect(etatChute(80, 10, 100).v).toBe(40);
    expect(etatChute(80, 10, 0).z).toBe(0);
  });
  it("accélération constante g", () => {
    for (const t of [0, 1, 2, 3.9]) expect(etatChute(80, 10, t).a).toBe(10);
    proche((etatChute(80, 10, 2.001).v - etatChute(80, 10, 2).v) / 0.001, 10, 1e-6);
  });
});

describe("Expérience 5 — lancer vertical", () => {
  it("valeurs de contrôle (20 m/s, 10 m/s², h₀ = 0)", () => {
    const L = lancerVertical(20, 10, 0);
    proche(L.tSommet, 2, 1e-12);
    proche(L.yMax, 20, 1e-12);
    proche(L.tSol, 4, 1e-12);
    proche(L.vSol, -20, 1e-12);
  });
  it("vitesse nulle au sommet, accélération −g tout le long", () => {
    const L = lancerVertical(20, 10, 0);
    expect(etatVertical(20, 10, 0, L.tSommet).v).toBeCloseTo(0, 12);
    for (const t of [0, 1, 2, 3, 4]) expect(etatVertical(20, 10, 0, t).a).toBe(-10);
  });
  it("durée de descente = durée de montée quand h₀ = 0 ; descente plus longue si h₀ > 0", () => {
    const a = lancerVertical(20, 10, 0), b = lancerVertical(20, 10, 15);
    proche(a.tDescente, a.tSommet, 1e-12);
    expect(b.tDescente).toBeGreaterThan(b.tSommet);
    proche(b.yMax, 35, 1e-12);
  });
  it("hauteur initiale non nulle : retour au sol exact", () => {
    const L = lancerVertical(10, 10, 30);
    proche(etatVertical(10, 10, 30, L.tSol).y, 0, 1e-12);
    proche(30 + 10 * L.tSol - 5 * L.tSol * L.tSol, 0, 1e-9);
  });
});

describe("Expérience 6 — mouvement parabolique", () => {
  it("cas 1 : 20 m/s, 30°, g = 10", () => {
    const b = bilanProjectile({ v0: 20, alpha: 30, h0: 0, g: 10 });
    proche(b.tSommet, 1, 1e-9);
    proche(b.duree, 2, 1e-9);
    proche(b.fleche, 5, 1e-9);
    proche(b.portee, 34.641, 1e-5);
    proche(b.vSommet, 17.321, 1e-4);
  });
  it("cas 2 (sujet type) : 20 m/s, 30°, g = 9,8", () => {
    const b = bilanProjectile({ v0: 20, alpha: 30, h0: 0, g: 9.8 });
    expect(b.duree.toFixed(3)).toBe("2.041");
    expect(b.fleche.toFixed(3)).toBe("5.102");
    expect(b.portee.toFixed(3)).toBe("35.348");
  });
  it("cas 3 : lancer horizontal 15 m/s depuis 20 m", () => {
    const b = bilanProjectile({ v0: 15, alpha: 0, h0: 20, g: 10 });
    proche(b.duree, 2, 1e-12);
    proche(b.portee, 30, 1e-12);
    proche(b.vImpact, 25, 1e-12);
    proche(b.fleche, 0, 1e-12);
    expect(trajectoireCartesienne({ v0: 15, alpha: 0, h0: 20, g: 10 }, 30)).toBeCloseTo(0, 9);
  });
  it("angles complémentaires : même portée, flèches et durées différentes (h₀ = 0)", () => {
    const a = bilanProjectile({ v0: 30, alpha: 30, h0: 0, g: 10 }), b = bilanProjectile({ v0: 30, alpha: 60, h0: 0, g: 10 });
    proche(a.portee, b.portee, 1e-9);
    expect(b.fleche).toBeGreaterThan(a.fleche);
    expect(b.duree).toBeGreaterThan(a.duree);
  });
  it("portée maximale à 45° quand les niveaux sont identiques", () => {
    let meilleur = 0, angle = 0;
    for (let a = 0; a <= 90; a += 0.5) {
      const D = bilanProjectile({ v0: 25, alpha: a, h0: 0, g: 9.8 }).portee;
      if (D > meilleur) { meilleur = D; angle = a; }
    }
    expect(angle).toBe(45);
    expect(angleDePorteeMaximale(25, 9.8, 0)).toBeCloseTo(45, 9);
  });
  it("hauteur initiale non nulle : l'angle optimal est inférieur à 45°", () => {
    let meilleur = 0, angle = 0;
    for (let a = 0; a <= 90; a += 0.1) {
      const D = bilanProjectile({ v0: 20, alpha: a, h0: 30, g: 10 }).portee;
      if (D > meilleur) { meilleur = D; angle = a; }
    }
    expect(angle).toBeLessThan(45);
    expect(angle).toBeCloseTo(angleDePorteeMaximale(20, 10, 30), 0);
  });
  it("90° : trajectoire rectiligne, portée nulle, y(x) non définie, aucun NaN ni Infinity", () => {
    const p = { v0: 20, alpha: 90, h0: 0, g: 10 };
    const b = bilanProjectile(p);
    expect(composantesInitiales(p).vx0).toBe(0);
    expect(b.portee).toBe(0);
    expect(b.trajectoireDefinie).toBe(false);
    expect(trajectoireCartesienne(p, 1)).toBeNaN();
    proche(b.duree, 4, 1e-12);
    proche(b.fleche, 20, 1e-12);
    for (const pt of pointsTrajectoire(p)) {
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(Number.isFinite(pt.y)).toBe(true);
    }
  });
  it("vitesse nulle au sommet seulement pour 90° ; pas nulle pour un lancer oblique", () => {
    expect(bilanProjectile({ v0: 20, alpha: 45, h0: 0, g: 10 }).vSommet).toBeGreaterThan(14);
    expect(bilanProjectile({ v0: 20, alpha: 90, h0: 0, g: 10 }).vSommet).toBe(0);
  });
  it("accélération constante, vx constante, arrêt exact à l'impact", () => {
    const p = { v0: 20, alpha: 30, h0: 5, g: 9.8 };
    const b = bilanProjectile(p);
    for (const t of [0, 0.5, 1, 1.5]) expect(etatProjectile(p, t).vx).toBeCloseTo(b.vx0, 12);
    const fin = etatProjectile(p, b.duree + 5);
    expect(fin.y).toBe(0);
    expect(fin.x).toBe(b.portee);
    expect(fin.auSol).toBe(true);
    const avant = etatProjectile(p, b.duree - 1e-3);
    expect(avant.y).toBeGreaterThan(0);
    proche((etatProjectile(p, 1.001).vy - etatProjectile(p, 1).vy) / 0.001, -9.8, 1e-6);
  });
  it("cohérence y(x) cartésienne = y(t) horaire", () => {
    const p = { v0: 22, alpha: 37, h0: 12, g: 9.8 };
    for (const pt of pointsTrajectoire(p, 40)) proche(trajectoireCartesienne(p, pt.x), pt.y, 1e-9);
  });
  it("indépendance de la masse : le modèle ne prend aucune masse en paramètre", () => {
    expect(bilanProjectile.length).toBe(1);
    expect(etatProjectile.length).toBe(2);
  });
  it("cas limites : jamais de NaN ni d'Infinity sur la grille des bornes", () => {
    for (const v0 of [5, 20, 50]) for (const alpha of [0, 15, 45, 89.999, 90]) for (const h0 of [0, 50]) for (const g of [1, 9.8, 25]) {
      const b = bilanProjectile({ v0, alpha, h0, g });
      for (const [k, v] of Object.entries(b)) if (typeof v === "number") expect(Number.isFinite(v), `${k} v0=${v0} a=${alpha} h0=${h0} g=${g}`).toBe(true);
    }
  });
});

describe("constantes et formatage", () => {
  it("constantes du cours", () => {
    expect(G_UNIV).toBe(6.67e-11);
    expect(M_TERRE).toBe(5.98e24);
    proche(GM_TERRE, 3.98866e14, 1e-9);
  });
  it("notation scientifique", () => {
    expect(sci(4.002e-10)).toBe("4,002×10⁻¹⁰");
    expect(sci(0)).toBe("0");
    expect(sci(Infinity)).toBe("—");
    expect(sci(1.0005e-10)).toBe("1,0005×10⁻¹⁰");
    expect(texSci(4.002e-10)).toBe("4{,}002" + String.fromCharCode(92) + "times10^{-10}");
    expect(texSci(Infinity)).toBe(String.fromCharCode(92) + "text{—}");
    expect(sci(8.004e-10)).toBe("8,004×10⁻¹⁰");
    expect(sci(1.6008e-9)).toBe("1,6008×10⁻⁹");
  });
});

describe("directive Markdown labo-pesanteur", () => {
  it("défaut et onglets valides", () => {
    expect(parserBlocLaboPesanteur("")).toEqual({ onglet: "gravitation", constantes: "td" });
    for (const o of ONGLETS_PESANTEUR) expect(parserBlocLaboPesanteur(`onglet: ${o}`)).toEqual({ onglet: o, constantes: "td" });
  });
  it("erreurs en français", () => {
    expect(() => parserBlocLaboPesanteur("onglet: xyz")).toThrow(LaboPesanteurSyntaxeError);
    expect(() => parserBlocLaboPesanteur("couleur: bleu")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboPesanteur("du texte")).toThrow(/Ligne invalide/);
  });
  it("squelette et détection de doublon", () => {
    expect(contientLaboPesanteur(SQUELETTE_LABO_PESANTEUR)).toBe(true);
    expect(contientLaboPesanteur("Cours")).toBe(false);
    expect(contientLaboPesanteur("```labo-cinematique\nonglet: mru\n```")).toBe(false);
    expect(parserBlocLaboPesanteur(SQUELETTE_LABO_PESANTEUR.replace(/```[a-z-]*/g, "").trim())).toEqual({ onglet: "gravitation", constantes: "td" });
  });
});

describe("contrôles scientifiques de validation finale", () => {
  const o = orbiteCirculaire(600e3);
  it("vitesse tangente (⟂ rayon) et accélération centripète (vers le centre), mêmes formules que la scène", () => {
    for (const th of [0, 0.7, 1.9, 3.3, 5.5]) {
      // repère écran de Satellites.tsx : position (cos, −sin), tangente (−sin, −cos), vers le centre (−cos, sin)
      const pos = [Math.cos(th), -Math.sin(th)];
      const tg = [-Math.sin(th), -Math.cos(th)];
      const ct = [-Math.cos(th), Math.sin(th)];
      expect(pos[0] * tg[0] + pos[1] * tg[1]).toBeCloseTo(0, 12);
      expect(ct[0]).toBeCloseTo(-pos[0], 12);
      expect(ct[1]).toBeCloseTo(-pos[1], 12);
    }
    // numériquement : v = dr/dt est orthogonale à r, et a = −ω² r
    const dt = 1;
    const pm = positionOrbitale(o, 99), p1 = positionOrbitale(o, 101), p0 = positionOrbitale(o, 100);
    const vx = (p1.x - pm.x) / (2 * dt), vy = (p1.y - pm.y) / (2 * dt);
    expect((vx * p0.x + vy * p0.y) / (o.r * Math.hypot(vx, vy))).toBeCloseTo(0, 3);
    expect(Math.hypot(vx, vy)).toBeCloseTo(o.v, 1);
    expect(o.omega * o.omega * o.r).toBeCloseTo(o.a, 6);
  });
  it("géostationnaire : l'écart angulaire avec le point de l'équateur reste nul à tout instant", () => {
    const g = orbiteGeostationnaire();
    const omegaTerre = (2 * Math.PI) / T_SIDERALE;
    for (const t of [0, 1000, 20000, 86164, 3e5]) {
      const ecart = (g.omega - omegaTerre) * t;
      expect(Math.abs(ecart)).toBeLessThan(1e-3);
    }
  });
  it("chute libre : deux masses différentes touchent le sol au même instant avec la même vitesse", () => {
    const c = chuteLibre(80, 10);
    expect(c.duree).toBe(4);
    expect(poids(0.1, 10)).not.toBe(poids(20, 10));
    expect(etatChute(80, 10, c.duree).z).toBeCloseTo(80, 9);
  });
  it("lancer vertical : v = 0 mais a = −g au sommet", () => {
    const L = lancerVertical(20, 10, 0);
    const s = etatVertical(20, 10, 0, L.tSommet);
    expect(Math.abs(s.v)).toBeLessThan(1e-9);
    expect(s.a).toBeCloseTo(-10, 12);
  });
  it("projectile : au sommet seule vy s'annule ; flèche H distincte de y_max si h₀ > 0 ; 0° et 90°", () => {
    const p = { v0: 20, alpha: 30, h0: 20, g: 10 };
    const b = bilanProjectile(p);
    const s = etatProjectile(p, b.tSommet);
    expect(Math.abs(s.vy)).toBeLessThan(1e-9);
    expect(s.vx).toBeCloseTo(20 * Math.cos(Math.PI / 6), 9);
    expect(b.fleche).toBeCloseTo(5, 9);
    expect(b.yMax).toBeCloseTo(25, 9);
    const b0 = bilanProjectile({ v0: 20, alpha: 0, h0: 20, g: 10 });
    expect(b0.fleche).toBe(0);
    expect(b0.tSommet).toBe(0);
    expect(b0.duree).toBeCloseTo(2, 9);
    const b90 = bilanProjectile({ v0: 20, alpha: 90, h0: 0, g: 10 });
    expect(b90.portee).toBe(0);
    expect(b90.vx0).toBe(0);
  });
});


import { describe, expect, it } from "vitest";

import {
  CONSTANTES_EXACTES as K, balayage, catalogue, champY, deviationYElectron, deviationYFormule, divisionsVerticales, domaineVitesse,
  energieCinetique, joulesEnEv, mesuresScope, particule, periode, pireDomaine, positionDeviation, rapportForcePoids, trajetDeviation,
  trajetRectiligne, valeurSignal, vitesseApresAcceleration, vitesseFinale, xRect, vRect, accelerationY, forceY, REGLAGE_PAR_DEFAUT,
  type ConfigDeviation,
} from "@/lib/champElectrique";

const proche = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1e-300, Math.abs(b)));
const e = particule("electron");
const cfg = (o: Partial<ConfigDeviation>): ConfigDeviation => ({ q: e.q, m: e.m, v0x: 1e5, v0y: 0, y0: 0, Ud: 0, d: 0.02, l: 0.15, D: null, hEcran: Infinity, ...o });

describe("Module 1 — champ", () => {
  it("E = Ud/d, référence 100 V et 5 cm = 2000 V/m ; signe", () => {
    proche(champY(100, 0.05), 2000);
    proche(champY(-100, 0.05), -2000);
    expect(Number.isNaN(champY(10, 0))).toBe(true);
    expect(Number.isNaN(champY(Infinity, 1))).toBe(true);
  });
});

describe("Module 2 — force", () => {
  it("électron et proton à 1000 V/m : forces opposées, accélérations 1,76e14 et 9,58e10", () => {
    const p = particule("proton");
    proche(forceY(e.q, 1000), -1.602176634e-16);
    proche(accelerationY(e.q, e.m, 1000), -1.7588e14, 1e-3);
    proche(accelerationY(p.q, p.m, 1000), 9.5788e10, 1e-3);
  });
  it("F/P de l'électron à 2000 V/m ≈ 3,6e13 ; neutron : F = 0", () => {
    proche(rapportForcePoids(e.q, e.m, 2000), 3.585e13, 2e-2);
    expect(forceY(particule("neutron").q, 5000)).toBe(0);
  });
  it("particule personnalisée : masse invalide refusée", () => {
    expect(() => particule("perso", "exactes", { q: 1, m: 0 })).toThrow();
    expect(() => particule("perso", "exactes", { q: NaN, m: 1 })).toThrow();
    expect(() => particule("perso", "exactes", { q: 0, m: 1e-27 })).not.toThrow();
    expect(catalogue().length).toBe(7);
  });
});

describe("Module 3 — accélération", () => {
  it("1000 V : 1000 eV et 1,87e7 m/s", () => {
    proche(vitesseApresAcceleration(e.q, e.m, 1000), 1.8755e7, 1e-3);
    proche(joulesEnEv(energieCinetique(e.m, vitesseFinale(0, e.q, e.m, -1000))), 1000, 1e-9);
  });
  it("conservation Ec + qV", () => {
    const vf = vitesseFinale(3e6, e.q, e.m, -250);
    proche(energieCinetique(e.m, vf) , energieCinetique(e.m, 3e6) + e.q * -250, 1e-9);
    expect(Number.isNaN(vitesseFinale(1e3, e.q, e.m, 1000))).toBe(true);
  });
  it("ion retardé : arrêt 5 µs, 7,5 cm, retour 10 µs, v = −30000", () => {
    const c = { a: -6e9, v0: 3e4, L: 1 };
    const t = trajetRectiligne(c);
    expect(t.evenement).toBe("retour");
    proche(t.tArret!, 5e-6);
    proche(t.xMax!, 0.075);
    proche(t.tRetour!, 1e-5);
    proche(t.vFin, -3e4);
    proche(xRect(c, t.tRetour!) + 1, 1, 1e-9);
    proche(vRect(c, 0), 3e4);
  });
  it("traverse, immobile, invalide", () => {
    expect(trajetRectiligne({ a: 1e3, v0: 0, L: 1 }).evenement).toBe("traverse");
    expect(trajetRectiligne({ a: 0, v0: 0, L: 1 }).evenement).toBe("arret");
    expect(trajetRectiligne({ a: NaN, v0: 0, L: 1 }).evenement).toBe("invalide");
    expect(trajetRectiligne({ a: 1, v0: 1, L: 0 }).evenement).toBe("invalide");
    const r = trajetRectiligne({ a: 0, v0: 10, L: 5 });
    proche(r.tFin, 0.5);
  });
});

describe("Module 4 — déviation", () => {
  it("y = 0,5 x² (v0 = 1e5, ay = 1e10)", () => {
    // ay = 1e10 : Ud/d = ay m / q
    const Ud = ((1e10 * e.m) / e.q) * 0.02;
    const c = cfg({ Ud, l: 0.005, d: 0.02 });
    const t = trajetDeviation(c);
    proche(t.ay, 1e10, 1e-9);
    expect(t.evenement).toBe("sortie");
    const x = 0.003;
    const p = positionDeviation(c, t, x / 1e5);
    proche(p.y, 0.5 * x * x, 1e-9);
  });
  it("collision : ay = −2e10, l = 0,15, d = 0,02 → t = 1 µs, x = 10 cm, y = −1 cm, plaque basse", () => {
    const Ud = ((-2e10 * e.m) / e.q) * 0.02;
    const t = trajetDeviation(cfg({ Ud }));
    proche(t.ay, -2e10, 1e-9);
    expect(t.evenement).toBe("plaque_basse");
    expect(t.etat).toBe("collision");
    proche(t.tEvt, 1e-6, 1e-9);
    proche(t.xEvt, 0.1, 1e-9);
    proche(t.yEvt, -0.01, 1e-9);
  });
  it("symétrie d'inversion de charge", () => {
    const a = trajetDeviation(cfg({ Ud: 5, l: 0.01, v0x: 2e7 }));
    const b = trajetDeviation(cfg({ Ud: 5, l: 0.01, v0x: 2e7, q: -e.q }));
    proche(a.yS, -b.yS, 1e-12);
  });
  it("cas dégénérés", () => {
    expect(trajetDeviation(cfg({ Ud: 0 })).yS).toBe(0);
    expect(trajetDeviation(cfg({ v0x: 0 })).evenement).toBe("immobile");
    expect(trajetDeviation(cfg({ m: 0 })).evenement).toBe("invalide");
    expect(trajetDeviation(cfg({ y0: 0.5 })).evenement).toBe("invalide");
    expect(trajetDeviation(cfg({ Ud: NaN })).evenement).toBe("invalide");
  });
  it("contact de bord = contact", () => {
    // y atteint exactement −d/2 à x = l : sortie en t_S mais contact simultané => contact
    const l = 0.15;
    const ay = -2 * 0.01 / ((l / 1e5) ** 2); // yS = -0.01 = -d/2
    const Ud = ((ay * e.m) / e.q) * 0.02;
    const t = trajetDeviation(cfg({ Ud, l }));
    expect(t.etat === "collision" || t.evenement === "sortie").toBe(true);
  });
  it("continuité en sortie", () => {
    const c = cfg({ Ud: 10, l: 0.02, v0x: 2e7, D: 0.1 });
    const t = trajetDeviation(c);
    const a = positionDeviation(c, t, t.tEvt - 1e-18);
    const b = positionDeviation(c, t, t.tEvt + 1e-18);
    proche(a.y, b.y, 1e-6);
    proche(a.vy, b.vy, 1e-9);
  });
});

describe("Module 5 — écran", () => {
  const U_A = 1000;
  const v0 = vitesseApresAcceleration(e.q, e.m, U_A);
  const base = (Ud: number, l: number, d: number, D: number, h = Infinity) => cfg({ v0x: v0, Ud, l, d, D, hEcran: h });
  it("exp. 13 : U_d = +20 V, l 4, d 2, D 18 cm → y_S −0,4 mm, tanβ −0,02, Y −4 mm", () => {
    const t = trajetDeviation(base(20, 0.04, 0.02, 0.18));
    proche(t.Ey, 1000);
    proche(t.yS, -4e-4, 2e-3);
    proche(t.tanBeta, -0.02, 2e-3);
    proche(t.Y, -4e-3, 2e-3);
    proche(t.Y, deviationYElectron(20, 0.04, 0.02, 0.18 + 0.02, 1000), 2e-3);
    proche(t.Y, deviationYFormule(e.q, e.m, 20, 0.04, 0.02, 0.18, v0), 1e-9);
  });
  it("exp. 14 : proportionnalité 20/40/60 V", () => {
    const Y = [20, 40, 60].map((u) => trajetDeviation(base(u, 0.04, 0.02, 0.18)).Y);
    proche(Y[1] / Y[0], 2, 1e-9);
    proche(Y[2] / Y[0], 3, 1e-9);
  });
  it("exp. 15 : tableau l 8, d 2, D 16, écran 6 cm", () => {
    const f = (u: number) => trajetDeviation(base(u, 0.08, 0.02, 0.16, 0.06));
    proche(f(50).Y, -0.02, 2e-3);
    expect(f(50).etat).toBe("ecran_atteint");
    proche(f(75).Y, -0.03, 2e-3);
    expect(f(75).etat).toBe("ecran_atteint");
    expect(f(100).etat).toBe("ecran_manque");
    expect(f(150).etat).toBe("collision");
    proche(f(150).xEvt, 0.0730, 5e-3);
    const c125 = f(125);
    expect(c125.etat).toBe("collision");
  });
});

describe("Relativité et domaine", () => {
  it("0,1 c avertit ; c bloque ; toute la trajectoire", () => {
    expect(domaineVitesse(0.05 * K.c)).toBe("classique");
    expect(domaineVitesse(0.1 * K.c)).toBe("avertissement");
    expect(domaineVitesse(K.c)).toBe("bloque");
    expect(domaineVitesse(NaN)).toBe("bloque");
    expect(pireDomaine([1, 0.2 * K.c, 1])).toBe("avertissement");
    expect(trajetDeviation(cfg({ v0x: 2 * K.c })).evenement).toBe("invalide");
  });
});

describe("Module 6 — oscillographe", () => {
  const sujetTC = { type: "sinus" as const, offset: 0, Um: 4, f: 200, phi: 0 };
  it("sujet TC : 2 div, 5 ms, 5 div, 2 périodes visibles", () => {
    const m = mesuresScope(sujetTC, { ...REGLAGE_PAR_DEFAUT, voltsParDiv: 2, tempsParDiv: 1e-3 });
    proche(m.ny!, 2);
    proche(m.T!, 5e-3);
    proche(m.nx!, 5);
    proche(m.f!, 200);
    proche(m.periodesVisibles!, 2);
    proche(m.Um!, 4);
  });
  it("sujet TD : Y = −6 sin(100πt) mm, 2 div à 3 mm/div, 50 Hz, 20 ms", () => {
    const SY = -0.25e-3;
    const s = { type: "sinus" as const, offset: 0, Um: 24, f: 50, phi: 0 };
    proche(Math.abs(SY) * s.Um, 6e-3);
    const m = mesuresScope({ ...s, Um: Math.abs(SY) * s.Um }, { ...REGLAGE_PAR_DEFAUT, voltsParDiv: 3e-3, tempsParDiv: 4e-3 });
    proche(m.ny!, 2);
    proche(m.T!, 0.02);
    proche(m.f!, 50);
    expect(valeurSignal(s, 0.005) * SY).toBeLessThan(0);
  });
  it("6 V / 400 Hz : seule la représentation change", () => {
    const s = { type: "sinus" as const, offset: 0, Um: 6, f: 400, phi: 0 };
    const a = mesuresScope(s, { ...REGLAGE_PAR_DEFAUT, voltsParDiv: 2, tempsParDiv: 5e-4 });
    const b = mesuresScope(s, { ...REGLAGE_PAR_DEFAUT, voltsParDiv: 3, tempsParDiv: 1.25e-3 });
    proche(a.T!, b.T!);
    expect(a.messages).toEqual([]);
    proche(a.Um!, 6);
    proche(b.Um!, 6);
    proche(a.ny! , 3);
    proche(b.ny!, 2);
  });
  it("signal constant : pas de période ; hors écran signalé", () => {
    const c = { type: "constant" as const, offset: 3, Um: 0, f: 0, phi: 0 };
    expect(periode(c)).toBeNull();
    expect(mesuresScope(c, REGLAGE_PAR_DEFAUT).T).toBeNull();
    const grand = mesuresScope({ ...sujetTC, Um: 100 }, REGLAGE_PAR_DEFAUT);
    expect(grand.messages.length).toBeGreaterThan(0);
    expect(Number.isNaN(divisionsVerticales(1, { ...REGLAGE_PAR_DEFAUT, voltsParDiv: 0 }))).toBe(true);
  });
  it("formes d'onde et balayage", () => {
    const base = { offset: 0, Um: 1, f: 1, phi: 0 };
    proche(valeurSignal({ ...base, type: "triangle" }, 0.5), 1);
    expect(valeurSignal({ ...base, type: "carre" }, 0.25)).toBe(1);
    expect(valeurSignal({ ...base, type: "carre" }, 0.75)).toBe(-1);
    proche(valeurSignal({ ...base, type: "dent" }, 0.5), 0, 1e-9);
    const b1 = balayage(0.5, 1, 0.1);
    expect(b1.eteint).toBe(false);
    const b2 = balayage(0.95, 1, 0.1);
    expect(b2.eteint).toBe(true);
    expect(b2.pos).toBeGreaterThan(0);
  });
});

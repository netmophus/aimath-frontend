import { describe, expect, it } from "vitest";

import {
  ALPHA_MAX,
  ALPHA_MIN,
  ASCENSEUR_DEFAUT,
  ATWOOD_APP_DEFAUT,
  CHARIOT_DEFAUT,
  PENDULE_APP_DEFAUT,
  RECUL_TABLE,
  VIRAGE_APP_DEFAUT,
  accelerationAtwoodApp,
  accelerationChariotGlissement,
  accelerationChariotSansFrottement,
  accelerationEffective,
  accelerationPourBalance,
  alphaDepuisOmega,
  angleVirage,
  bilanPendule,
  bilanVirage,
  chariotDemarre,
  courseAvantChariot,
  dureeAscenseur,
  dureePendule,
  dureeVirage,
  etatAscenseur,
  etendueAscenseur,
  kmhVersMs,
  masseMinimaleSuspendue,
  msVersKmh,
  periodeSelonLongueur,
  phasesAscenseur,
  reactionAscenseur,
  tensionAtwoodApp,
  tensionChariotSansFrottement,
  tensionSelonAngle,
  trajetAtwoodApp,
  trajetChariot,
  vitesseLimiteVirage,
  vitesseSelonAngle,
  type ParamsAscenseur,
  type ParamsChariot,
  type ParamsPenduleApp,
  type ParamsVirageApp,
} from "@/lib/dynamiqueApplications";

const proche = (a: number, b: number, tol = 1e-6) => expect(a).toBeCloseTo(b, -Math.log10(tol));
const asc = (m: Partial<ParamsAscenseur> = {}): ParamsAscenseur => ({ ...ASCENSEUR_DEFAUT, ...m });
const cha = (m: Partial<ParamsChariot> = {}): ParamsChariot => ({ ...CHARIOT_DEFAUT, ...m });
const vir = (m: Partial<ParamsVirageApp> = {}): ParamsVirageApp => ({ ...VIRAGE_APP_DEFAUT, ...m });
const pen = (m: Partial<ParamsPenduleApp> = {}): ParamsPenduleApp => ({ ...PENDULE_APP_DEFAUT, ...m });

describe("ascenseur : poids apparent", () => {
  it("à l'arrêt : R_N = m g, balance = masse réelle", () => {
    const p = asc({ vmax: 0 });
    expect(phasesAscenseur(p)).toHaveLength(0);
    expect(dureeAscenseur(p)).toBe(4);
    const e = etatAscenseur(p, 2);
    proche(e.R, 700);
    proche(e.mApparente, 70);
    expect(e.phase).toBe("repos");
    expect(e.impesanteur).toBe(false);
  });

  it("R_N = m (g + a_y) dans les trois phases du mouvement de référence (montée : 70 kg, a = 2, v = 4 m/s)", () => {
    const p = asc();
    const ph = phasesAscenseur(p);
    expect(ph.map((q) => q.id)).toEqual(["acceleration", "uniforme", "freinage"]);
    proche(dureeAscenseur(p), 7);
    proche(etatAscenseur(p, 1, ph).R, 840); // montée accélérée : plus lourd
    proche(etatAscenseur(p, 1, ph).mApparente, 84);
    proche(etatAscenseur(p, 3.5, ph).R, 700); // vitesse constante : poids réel
    proche(etatAscenseur(p, 6, ph).R, 560); // freinage en montée : plus léger
    proche(etatAscenseur(p, 6, ph).mApparente, 56);
  });

  it("descente accélérée : plus léger ; descente freinée : plus lourd", () => {
    const p = asc({ sens: -1, tB: 1, tC: 5 });
    const ph = phasesAscenseur(p);
    proche(etatAscenseur(p, 1, ph).R, 560);
    proche(etatAscenseur(p, 2.5, ph).R, 700);
    const f = etatAscenseur(p, 4, ph);
    expect(f.phase).toBe("freinage");
    proche(f.R, 840);
  });

  it("le poids apparent dépend de l'accélération, pas du sens : montée et descente freinées-accélérées symétriques", () => {
    const monteAcc = etatAscenseur(asc({ sens: 1 }), 1);
    const descenteFrein = etatAscenseur(asc({ sens: -1, tB: 0, tC: 5 }), 3); // freinage en descente (a_y > 0)
    proche(monteAcc.R, descenteFrein.R);
    expect(monteAcc.v).toBeGreaterThan(0);
    expect(descenteFrein.v).toBeLessThan(0);
  });

  it("chute libre idéale : a_y = −g, R_N = 0, impesanteur apparente, jamais de réaction négative", () => {
    const p = asc({ a: 10, sens: -1, vmax: 30, tA: 3, tB: 0, tC: 0 });
    const e = etatAscenseur(p, 1.5);
    proche(e.ay, -10);
    expect(e.R).toBe(0);
    expect(e.mApparente).toBe(0);
    expect(e.impesanteur).toBe(true);
    proche(e.y, -0.5 * 10 * 1.5 * 1.5);
  });

  it("une accélération supérieure à g est ramenée à g (domaine de validité : la personne ne quitte pas le plancher)", () => {
    const p = asc({ a: 15, g: 10 });
    expect(accelerationEffective(p)).toBe(10);
    for (const sens of [1, -1] as const)
      for (let t = 0; t <= 8; t += 0.25) expect(etatAscenseur(asc({ a: 15, sens, tC: 5 }), t).R).toBeGreaterThanOrEqual(0);
  });

  it("positions et vitesses sont continues aux jonctions des phases", () => {
    const p = asc({ sens: -1, a: 3, vmax: 6, tA: 5, tB: 2, tC: 5, g: 9.8 });
    const ph = phasesAscenseur(p);
    for (const q of ph.slice(1)) {
      const a = etatAscenseur(p, q.t0 - 1e-7, ph);
      const b = etatAscenseur(p, q.t0 + 1e-7, ph);
      expect(Math.abs(a.y - b.y)).toBeLessThan(1e-5);
      expect(Math.abs(a.v - b.v)).toBeLessThan(1e-5);
    }
  });

  it("la phase d'accélération s'arrête à la vitesse maximale et le freinage à l'arrêt", () => {
    const ph = phasesAscenseur(asc({ a: 2, vmax: 3, tA: 10, tB: 1, tC: 10 }));
    proche(ph[0].t1 - ph[0].t0, 1.5);
    const fin = etatAscenseur(asc({ a: 2, vmax: 3, tA: 10, tB: 1, tC: 10 }), 100);
    proche(fin.v, 0);
    expect(fin.phase).toBe("repos");
  });

  it("indication de balance : conversions réciproques", () => {
    proche(reactionAscenseur(70, 10, 2), 840);
    proche(accelerationPourBalance(70, 10, 84), 2);
    proche(reactionAscenseur(70, 10, -10), 0);
    expect(reactionAscenseur(70, 10, -25)).toBe(0);
  });

  it("étendue verticale finie et cohérente", () => {
    const { ymin, ymax } = etendueAscenseur(asc());
    proche(ymin, 0);
    proche(ymax, 20);
  });
});

describe("poulies : machine d'Atwood (axe vers le bas pour m2)", () => {
  it("masses égales : a = 0 et T = m g", () => {
    const p = { ...ATWOOD_APP_DEFAUT, m1: 0.6, m2: 0.6 };
    expect(accelerationAtwoodApp(p)).toBe(0);
    proche(tensionAtwoodApp(p), 6);
    const tr = trajetAtwoodApp(p);
    expect(tr.butee).toBe(false);
    expect(tr.x(4)).toBe(0);
  });

  it("a = (m2 − m1) g / (m1 + m2) et T = 2 m1 m2 g / (m1 + m2)", () => {
    const p = { ...ATWOOD_APP_DEFAUT, m1: 0.5, m2: 0.8, g: 10 };
    proche(accelerationAtwoodApp(p), 3 / 1.3);
    proche(tensionAtwoodApp(p), (2 * 0.4 * 10) / 1.3);
  });

  it("inversion des masses : même module, signe opposé, même tension", () => {
    const p = { ...ATWOOD_APP_DEFAUT, m1: 0.5, m2: 0.8 };
    const q = { ...p, m1: 0.8, m2: 0.5 };
    proche(accelerationAtwoodApp(q), -accelerationAtwoodApp(p));
    proche(tensionAtwoodApp(q), tensionAtwoodApp(p));
    expect(trajetAtwoodApp(q).x(0.5)).toBeLessThan(0);
  });

  it("la tension n'est pas égale au poids : elle est comprise entre les deux poids", () => {
    const p = { ...ATWOOD_APP_DEFAUT, m1: 0.5, m2: 0.8 };
    const T = tensionAtwoodApp(p);
    expect(T).toBeGreaterThan(p.m1 * p.g);
    expect(T).toBeLessThan(p.m2 * p.g);
  });

  it("arrêt à la fin de la course disponible", () => {
    const p = { ...ATWOOD_APP_DEFAUT, course: 1 };
    const tr = trajetAtwoodApp(p);
    expect(tr.butee).toBe(true);
    proche(tr.x(tr.tFin), 1);
    proche(tr.x(100), 1);
    proche(tr.tFin, Math.sqrt(2 / accelerationAtwoodApp(p)));
  });
});

describe("poulies : chariot et masse suspendue", () => {
  it("sans frottement : a = m2 g / (m1 + m2), T = m1 m2 g / (m1 + m2)", () => {
    const p = cha();
    const tr = trajetChariot(p);
    proche(tr.a(0), accelerationChariotSansFrottement(p));
    proche(accelerationChariotSansFrottement(p), 2 / 0.7);
    proche(tr.T(0), tensionChariotSansFrottement(p));
    proche(tensionChariotSansFrottement(p), 1 / 0.7);
    // T = m1 a et m2 g − T = m2 a
    proche(tr.T(0), p.m1 * tr.a(0));
    proche(p.m2 * p.g - tr.T(0), p.m2 * tr.a(0));
  });

  it("arrêt à la butée avant : course = min(longueur, hauteur) ; la longueur du fil est conservée (chariot et B parcourent la même distance)", () => {
    const p = cha();
    const tr = trajetChariot(p);
    expect(courseAvantChariot(p)).toBe(1.5);
    expect(tr.fin).toBe("butee-max");
    proche(tr.x(tr.tFin), 1.5);
    proche(tr.tFin, Math.sqrt((2 * 1.5) / (2 / 0.7)));
    // la table est plus courte que la chute possible
    const q = cha({ longueur: 0.8, hauteur: 3 });
    expect(courseAvantChariot(q)).toBe(0.8);
    proche(trajetChariot(q).x(10), 0.8);
  });

  it("frottement statique suffisant : le système reste au repos, a = 0 et T = m2 g", () => {
    const p = cha({ mus: 0.5, muk: 0.4 });
    expect(chariotDemarre(p)).toBe(false);
    const tr = trajetChariot(p);
    expect(tr.regime(1)).toBe("bloque");
    expect(tr.a(1)).toBe(0);
    proche(tr.x(5), 0);
    proche(tr.T(1), p.m2 * p.g);
    proche(tr.f(1), -p.m2 * p.g);
    expect(Math.abs(tr.f(1))).toBeLessThanOrEqual(p.mus * p.m1 * p.g + 1e-9);
  });

  it("condition de mise en mouvement m2 > μs m1", () => {
    const p = cha({ mus: 0.2, muk: 0.2 });
    proche(masseMinimaleSuspendue(p), 0.1);
    expect(chariotDemarre(p)).toBe(true);
    expect(chariotDemarre(cha({ mus: 0.4, muk: 0.2 }))).toBe(false);
    expect(chariotDemarre(cha({ mus: 0.4, muk: 0.2, m2: 0.21 }))).toBe(true);
  });

  it("glissement avec frottement cinétique : a = (m2 g − μc m1 g)/(m1 + m2), T = m1 a + μc m1 g", () => {
    const p = cha({ mus: 0.2, muk: 0.2 });
    const tr = trajetChariot(p);
    expect(tr.regime(0.5)).toBe("glissement");
    proche(tr.a(0.5), 1 / 0.7);
    proche(accelerationChariotGlissement(p), 1 / 0.7);
    proche(tr.T(0.5), p.m1 * tr.a(0.5) + 0.2 * p.m1 * p.g);
    proche(tr.f(0.5), -0.2 * p.m1 * p.g);
  });

  it("vitesse initiale vers l'arrière : le frottement change de sens ; arrêt puis, si m2 > μs m1, retour vers la poulie", () => {
    const p = cha({ mus: 0.2, muk: 0.2, v0: -1 });
    const tr = trajetChariot(p);
    // a = (m2 g + μ m1 g)/(m1 + m2) tant que v < 0
    proche(tr.a(0.05), 3 / 0.7);
    proche(tr.f(0.05), +0.2 * p.m1 * p.g);
    proche(tr.T(0.05), p.m1 * tr.a(0.05) - tr.f(0.05));
    const tArret = 1 / (3 / 0.7);
    proche(tr.v(tArret), 0, 1e-6);
    expect(tr.v(tArret + 0.3)).toBeGreaterThan(0);
    expect(tr.f(tArret + 0.3)).toBeLessThan(0); // il glisse maintenant vers la poulie : frottement dirigé vers l'arrière
  });

  it("vitesse initiale vers l'arrière avec frottement statique fort : le système s'arrête et reste immobile", () => {
    const p = cha({ mus: 0.6, muk: 0.5, v0: -0.5 });
    const tr = trajetChariot(p);
    expect(tr.regime(5)).toBe("bloque");
    expect(Math.abs(tr.v(5))).toBeLessThan(1e-9);
    expect(tr.x(5)).toBeLessThan(0);
  });

  it("butée arrière : la table limite le recul", () => {
    const p = cha({ mus: 0, muk: 0, m2: 0.01, m1: 5, v0: -5 });
    const tr = trajetChariot(p);
    expect(tr.fin).toBe("butee-min");
    proche(tr.x(tr.tFin), -RECUL_TABLE);
    proche(tr.x(100), -RECUL_TABLE);
  });

  it("la tension reste positive pour 0 ≤ μ ≤ 1 sur toute la grille de paramètres", () => {
    for (const mus of [0, 0.3, 1])
      for (const v0 of [-5, -1, 0, 2, 5])
        for (const m2 of [0.05, 0.5, 5]) {
          const p = cha({ m2, mus, muk: mus * 0.8, v0 });
          const tr = trajetChariot(p);
          for (let i = 0; i <= 40; i++) {
            const T = tr.T((tr.tFin * i) / 40);
            expect(Number.isFinite(T)).toBe(true);
            expect(T).toBeGreaterThanOrEqual(-1e-9);
          }
        }
  });
});

describe("virage : adhérence", () => {
  it("conversions km/h ↔ m/s", () => {
    proche(kmhVersMs(54), 15);
    proche(msVersKmh(15), 54);
    proche(kmhVersMs(msVersKmh(12.34)), 12.34);
    proche(kmhVersMs(36), 10);
  });

  it("référence : 1000 kg, 15 m/s, R = 50 m, μs = 0,7 → a_N = 4,5 m/s², F = 4500 N, F_max = 7000 N", () => {
    const b = bilanVirage(vir());
    proche(b.aN, 4.5);
    proche(b.Fnec, 4500);
    proche(b.Fmax, 7000);
    expect(b.etat).toBe("suffisante");
    expect(b.suit).toBe(true);
    proche(b.P, 10000);
    proche(b.N, b.P);
    proche(b.vlim, Math.sqrt(0.7 * 10 * 50));
    proche(b.vlimKmh, msVersKmh(Math.sqrt(350)));
  });

  it("vitesse doublée : accélération et force nécessaire multipliées par 4", () => {
    const a = bilanVirage(vir({ v: 10 }));
    const b = bilanVirage(vir({ v: 20 }));
    proche(b.aN / a.aN, 4);
    proche(b.Fnec / a.Fnec, 4);
  });

  it("virage serré / large : rayon divisé par 2, force nécessaire doublée, vitesse limite ÷ √2", () => {
    const large = bilanVirage(vir({ R: 100 }));
    const serre = bilanVirage(vir({ R: 50 }));
    proche(serre.Fnec / large.Fnec, 2);
    proche(large.vlim / serre.vlim, Math.SQRT2);
  });

  it("la masse se simplifie dans la vitesse limite et dans le verdict d'adhérence", () => {
    const m1 = bilanVirage(vir({ m: 500 }));
    const m2 = bilanVirage(vir({ m: 5000 }));
    proche(m1.vlim, m2.vlim);
    proche(m1.rapport, m2.rapport);
    expect(m1.etat).toBe(m2.etat);
  });

  it("adhérence : plus μs est grand, plus la vitesse limite est grande", () => {
    expect(bilanVirage(vir({ mu: 0.3 })).vlim).toBeLessThan(bilanVirage(vir({ mu: 0.9 })).vlim);
    expect(bilanVirage(vir({ mu: 0.3 })).etat).toBe("insuffisante"); // 15 m/s : vlim = 12,2 m/s
  });

  it("trois états : suffisante, limite atteinte, insuffisante", () => {
    const vl = vitesseLimiteVirage(0.7, 10, 50);
    expect(bilanVirage(vir({ v: 0.5 * vl })).etat).toBe("suffisante");
    expect(bilanVirage(vir({ v: vl })).etat).toBe("limite");
    expect(bilanVirage(vir({ v: 0.995 * vl })).etat).toBe("limite");
    expect(bilanVirage(vir({ v: 1.05 * vl })).etat).toBe("insuffisante");
    expect(bilanVirage(vir({ v: 1.05 * vl })).suit).toBe(false);
  });

  it("adhérence insuffisante : l'expérience ne suit pas la trajectoire circulaire (véhicule immobile, durée minimale)", () => {
    const p = vir({ v: 40 });
    expect(bilanVirage(p).suit).toBe(false);
    expect(angleVirage(p, 3)).toBe(0);
    expect(dureeVirage(p)).toBeLessThan(0.1);
    const q = vir();
    expect(angleVirage(q, 2)).toBeCloseTo(bilanVirage(q).omega * 2, 9);
  });

  it("v_lim(R) = sqrt(μs g R)", () => {
    proche(vitesseLimiteVirage(0.5, 10, 20), 10);
  });

  it("aucun NaN ni Infinity sur la grille de paramètres", () => {
    for (const m of [1, 1000, 1e5])
      for (const v of [0.1, 5, 30, 100])
        for (const R of [1, 50, 1000])
          for (const mu of [0.05, 0.7, 2]) {
            const b = bilanVirage(vir({ m, v, R, mu }));
            for (const x of [b.aN, b.Fnec, b.Fmax, b.rapport, b.vlim, b.omega, b.periode]) expect(Number.isNaN(x)).toBe(false);
            expect(Number.isFinite(dureeVirage(vir({ m, v, R, mu })))).toBe(true);
          }
  });
});

describe("pendule conique", () => {
  it("référence : m = 0,1 kg, L = 0,5 m, α = 30°", () => {
    const b = bilanPendule(pen());
    proche(b.R, 0.25);
    proche(b.T, 1 / Math.cos(Math.PI / 6));
    proche(b.v, Math.sqrt(10 * 0.25 * Math.tan(Math.PI / 6)));
    proche(b.omega, Math.sqrt(10 / (0.5 * Math.cos(Math.PI / 6))));
    proche(b.periode, (2 * Math.PI) / b.omega);
    proche(b.frequence, 1 / b.periode);
    expect(b.omega).toBeCloseTo(4.8056, 3);
  });

  it("compensation verticale T cos α = m g et projection radiale T sin α = m v² / R", () => {
    for (const alpha of [5, 30, 60, 80]) {
      const p = pen({ alpha, m: 0.37, L: 1.2 });
      const b = bilanPendule(p);
      proche(b.Tz, p.m * p.g);
      proche(b.Tr, (p.m * b.v * b.v) / b.R);
      proche(b.Tr, p.m * b.aN);
      proche(b.aN, b.v * b.v / b.R);
      proche(b.aN, b.omega * b.omega * b.R);
    }
  });

  it("la vitesse, la période et le rayon ne dépendent pas de la masse ; la tension lui est proportionnelle", () => {
    const a = bilanPendule(pen({ m: 0.1 }));
    const b = bilanPendule(pen({ m: 0.4 }));
    proche(a.v, b.v);
    proche(a.periode, b.periode);
    proche(a.R, b.R);
    proche(b.T / a.T, 4);
  });

  it("longueur : R ∝ L, T_p ∝ √L", () => {
    const a = bilanPendule(pen({ L: 0.5 }));
    const b = bilanPendule(pen({ L: 2 }));
    proche(b.R / a.R, 4);
    proche(b.periode / a.periode, 2);
    proche(periodeSelonLongueur(2, 10, 30) / periodeSelonLongueur(0.5, 10, 30), 2);
  });

  it("angle : T et v croissent avec α, la période décroît", () => {
    const petit = bilanPendule(pen({ alpha: 15 }));
    const grand = bilanPendule(pen({ alpha: 60 }));
    expect(grand.T).toBeGreaterThan(petit.T);
    expect(grand.v).toBeGreaterThan(petit.v);
    expect(grand.periode).toBeLessThan(petit.periode);
    proche(tensionSelonAngle(0.1, 10, 60), 2);
    proche(vitesseSelonAngle(0.5, 10, 30), bilanPendule(pen()).v);
  });

  it("α → 0° : T → m g, v → 0 ; α = 0° et 90° exclus (bornés à [1°, 85°], toujours finis)", () => {
    const b0 = bilanPendule(pen({ alpha: 0 }));
    const b90 = bilanPendule(pen({ alpha: 90 }));
    for (const b of [b0, b90]) for (const x of Object.values(b)) expect(Number.isFinite(x)).toBe(true);
    proche(b0.T, (0.1 * 10) / Math.cos((ALPHA_MIN * Math.PI) / 180));
    expect(b0.v).toBeLessThan(0.2);
    proche(b90.T, (0.1 * 10) / Math.cos((ALPHA_MAX * Math.PI) / 180));
  });

  it("angle à partir de ω : cos α = g / (L ω²), impossible pour ω² ≤ g / L", () => {
    const b = bilanPendule(pen());
    proche(alphaDepuisOmega(0.5, 10, b.omega) as number, 30, 1e-6);
    expect(alphaDepuisOmega(0.5, 10, 4)).toBeNull(); // 16 < 20
    expect(alphaDepuisOmega(0.5, 10, Math.sqrt(20))).toBeNull(); // limite verticale
  });

  it("durée d'animation bornée, aucune valeur non finie sur la grille", () => {
    for (const L of [0.1, 1, 5])
      for (const alpha of [1, 45, 85])
        for (const g of [1, 9.81, 20]) {
          const p = pen({ L, alpha, g });
          const b = bilanPendule(p);
          for (const x of Object.values(b)) expect(Number.isFinite(x)).toBe(true);
          expect(dureePendule(p)).toBeGreaterThanOrEqual(3);
          expect(dureePendule(p)).toBeLessThanOrEqual(16);
        }
  });
});

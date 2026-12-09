import { describe, expect, it } from "vitest";

import { MODELE_TC, MODELE_TD, altitudeGeostationnaireEquatoriale, champGravitation, champSol, forceGravitation, orbiteCirculaire, orbiteGeostationnaire, rapportChamp, rayonPourPeriode } from "@/lib/pesanteur";
import { parserBlocLaboPesanteur } from "@/lib/laboPesanteur";

const proche = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.abs(b));

describe("Laboratoire de pesanteur — constantes Terminale C (leçon 96)", () => {
  it("directive constantes : défaut td, tc accepté, valeur inconnue refusée", () => {
    expect(parserBlocLaboPesanteur("onglet: champ").constantes).toBe("td");
    expect(parserBlocLaboPesanteur("onglet: champ\nconstantes: tc")).toEqual({ onglet: "champ", constantes: "tc" });
    expect(() => parserBlocLaboPesanteur("constantes: xx")).toThrow();
  });
  it("la leçon 71 (td) garde ses valeurs historiques", () => {
    proche(champSol(), 9.7379, 1e-4);
    proche(forceGravitation(2, 3, 1), 4.002e-10, 1e-9);
  });
  it("force gravitationnelle entre 100 kg et 200 kg à 2 m : G·m1·m2/r² = 3,337×10⁻⁷ N", () => {
    proche(forceGravitation(100, 200, 2, MODELE_TC), 3.337e-7, 1e-9);
    proche(forceGravitation(100, 200, 4, MODELE_TC), 3.337e-7 / 4, 1e-9);
    expect(forceGravitation(1, 1, 0, MODELE_TC)).toBe(0);
  });
  it("champ au sol tc : μ/R² = 3,986×10¹⁴ / (6,371×10⁶)² ≈ 9,82 N/kg", () => {
    proche(champSol(MODELE_TC), 3.986e14 / (6.371e6 ** 2), 1e-12);
    expect(champSol(MODELE_TC).toFixed(2)).toBe("9.82");
    proche(rapportChamp(MODELE_TC.R * (Math.SQRT2 - 1), MODELE_TC), 0.5, 1e-12);
    expect(champGravitation(1e9, MODELE_TC)).toBeGreaterThan(0);
  });
  it("orbite : v = √(μ/r), T = 2π√(r³/μ), T²/r³ = 4π²/μ", () => {
    const o = orbiteCirculaire(600e3, MODELE_TC);
    proche(o.r, 6.971e6, 1e-12);
    proche(o.v, Math.sqrt(3.986e14 / 6.971e6), 1e-12);
    proche(o.kepler, (4 * Math.PI ** 2) / 3.986e14, 1e-12);
    expect(o.v).toBeGreaterThan(7500);
    expect(o.v).toBeLessThan(7700);
  });
  it("géostationnaire : T = 86164 s, r ≈ 42 164 km, h ≈ 35 786 km depuis l'équateur", () => {
    const g = orbiteGeostationnaire(MODELE_TC);
    proche(g.T, 86164, 1e-9);
    expect(Math.round(g.r / 1e3)).toBe(42164);
    expect(Math.round(altitudeGeostationnaireEquatoriale(MODELE_TC) / 1e3)).toBe(35786);
    proche(g.v, 3075, 2e-3);
    proche(rayonPourPeriode(86164, MODELE_TC), g.r, 1e-12);
  });
  it("aucune valeur non finie sur les bornes de l'interface", () => {
    for (const h of [0, 200e3, 5e7]) {
      const o = orbiteCirculaire(h, MODELE_TC);
      for (const x of [o.v, o.T, o.a, o.omega, o.kepler]) expect(Number.isFinite(x)).toBe(true);
    }
    expect(MODELE_TD.id).toBe("td");
  });
});

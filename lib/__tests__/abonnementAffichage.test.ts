import { describe, expect, it } from "vitest";

import { etatAbonnement, expireBientot, formaterDateFr, joursAvantEcheance, libelleJoursRestants, masquerCode } from "@/lib/abonnementAffichage";

describe("affichage de l'abonnement", () => {
  const midi = new Date("2026-10-20T12:00:00");

  it("compte les jours pleins avant l'échéance", () => {
    expect(joursAvantEcheance("2026-10-25", midi)).toBe(5);
    expect(joursAvantEcheance("2026-10-20", midi)).toBe(0);
    expect(joursAvantEcheance("2026-10-18", midi)).toBe(-2);
  });

  it("signale une expiration proche à partir de 5 jours", () => {
    expect(expireBientot("2026-10-25", midi)).toBe(true);
    expect(expireBientot("2026-10-26", midi)).toBe(false);
  });

  it("formate la date en français", () => {
    expect(formaterDateFr("2026-10-25")).toMatch(/25 octobre 2026/);
  });

  it('déduit l\'état de l\'abonnement des données réelles', () => {
    expect(etatAbonnement(true, '2026-10-25')).toBe('actif');
    expect(etatAbonnement(false, '2026-09-01')).toBe('expire');
    expect(etatAbonnement(false, null)).toBe('aucun');
    expect(etatAbonnement(true, null)).toBe('aucun');
  });

  it('formule les jours restants', () => {
    expect(libelleJoursRestants(12)).toBe('12 jours restants');
    expect(libelleJoursRestants(1)).toBe('1 jour restant');
    expect(libelleJoursRestants(0)).toBe('dernier jour');
  });

  it('masque le code d\'une carte sans modifier la donnée', () => {
    expect(masquerCode('FH-AB12-CD34-EF56')).toBe('FH-••••-••••-EF56');
    expect(masquerCode('AB12CD34EF56')).toBe('••••••••EF56');
    expect(masquerCode('AB')).toBe('AB');
  });
});

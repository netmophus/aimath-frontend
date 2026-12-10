import { describe, expect, it } from "vitest";

import { expireBientot, formaterDateFr, joursAvantEcheance } from "@/lib/abonnementAffichage";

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
});

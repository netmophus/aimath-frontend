import { describe, expect, it } from "vitest";

import { ecranPourErreurHttp, ecranPourEtat, libelleValidite } from "@/lib/paiementNita";

describe("écrans du paiement NITA", () => {
  it("n'affiche le succès que pour un paiement confirmé par le serveur", () => {
    expect(ecranPourEtat("confirme")).toBe("succes");
    for (const etat of ["en_attente", "echoue", "expire", "invalide"] as const) {
      expect(ecranPourEtat(etat)).not.toBe("succes");
    }
  });

  it("une référence générée reste en attente", () => {
    expect(ecranPourEtat("en_attente")).toBe("attente");
  });

  it("distingue échec, expiration et paiement invalidé", () => {
    expect(ecranPourEtat("echoue")).toBe("echoue");
    expect(ecranPourEtat("invalide")).toBe("echoue");
    expect(ecranPourEtat("annule")).toBe("choix");
    expect(ecranPourEtat("expire")).toBe("expire");
  });

  it("service désactivé (503) ou indisponible (autres erreurs)", () => {
    expect(ecranPourErreurHttp(503)).toBe("desactive");
    expect(ecranPourErreurHttp(502)).toBe("indisponible");
    expect(ecranPourErreurHttp(undefined)).toBe("indisponible");
  });

  it("formate la validité et tolère une date illisible", () => {
    expect(libelleValidite("2026-12-19T14:05:00Z")).toMatch(/^Valable jusqu'au \d{2}\/\d{2} à/);
    expect(libelleValidite("n'importe quoi")).toBe("");
    expect(libelleValidite(null)).toBe("");
  });
});

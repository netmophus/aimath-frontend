import { describe, expect, it } from "vitest";

import { estTitreDefi, separerRevelations } from "@/lib/lecon/revelations";

describe("séparation des indices et corrections", () => {
  const md = "Énoncé.\n\n1. Question\n\n#### Indice 1\n\nPense à Euclide.\n\n#### Indice 2\n\nDivise.\n\n#### Correction détaillée\n\n**Résolution.** ok\n\n```python\n#### Indice 9\n```\n";
  it("garde l'énoncé visible et sépare trois blocs", () => {
    const r = separerRevelations(md);
    expect(r.visible).toBe("Énoncé.\n\n1. Question");
    expect(r.blocs.map((b) => [b.titre, b.type])).toEqual([["Indice 1", "indice"], ["Indice 2", "indice"], ["Correction détaillée", "correction"]]);
    expect(r.blocs[2].contenu).toContain("#### Indice 9");
  });
  it("sans titre réservé : tout reste visible", () => {
    const r = separerRevelations("Texte\n\n#### Autre\n\nSuite");
    expect(r.blocs).toEqual([]);
    expect(r.visible).toContain("#### Autre");
  });
  it("reconnaît les titres de défi", () => {
    expect(estTitreDefi("Défi 3 — Les récipients")).toBe(true);
    expect(estTitreDefi("3.1 Définition")).toBe(false);
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ClassesCongruenceBloc from "@/components/ClassesCongruenceBloc";
import CyclesPuissancesBloc from "@/components/CyclesPuissancesBloc";
import DivisionEuclidienneBloc from "@/components/DivisionEuclidienneBloc";
import MultiplesDroiteBloc from "@/components/MultiplesDroiteBloc";
import TablesZnZBloc from "@/components/TablesZnZBloc";

const rendre = (Bloc: typeof MultiplesDroiteBloc, source: string) => renderToStaticMarkup(createElement(Bloc, { source }));

describe("rendu serveur des cinq blocs d'arithmétique", () => {
  it("division : -157 par -12 donne 14 et 11 ; b = 0 refusé", () => {
    const html = rendre(DivisionEuclidienneBloc, "a: -157\nb: -12");
    expect(html).toContain("Division euclidienne dans");
    expect(html).toContain("14");
    expect(html).not.toContain("non affichable");
    expect(rendre(DivisionEuclidienneBloc, "b: 0")).toContain("non affichable");
  });
  it("multiples : n négatif et comparaison", () => {
    expect(rendre(MultiplesDroiteBloc, "n: -4")).toContain("4ℤ");
    const html = rendre(MultiplesDroiteBloc, "compare: 3, 4, 6\nmin: -24\nmax: 24");
    expect(html).toContain("3ℤ ∩ 4ℤ ∩ 6ℤ");
    expect(rendre(MultiplesDroiteBloc, "n: 0")).toContain("non affichable");
  });
  it("classes, cycles et tables : rendu par défaut et erreurs", () => {
    expect(rendre(ClassesCongruenceBloc, "")).toContain("Classes de congruence");
    expect(rendre(ClassesCongruenceBloc, "modulo: 1")).toContain("non affichable");
    const cycles = rendre(CyclesPuissancesBloc, "base: -3\nmodulo: 10");
    expect(cycles).toContain("période");
    expect(cycles).toContain("2025");
    const tables = rendre(TablesZnZBloc, "modulo: 6");
    expect(tables).toContain("Tables de");
    expect(tables).toContain("Diviseurs de zéro");
    expect(rendre(TablesZnZBloc, "modulo: 13")).toContain("non affichable");
  });
});

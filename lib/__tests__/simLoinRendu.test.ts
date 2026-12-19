import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import CesarChiffrementBloc from "@/components/CesarChiffrementBloc";
import CleControleBloc from "@/components/CleControleBloc";
import ConvertisseurBasesBloc from "@/components/ConvertisseurBasesBloc";
import ExpModulaireBloc from "@/components/ExpModulaireBloc";

const rendre = (Bloc: typeof CesarChiffrementBloc, source: string) => renderToStaticMarkup(createElement(Bloc, { source }));

describe("rendu serveur des quatre blocs de « Pour aller plus loin »", () => {
  it("cesar : défaut, déchiffrement et erreurs", () => {
    const html = rendre(CesarChiffrementBloc, "");
    expect(html).toContain("Chiffrement de César");
    expect(html).toContain("ERQMRXU QLJHU");
    expect(html).toContain("Tester les 26 décalages");
    expect(html).not.toContain("non affichable");
    expect(rendre(CesarChiffrementBloc, "message: ERQMRXU\nmode: dechiffrer")).toContain("BONJOUR");
    expect(rendre(CesarChiffrementBloc, "decalage: 30")).toContain("non affichable");
    expect(rendre(CesarChiffrementBloc, "mode: x")).toContain("non affichable");
  });
  it("bases : 45 décimal, dépassement et erreurs", () => {
    const html = rendre(ConvertisseurBasesBloc, "");
    expect(html).toContain("101101");
    expect(html).toContain("2D");
    expect(html).toContain("0010");
    expect(html).not.toContain("Dépassement");
    expect(rendre(ConvertisseurBasesBloc, "valeur: 300\nbits: 8")).toContain("Dépassement de capacité");
    expect(rendre(ConvertisseurBasesBloc, "valeur: FF\nbase: 16")).toContain("255");
    expect(rendre(ConvertisseurBasesBloc, "valeur: 12\nbase: 2")).toContain("non affichable");
  });
  it("cle : badges, valeurs de référence et erreurs", () => {
    const ean = rendre(CleControleBloc, "");
    expect(ean).toContain("Algorithme normalisé");
    expect(ean).toContain("4006381333931");
    expect(rendre(CleControleBloc, "type: luhn\nverifier: 79927398713")).toContain("Nombre valide");
    expect(rendre(CleControleBloc, "type: luhn\nverifier: 79927398710")).toContain("Nombre invalide");
    const ped = rendre(CleControleBloc, "type: pedagogique");
    expect(ped).toContain("Exemple pédagogique, non normalisé");
    expect(ped).not.toContain("Algorithme normalisé");
    expect(rendre(CleControleBloc, "nombre: 123")).toContain("non affichable");
  });
  it("expmod : défaut, derniers chiffres et erreurs", () => {
    const html = rendre(ExpModulaireBloc, "");
    expect(html).toContain("Exponentiation modulaire");
    expect(html).toContain("derniers chiffres");
    expect(html).toContain("11111101010");
    expect(rendre(ExpModulaireBloc, "base: 2\nexposant: 10\nmodulo: 1000")).toContain("1024");
    expect(rendre(ExpModulaireBloc, "modulo: 1")).toContain("non affichable");
    expect(rendre(ExpModulaireBloc, "exposant: abc")).toContain("non affichable");
  });
});

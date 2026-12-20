import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";

import { EXPERIENCES, IDS_EXPERIENCES, IDS_LECON_16, LaboArithSyntaxeError, parserBlocLaboArith, contientLaboArith } from "@/lib/laboArith";
import { remarkLaboArith } from "@/lib/remarkLaboArith";
import { CHARGEURS } from "@/components/labo-arith/panneaux";
import LaboArith from "@/components/labo-arith/LaboArith";
import LaboArithBloc from "@/components/labo-arith/LaboArithBloc";

const brut = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#x27;|&#39;/g, " ").replace(/\s+/g, " ");

describe("analyseur du bloc labo-arith", () => {
  it("valeurs par défaut : droite et douze expériences", () => {
    const d = parserBlocLaboArith("");
    expect(d.onglet).toBe("droite");
    expect(d.onglets).toEqual(IDS_LECON_16);
    expect(d.exemple).toBeUndefined();
  });
  it("les douze expériences attendues, dans l'ordre", () => {
    expect(EXPERIENCES.map((e) => e.id).slice(0, 12)).toEqual(["droite", "multiples", "diviseurs", "sousgroupes", "division", "binaire", "addbin", "horloge", "congruences", "classes", "cycles", "tables"]);
  });
  it("onglet, onglets et exemple", () => {
    expect(parserBlocLaboArith("onglet: horloge")).toMatchObject({ onglet: "horloge" });
    expect(parserBlocLaboArith("onglets: cycles, tables").onglet).toBe("cycles");
    expect(parserBlocLaboArith("onglet: tables\nonglets: cycles, tables\nexemple: z6")).toEqual({ onglet: "tables", onglets: ["cycles", "tables"], exemple: "z6" });
  });
  it("erreurs en français", () => {
    expect(() => parserBlocLaboArith("onglet: inconnu")).toThrow(LaboArithSyntaxeError);
    expect(() => parserBlocLaboArith("onglet: inconnu")).toThrow(/Expérience inconnue/);
    expect(() => parserBlocLaboArith("couleur: bleu")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboArith("onglet: droite\nonglet: tables")).toThrow(/répétée/);
    expect(() => parserBlocLaboArith("onglets: droite, droite")).toThrow(/répétée/);
    expect(() => parserBlocLaboArith("onglets: droite,")).toThrow(/vide/);
    expect(() => parserBlocLaboArith("onglet: tables\nonglets: droite, cycles")).toThrow(/ne figure pas/);
    expect(() => parserBlocLaboArith("exemple:")).toThrow(/vide/);
    expect(() => parserBlocLaboArith("exemple: A B")).toThrow(/invalide/);
    expect(() => parserBlocLaboArith("n'importe quoi")).toThrow(/Ligne invalide/);
  });
  it("détecte un bloc existant", () => {
    expect(contientLaboArith("x\n```labo-arith\n```")).toBe(true);
    expect(contientLaboArith("```pgcd\n```")).toBe(false);
  });
});

describe("plugin remark", () => {
  it("transforme le bloc en figure", () => {
    const arbre = unified().use(remarkParse).parse("```labo-arith\nonglet: tables\n```");
    remarkLaboArith()(arbre as never);
    const noeud = arbre.children[0] as unknown as { data: { hName: string; hProperties: Record<string, string> } };
    expect(noeud.data.hName).toBe("figure");
    expect(noeud.data.hProperties["data-laboarith-source"]).toBe("onglet: tables");
  });
});

describe("registre et rendu serveur", () => {
  it("un chargeur pour chaque expérience", () => {
    for (const id of IDS_EXPERIENCES) expect(typeof CHARGEURS[id]).toBe("function");
    expect(Object.keys(CHARGEURS).sort()).toEqual([...IDS_EXPERIENCES].sort());
  });
  it("chaque panneau se charge et se rend sans planter, avec titre, observation et quatre modes", async () => {
    for (const id of IDS_EXPERIENCES) {
      const mod = await CHARGEURS[id]();
      const html = renderToString(createElement(mod.default, {}));
      expect(brut(html)).toContain("Ce que tu vas observer");
      for (const m of ["Découvrir", "Manipuler"]) expect(brut(html)).toContain(m);
    }
  }, 60000);
  it("le cadre affiche le menu groupé et un seul panneau", async () => {
    const donnees = parserBlocLaboArith("");
    renderToString(createElement(LaboArith, { data: donnees }));
    await new Promise((r) => setTimeout(r, 50));
    const html = renderToString(createElement(LaboArith, { data: donnees }));
    const t = brut(html);
    for (const e of EXPERIENCES.filter((x) => IDS_LECON_16.includes(x.id))) expect(t).toContain(e.libelle);
    for (const g of ["Nombres et multiples", "Division", "Numération", "Congruences", "Structures"]) expect(t).toContain(g);
    expect(t).toContain("Expérience :");
    expect(html.match(/Ce que tu vas observer : /g)?.length).toBe(1);
    expect(t).toContain("Droite graduée");
  });
  it("le cadre respecte onglet et onglets", async () => {
    const donnees = parserBlocLaboArith("onglet: tables\nonglets: tables, cycles");
    renderToString(createElement(LaboArith, { data: donnees }));
    await new Promise((r) => setTimeout(r, 50));
    const html = renderToString(createElement(LaboArith, { data: donnees }));
    expect(brut(html)).toContain("Tables de ℤ/nℤ");
    expect(brut(html)).not.toContain("Division euclidienne");
  });
  it("le pont Markdown affiche un encadré d'erreur", () => {
    const html = renderToString(createElement(LaboArithBloc, { source: "onglet: zzz" }));
    expect(brut(html)).toContain("non affichable");
    expect(brut(html)).toContain("Expérience inconnue");
  });
});

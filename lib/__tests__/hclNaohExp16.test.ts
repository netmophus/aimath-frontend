import { describe, expect, it } from "vitest";
import def from "@/components/labo-hcl-naoh/exp/Exp16";
import { DEFAUT16, alertes16, analyser16, f2, fSigne, nettoyer16, type E16 } from "@/components/labo-hcl-naoh/exp/16/calcul";
import { verifierChoix, verifierNombre, verifierEtat } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { parcourirDefis, verifierStructure, verifierTexte } from "./hclNaohCommun";

const e = (p: Partial<E16>): E16 => ({ ...DEFAUT16, ...p });
const proche = (a: number, b: number, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(d);

describe("Exp 16 : calculs (valeurs recalculées à la main)", () => {
  it("HCl 1e-2 divisé par 10 : pH 2 puis 3", () => {
    const a = analyser16(e({ s: "HCl", C1: 1e-2, F: 10 }));
    proche(a.C2, 1e-3);
    proche(a.pH1, 2);
    proche(a.pH2, 3);
    proche(a.delta, 1);
  });
  it("NaOH 1e-2 / 100 à 25 °C : pH 12 puis 10", () => {
    const a = analyser16(e({ s: "NaOH", C1: 1e-2, F: 100 }));
    proche(a.pH1, 12);
    proche(a.pH2, 10);
    proche(a.delta, -2);
  });
  it("NaOH à 60 °C et à 0 °C : pKe 13 et 15", () => {
    proche(analyser16(e({ s: "NaOH", C1: 1e-2, F: 10, T: 60 })).pH1, 11);
    proche(analyser16(e({ s: "NaOH", C1: 1e-2, F: 10, T: 60 })).pH2, 10);
    proche(analyser16(e({ s: "NaOH", C1: 1e-2, F: 10, T: 0 })).pH1, 13);
    proche(analyser16(e({ s: "NaOH", C1: 1e-2, F: 10, T: 0 })).neutre, 7.5);
    proche(analyser16(e({ s: "NaOH", C1: 1e-2, F: 10, T: 60 })).neutre, 6.5);
  });
  it("facteurs prévus : 2, 5, 10, 20, 100, 1000", () => {
    for (const F of [2, 5, 10, 20, 100, 1000]) {
      const h = analyser16(e({ s: "HCl", C1: 1e-1, F }));
      proche(h.delta, Math.log10(F));
      proche(analyser16(e({ s: "NaOH", C1: 1e-1, F })).delta, -Math.log10(F));
    }
    proche(analyser16(e({ s: "HCl", C1: 1e-1, F: 2 })).delta, 0.30103, 1e-5);
  });
  it("minoritaires jamais nuls : Ke/C", () => {
    const a = analyser16(e({ s: "HCl", C1: 1e-2, F: 10 }));
    proche(a.mino1, 1e-12, 1e-24);
    proche(a.mino2, 1e-11, 1e-23);
    expect(analyser16(e({ s: "NaOH", C1: 1e-3, F: 1 })).mino1).toBeCloseTo(1e-11, 20);
  });
  it("dilution extrême : relation fausse (pH 8), référence ≈ 6,98, jamais basique", () => {
    const a = analyser16(e({ s: "HCl", C1: 1e-6, F: 100 }));
    proche(a.pH2, 8);
    expect(a.mauvaisCote).toBe(true);
    // [H3O+] = (1e-8 + sqrt(1e-16 + 4e-14)) / 2
    const h = (1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2;
    proche(a.ref2.pH, -Math.log10(h), 1e-9);
    expect(a.ref2.pH).toBeGreaterThan(6.97);
    expect(a.ref2.pH).toBeLessThan(6.99);
    expect(alertes16(a).join(" ")).toContain("reste acide");
    const b = analyser16(e({ s: "NaOH", C1: 1e-6, F: 100 }));
    expect(b.mauvaisCote).toBe(true);
    expect(b.ref2.pH).toBeGreaterThan(7);
    expect(alertes16(b).join(" ")).toContain("reste basique");
  });
  it("dans le domaine : aucune alerte ; hors domaine : alerte", () => {
    expect(alertes16(analyser16(e({ s: "HCl", C1: 1e-2, F: 10 })))).toHaveLength(0);
    expect(alertes16(analyser16(e({ s: "HCl", C1: 1e-5, F: 100 }))).length).toBeGreaterThan(0);
  });
  it("entrées invalides : jamais NaN ni Infinity", () => {
    const mauvais: Array<Partial<E16>> = [
      { F: 0 }, { F: -3 }, { F: Number.NaN }, { F: Infinity }, { C1: 0 }, { C1: -1 }, { C1: Number.NaN }, { C1: Infinity }, { T: 37 }, { T: Number.NaN }, { F: 1e12 }, { s: "x" as never },
    ];
    for (const m of mauvais) {
      const a = analyser16(e(m));
      for (const v of [a.C1, a.C2, a.F, a.pH1, a.pH2, a.delta, a.mino1, a.mino2, a.ref1.pH, a.ref2.pH, a.neutre]) expect(Number.isFinite(v)).toBe(true);
      expect(a.F).toBeGreaterThanOrEqual(1);
      alertes16(a).forEach((t) => verifierTexte(t, "alerte"));
    }
    expect(nettoyer16(e({ F: 0.5 })).F).toBe(1);
    expect(nettoyer16(e({ T: 30 })).T).toBe(25);
  });
  it("mise en forme : virgule, jamais −0,00", () => {
    expect(f2(2)).toBe("2,00");
    expect(f2(-0.001)).toBe("0,00");
    expect(fSigne(1)).toBe("+1,00");
    expect(fSigne(-2)).toBe("−2,00");
    expect(fSigne(0)).toBe("0,00");
  });
});

describe("Exp 16 : structure, étapes, guidées", () => {
  it("structure et textes", () => verifierStructure(def, 16));
  it("étapes : valeurs citées cohérentes", () => {
    const a = (k: number) => analyser16({ ...def.defaut, ...def.etapes[k].etat });
    proche(a(0).pH1, 2);
    proche(a(1).pH2, 3);
    proche(a(3).pH2, 4);
    proche(a(4).pH1, 12);
    proche(a(4).pH2, 11);
    proche(a(5).pH2, 10);
    proche(a(6).pH2, 8);
    expect(f2(a(6).ref2.pH)).toBe("6,98");
    expect(def.etapes[6].resultat).toContain("6{,}98");
    expect(a(7).ref2.pH).toBeLessThan(7);
  });
  it("guidées : manipulee faux au départ, vrai après la manipulation ; prédictions vérifiées", () => {
    const [g1, g2, g3, g4] = def.guidees;
    const dep = (g: (typeof def.guidees)[number]) => ({ ...def.defaut, ...g.depart });
    expect(g1.manipulee!(dep(g1))).toBe(false);
    expect(g1.manipulee!({ ...dep(g1), F: 10 })).toBe(true);
    expect(g2.manipulee!(dep(g2))).toBe(false);
    expect(g2.manipulee!({ ...dep(g2), F: 100 })).toBe(true);
    expect(g3.manipulee!(dep(g3))).toBe(false);
    expect(g3.manipulee!({ ...dep(g3), C1: 1e-4 })).toBe(false);
    expect(g3.manipulee!({ ...dep(g3), F: 10 })).toBe(false);
    expect(g3.manipulee!({ ...dep(g3), C1: 1e-4, F: 10 })).toBe(true);
    // à l'ouverture, aucune variation de pH n'est affichée (F = 1) : la réponse « la même » n'est pas visible
    proche(analyser16(dep(g3)).delta, 0);
    expect(g4.manipulee!(dep(g4))).toBe(false);
    expect(g4.manipulee!({ ...dep(g4), F: 100 })).toBe(true);
    proche(analyser16({ ...dep(g1), F: 10 }).delta, 1);
    expect(g1.prediction.choix[g1.prediction.bonne]).toContain("plus grand");
    proche(analyser16({ ...dep(g2), F: 100 }).delta, -2);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("plus petit de 2");
    proche(analyser16({ ...dep(g3), C1: 1e-4, F: 10 }).delta, 1);
    expect(g3.prediction.choix[g3.prediction.bonne]).toBe("la même");
    for (const g of def.guidees) expect(analyser16(dep(g)).delta).toBeCloseTo(0, 9);
    expect(g4.prediction.choix[g4.prediction.bonne]).toContain("reste acide");
    expect(g1.observation({ ...dep(g1), F: 10 })).toContain("pH₂ ≈ 3,00");
    expect(g2.observation({ ...dep(g2), F: 100 })).toContain("pH₂ ≈ 10,00");
    expect(g4.observation({ ...dep(g4), F: 100 })).toContain("6,98");
  });
  it("exemples : états valides", () => {
    expect((def.exemples ?? []).length).toBeGreaterThanOrEqual(6);
    for (const x of def.exemples ?? []) {
      const a = analyser16({ ...def.defaut, ...x.etat });
      expect(Number.isFinite(a.pH2)).toBe(true);
    }
  });
});

const decimal = (x: number) => String(x).replace(".", ",");
const formes = (x: number): string[] => {
  const [m, ex] = x.toExponential(6).split("e");
  return [decimal(x), String(x), `${decimal(Number(m))}e${ex}`, `${Number(m)}×10^${ex}`];
};

describe("Exp 16 : défis sur 120 graines", () => {
  it("réponses attendues correctes, fausses refusées, formes équivalentes", () => {
    parcourirDefis(def, (d, rang) => {
      if (d.saisie === "nombre") {
        const att = d.nombre!.attendu;
        for (const f of formes(att)) expect(verifierNombre(d, f).etat, `${d.id} ${f}`).toBe("juste");
        expect(verifierNombre(d, decimal(att * 1.5 + 1)).etat).toBe("faux");
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
        expect(verifierNombre(d, "").etat).toBe("invalide");
      } else if (d.saisie === "choix") {
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        expect(verifierChoix(d, (d.choix!.bonne + 1) % d.choix!.options.length).etat).toBe("faux");
        expect(verifierChoix(d, null).etat).toBe("invalide");
      } else {
        const depart = { ...def.defaut, ...d.etat!.depart };
        expect(verifierEtat(d, depart).etat).toBe("faux");
        // règle F = 10^k trouvé dans l'énoncé
        const reglages = [10, 100, 1000].map((F) => ({ ...depart, F }));
        expect(reglages.filter((r) => d.etat!.cible(r)).length).toBe(1);
        expect(verifierEtat(d, reglages.find((r) => d.etat!.cible(r))!).etat).toBe("juste");
      }
      expect(rang).toBeLessThan(def.defis.length);
    });
  });
  it("tirages renouvelables : au moins 8 variantes pour d1, d3, d6", () => {
    for (const i of [0, 2, 5]) {
      const v = new Set(Array.from({ length: 120 }, (_, g) => JSON.stringify(def.defis[i].tirer(creerRng(g * 7919 + i)).donnees)));
      expect(v.size, `défi ${i + 1}`).toBeGreaterThanOrEqual(8);
      expect(JSON.stringify(def.defis[i].tirer(creerRng(3 * 7919 + i)).donnees)).not.toBe(JSON.stringify(def.defis[i].tirer(creerRng(17 * 7919 + i)).donnees));
    }
  });
  it("valeurs recalculées indépendamment", () => {
    let vus = 0;
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[1].tirer(creerRng(g));
      const m = /C_1=(\d)\{,\}(\d)\\times10\^\{(-?\d+)\}/.exec(d.donnees[0])!;
      const c1 = Number(`${m[1]}.${m[2]}e${m[3]}`);
      const F = Number(/F=(\d+)/.exec(d.donnees[1])![1]);
      const nom = d.donnees[0].includes("HCl") ? "HCl" : "NaOH";
      const C2 = (Number.isFinite(c1) ? c1 : NaN) / F;
      if (!Number.isFinite(C2)) continue;
      const pH = nom === "HCl" ? -Math.log10(C2) : 14 + Math.log10(C2);
      proche(d.nombre!.attendu, pH, 1e-9);
      expect(C2).toBeGreaterThanOrEqual(1e-5 - 1e-12);
      vus++;
    }
    expect(vus).toBeGreaterThan(50);
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[4].tirer(creerRng(g));
      const V2 = Number(/V_2=(\d+)/.exec(d.donnees[2])![1]);
      const k = Number(/\\log F=(\d)/.exec(d.indices[2])![1]);
      proche(d.nombre!.attendu, V2 / 10 ** k, 1e-9);
    }
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[3].tirer(creerRng(g));
      expect(d.choix!.options[d.choix!.bonne]).toContain("reste");
      expect(d.donnees[1]).toMatch(/F=/);
    }
  });
});

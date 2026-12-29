import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp11";
import { bornerLogC, calculer11, classerPH, phCourbe, temperatureSure, texConc } from "@/components/labo-hcl-naoh/exp/11/modele";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(Math.abs(b), 1e-300));
const nb = (t: string) => Number(t.replace("{,}", "."));
const base = def.defaut;
const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };

describe("Exp11 : courbes du pH et température", () => {
  it("structure", () => {
    verifierStructure(def, 11);
    expect(def.famille).toBe("ph");
    expect(def.objectifs).toEqual([3, 5]);
    expect(def.defis.length).toBe(7);
  });

  it("valeurs littérales des courbes", () => {
    proche(phCourbe("HCl", 25, -3), 3);
    proche(phCourbe("HCl", 0, -3), 3);
    proche(phCourbe("HCl", 60, -3), 3);
    proche(phCourbe("NaOH", 25, -3), 11);
    proche(phCourbe("NaOH", 0, -3), 12);
    proche(phCourbe("NaOH", 60, -3), 10);
    proche(phCourbe("NaOH", 60, -2), 11);
    proche(phCourbe("NaOH", 60, -6), 7);
    proche(phCourbe("NaOH", 0, -1), 14);
    proche(phCourbe("HCl", 25, -1), 1);
  });

  it("pH de neutralité, Ke et pKe", () => {
    for (const [T, n, ke] of [[0, 7.5, 1e-15], [25, 7, 1e-14], [60, 6.5, 1e-13]] as const) {
      const c = calculer11({ ...base, T });
      proche(c.neutre, n);
      proche(c.Ke, ke);
      expect(c.pKe).toBe(PKE[T]);
    }
    expect(classerPH(7, 60)).toBe("basique");
    expect(classerPH(7, 0)).toBe("acide");
    expect(classerPH(7, 25)).toBe("neutre");
    expect(classerPH(6.5, 60)).toBe("neutre");
    expect(classerPH(7.5, 0)).toBe("neutre");
  });

  it("validité et modèle de référence recalculés", () => {
    const c = calculer11({ ...base, logC: -7 });
    // [OH⁻] = (1e-7 + √(1e-14 + 4e-14)) / 2 = 1,618034e-7 ; [H₃O⁺] = 1e-14 / 1,618034e-7
    proche(c.ohRef, 1.618034e-7, 1e-6);
    proche(c.h3oRef, 6.18034e-8, 1e-6);
    proche(c.pHRef, 7.20898, 1e-4);
    expect(c.position).toBe("trop-diluee");
    expect(c.fiable).toBe(false);
    expect(c.avertissement).toMatch(/inférieure à/);
    const h = calculer11({ ...base, s: "HCl", logC: -7 });
    proche(h.pHRef, 6.79102, 1e-4);
    const dom = calculer11({ ...base, logC: -3 });
    expect(dom.fiable).toBe(true);
    expect(dom.avertissement).toBeNull();
    expect(Math.abs(dom.ecart)).toBeLessThan(1e-6);
    // 60 °C, C = 1e-6 : [OH⁻] = (1e-6 + √(1e-12 + 4e-13)) / 2 = 1,091608e-6 ; pH = 7,03812
    const t60 = calculer11({ ...base, T: 60, logC: -6 });
    proche(t60.pHRef, 7.03812, 1e-4);
    proche(t60.pHProg, 7);
    expect(t60.nature).toBe("basique");
    expect(t60.comparaison).toBe("supérieur");
    expect(calculer11({ ...base, s: "HCl", T: 25, logC: -3 }).nature).toBe("acide");
  });

  it("entrées invalides : jamais NaN ni Infinity", () => {
    expect(temperatureSure(37)).toBe(25);
    expect(temperatureSure(NaN)).toBe(25);
    expect(bornerLogC(NaN)).toBe(-3);
    expect(bornerLogC(-50)).toBe(-8);
    expect(bornerLogC(10)).toBe(0);
    for (const logC of [NaN, Infinity, -Infinity, -100, 5]) {
      for (const s of ["HCl", "NaOH"] as const) {
        const c = calculer11({ ...base, s, logC, T: 37 as 25 });
        for (const v of [c.C, c.logC, c.pHProg, c.pHRef, c.ecart, c.h3oRef, c.ohRef]) expect(Number.isFinite(v)).toBe(true);
        expect(c.T).toBe(25);
      }
    }
    expect(texConc(NaN)).not.toMatch(/NaN|Infinity/);
  });

  it("étapes et guidées", () => {
    const et = def.etapes.map((x) => ({ ...def.defaut, ...x.etat }));
    expect(et.length).toBe(7);
    proche(phCourbe(et[0].s, et[0].T, et[0].logC), 3);
    proche(phCourbe(et[1].s, et[1].T, et[1].logC), 11);
    proche(phCourbe(et[2].s, et[2].T, et[2].logC), 12);
    proche(phCourbe(et[3].s, et[3].T, et[3].logC), 10);
    expect(et[4].toutesT).toBe(true);
    proche(phCourbe(et[5].s, et[5].T, et[5].logC), 7);
    expect(et[6].reference).toBe(true);
    const g = def.guidees;
    expect(g.length).toBe(4);
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$\\mathrm{pH}\\approx11$");
    expect(g[0].manipulee!({ ...base, s: "NaOH", T: 60, logC: -2 })).toBe(true);
    expect(g[0].manipulee!({ ...base, s: "NaOH", T: 25, logC: -2 })).toBe(false);
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("Il reste égal à $3$.");
    expect(g[1].manipulee!({ ...base, s: "HCl", T: 0, logC: -3 })).toBe(true);
    expect(g[1].manipulee!({ ...base, s: "HCl", T: 25, logC: -3 })).toBe(false);
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe("basique");
    expect(g[2].manipulee!({ ...base, s: "NaOH", T: 60, logC: -6 })).toBe(true);
    expect(g[3].prediction.choix[g[3].prediction.bonne]).toBe("Une valeur supérieure à $7$.");
    expect(g[3].manipulee!({ ...base, logC: -7, reference: true })).toBe(true);
    expect(g[3].manipulee!({ ...base, logC: -7, reference: false })).toBe(false);
    expect(g[0].observation({ ...base, s: "NaOH", T: 60, logC: -2 })).toContain("pH du programme ≈ 11");
    expect(g[0].observation({ ...base, s: "NaOH", T: 60, logC: -2 })).toContain("pH de neutralité = 6,5");
    expect(g[3].observation({ ...base, logC: -7, reference: true })).toContain("pH de référence ≈ 7,21");
    for (const x of g) expect(x.observation({ ...base, logC: NaN, T: 99 as 25 })).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("mode guidé et mode défi : le départ ne donne pas la réponse, le pH visé reste masqué", () => {
    const rendu = (partie: "Scene" | "Controles", e: object, mode: string) =>
      renderToStaticMarkup(createElement(def[partie] as never, { e, set: () => undefined, interactif: true, mode, reduit: true } as never)).replace(/<[^>]*>/g, " ");
    def.guidees.forEach((g) => expect(g.manipulee!({ ...base, ...g.depart }), g.id).toBe(false));
    // g1 : réponse 11 (NaOH, 60 °C, 10⁻² mol·L⁻¹) ; le départ est à 10⁻⁴ à 25 °C, donc pH 10
    const d1 = { ...base, ...def.guidees[0].depart };
    proche(phCourbe(d1.s, d1.T, d1.logC), 10);
    // g2 : réponse « reste égal à 3 » ; le départ est à pH 2
    const d2 = { ...base, ...def.guidees[1].depart };
    expect(d2.s).toBe("HCl");
    proche(phCourbe(d2.s, d2.T, d2.logC), 2);
    for (const g of def.guidees) {
      const dep = { ...base, ...g.depart };
      for (const mode of ["guidee", "defis"]) {
        for (const partie of ["Scene", "Controles"] as const) expect(rendu(partie, dep, mode)).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
    // défi : ni le point, ni le tableau de résultats, ni le graphique ne montrent le pH
    const dep = { ...base, s: "NaOH" as const, T: 25 as const, logC: -3 };
    expect(rendu("Scene", dep, "defis")).not.toMatch(/pH ≈ 11|Graphe/);
    expect(rendu("Scene", dep, "defis")).toMatch(/masqués/);
    expect(rendu("Controles", dep, "defis")).not.toMatch(/Résultats|pH du programme/);
    expect(rendu("Controles", dep, "explorer")).toMatch(/pH du programme/);
    // légende de HCl : préciser le modèle du programme
    expect(rendu("Scene", dep, "explorer")).toMatch(/dans le modèle du programme/);
  });

  it("défis : réponses recalculées sur 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      const don = d.donnees.join(" ");
      const mT = /(\d+)\\ \^\\circ\\mathrm\{C\}/.exec(don);
      const T = mT ? Number(mT[1]) : 25;
      if (rang === 0) {
        const attendu = PKE[T] / 2;
        expect(d.choix!.options[d.choix!.bonne]).toBe(`$\\mathrm{pH}=${String(attendu).replace(".", "{,}")}$`);
        expect(d.choix!.options.length).toBe(4);
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        expect(verifierChoix(d, (d.choix!.bonne + 1) % 4).etat).toBe("faux");
      } else if (rang === 1 || rang === 2) {
        const [, m, k] = /C=(\d)\\times10\^\{-(\d)\}/.exec(don)!.map(Number);
        const logC = Math.log10(m) - k;
        const attendu = rang === 1 ? PKE[T] + logC : -logC;
        proche(d.nombre!.attendu, attendu, 1e-9);
        for (const f of [String(attendu), String(attendu).replace(".", ","), attendu.toFixed(1), `${attendu.toFixed(2)}`.replace(".", ",")]) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(verifierNombre(d, String(attendu + 0.5)).etat).toBe("faux");
        expect(verifierNombre(d, String(attendu - 1)).etat).toBe("faux");
        const typique = rang === 1 ? -logC : PKE[T] + logC;
        expect(verifierNombre(d, String(typique)).message).toMatch(/relation/);
        expect(verifierNombre(d, "pH").etat).toBe("invalide");
        vus.add(`d${rang + 1}T${T}`);
      } else if (rang === 3) {
        const cible = nb(/pH visé : \$([\d{,}]+)\$/.exec(don)![1]);
        const logC = cible - PKE[T];
        const bon = { ...base, s: "NaOH" as const, T: T as 0, logC };
        expect(verifierEtat(d, bon).etat).toBe("juste");
        expect(verifierEtat(d, { ...bon, logC: logC + 0.5 }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, s: "HCl" }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, T: (T === 25 ? 60 : 25) as 0 }).etat).toBe("faux");
        // le soluté et la température sont imposés dès le départ ; seule log C reste à régler
        expect(d.etat!.depart).toMatchObject({ s: "NaOH", T });
        expect(verifierEtat(d, { ...bon, logC: logC + 0.05 }).etat).toBe("juste");
        expect(verifierEtat(d, { ...bon, logC: logC + 0.08 }).etat).toBe("faux");
        expect(logC).toBeGreaterThanOrEqual(-5);
        expect(logC).toBeLessThanOrEqual(-2);
      } else if (rang === 4) {
        const [t1, t2] = [...don.matchAll(/État \d : \$(\d+)\\ \^\\circ/g)].map((x) => Number(x[1]));
        const attendu = PKE[t2] - PKE[t1];
        expect(verifierNombre(d, String(attendu)).etat).toBe("juste");
        expect(verifierNombre(d, String(attendu).replace("-", "−")).etat).toBe("juste");
        expect(verifierNombre(d, String(-attendu)).etat).toBe("faux");
        expect(verifierNombre(d, String(-attendu)).message).toMatch(/signe/);
        vus.add(`d5:${t1}>${t2}`);
      } else if (rang === 5) {
        const ph = nb(/pH\}=([\d{,}]+)\$/.exec(don)![1]);
        const n = PKE[T] / 2;
        const bonne = ph < n ? 0 : ph === n ? 1 : 2;
        expect(d.choix!.options).toEqual(["acide", "neutre", "basique"]);
        expect(d.choix!.bonne).toBe(bonne);
        vus.add(`d6${bonne}`);
        if (T === 60 && ph === 7) vus.add("d6-7-a-60");
      } else {
        const logC = nb(/10\^\{([-\d{,}]+)\}/.exec(d.donnees[1])![1]);
        const bonne = logC >= -6 && logC <= -1 ? 0 : logC < -6 ? 1 : 2;
        expect(d.choix!.bonne).toBe(bonne);
        expect(verifierChoix(d, (bonne + 1) % 3).etat).toBe("faux");
        vus.add(`d7${bonne}`);
      }
    });
    for (const k of ["d60", "d61", "d62", "d70", "d71", "d72", "d5:25>60", "d5:60>0", "d2T0", "d2T25", "d2T60", "d3T0", "d6-7-a-60"]) expect(vus.has(k), k).toBe(true);
  });
});

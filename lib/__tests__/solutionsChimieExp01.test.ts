import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp01";
import { QUESTIONS_D1, AFFIRMATIONS_D3, DIRECTIONS_D3 } from "@/components/labo-solutions-chimie/exp/01/contenu";
import { directionDipole, geometrie, type E1 } from "@/components/labo-solutions-chimie/exp/01/Scene";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { ANGLE_HOH_DEGRES } from "@/lib/solutionsChimie/donnees";
import { parcourirDefis, verifierStructure, verifierTexte } from "./solutionsChimieFamille1Commun";

describe("Exp01 : molécule d'eau", () => {
  it("structure, étapes et guidées", () => {
    verifierStructure(def, 1);
    def.guidees.forEach((g) => {
      expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    });
    // Prédiction 1 : l'angle ne change pas ; la géométrie le confirme pour toute rotation.
    for (const a of [-180, -95, 0, 45, 130, 180]) {
      const { u1, u2 } = geometrie(a);
      const ang = (Math.acos(u1[0] * u2[0] + u1[1] * u2[1]) * 180) / Math.PI;
      expect(ang).toBeCloseTo(ANGLE_HOH_DEGRES, 6);
    }
    expect(def.guidees[0].prediction.choix[def.guidees[0].prediction.bonne]).toBe("Il reste le même");
    expect(def.guidees[1].prediction.choix[def.guidees[1].prediction.bonne]).toBe("L'atome d'oxygène");
    // Le dipôle total pointe vers le côté de O, soit l'opposé du milieu des H : à 0° vers le haut.
    const g0 = geometrie(0);
    expect(g0.b[1]).toBeCloseTo(1, 9);
    expect(directionDipole(0)).toBe("le haut");
    expect(directionDipole(90)).toBe("la droite");
    expect(directionDipole(-90)).toBe("la gauche");
    expect(directionDipole(180)).toBe("le bas");
    expect(directionDipole(33)).toMatch(/33°/);
  });

  it("observation sans NaN ni undefined pour des états extrêmes", () => {
    for (const angle of [-180, 0, 180, 35]) {
      for (const charges of [true, false]) {
        const e: E1 = { ...def.defaut, angle, charges, dipoles: charges };
        def.guidees.forEach((g, k) => verifierTexte(g.observation(e), `observation ${k} ${angle}`));
      }
    }
  });

  it("défis : textes, niveaux, indices et réponses correctes", () => {
    const vusQuestions = new Set<string>();
    const vusAffirmations = new Set<string>();
    const vuesDirections = new Set<string>();
    const types = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1.find((x) => d.consigne === x.q)!;
        expect(q).toBeTruthy();
        vusQuestions.add(q.cle);
        // bonne réponse établie par la connaissance du cours, indépendamment du générateur
        const attendues: Record<string, string> = { porte: "L'atome d'oxygène", liaisons: "2", forme: "Coudée (angle d'environ $104{,}5^\\circ$)", signeH: "$\\delta^+$ (positive)" };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        for (let k = 0; k < d.choix!.options.length; k++) if (k !== i) expect(verifierChoix(d, k).etat).toBe("faux");
      } else if (rang === 1) {
        let attendu: number;
        if (/charge partielle \(en \$e\$\)/.test(d.consigne)) {
          const x = Number(/\+(\d,\d)\\,e/.exec(d.donnees[0])![1].replace(",", "."));
          attendu = -(2 * x);
          types.add("charge");
        } else if (/liaisons/.test(d.consigne)) {
          const N = Number(/N = (\d+)/.exec(d.donnees[0])![1]);
          attendu = N * 2;
          types.add("liaisons");
        } else {
          attendu = 104.5 / 2;
          types.add("angle");
        }
        const brut = String(attendu).replace(".", ",");
        expect(verifierNombre(d, brut).etat, d.consigne).toBe("juste");
        expect(verifierNombre(d, String(attendu + 7)).etat).toBe("faux");
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
      } else if (d.saisie === "etat") {
        const dir = DIRECTIONS_D3.find((x) => d.consigne.includes(x.texte + "."))!;
        expect(dir).toBeTruthy();
        vuesDirections.add(dir.texte);
        const bon: E1 = { ...def.defaut, charges: true, dipoles: true, angle: dir.angle };
        expect(verifierEtat(d, bon).etat).toBe("juste");
        expect(verifierEtat(d, { ...bon, dipoles: false }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, angle: dir.angle + 40 }).etat).toBe("faux");
        expect(verifierEtat(d, { ...def.defaut, ...d.etat!.depart }).etat).toBe("faux");
        // le dipôle pointe réellement du côté indiqué : vérification géométrique
        const g = geometrie(dir.angle);
        const vers = [-g.b[0], -g.b[1]];
        const attenduVers: Record<string, [number, number]> = { "vers la droite": [1, 0], "vers la gauche": [-1, 0], "vers le bas": [0, 1] };
        if (attenduVers[dir.texte]) {
          expect(vers[0]).toBeCloseTo(attenduVers[dir.texte][0], 6);
          expect(vers[1]).toBeCloseTo(attenduVers[dir.texte][1], 6);
        }
        types.add("etat");
      } else {
        const a = AFFIRMATIONS_D3.find((x) => d.donnees[0].includes(x.texte))!;
        expect(a).toBeTruthy();
        vusAffirmations.add(a.cle);
        const vraies: Record<string, boolean> = { neutre: false, polaire: true, pivote: false, compense: true, entiere: false, lineaire: true };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        expect(d.choix!.options).toEqual(["Vraie", "Fausse"]);
        types.add("choix");
      }
    });
    expect(vusQuestions.size).toBe(QUESTIONS_D1.length);
    expect(vusAffirmations.size).toBe(AFFIRMATIONS_D3.length);
    expect(vuesDirections.size).toBe(DIRECTIONS_D3.length);
    expect([...types].sort()).toEqual(["angle", "charge", "choix", "etat", "liaisons"]);
  });
});

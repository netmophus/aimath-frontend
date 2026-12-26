import { describe, expect, it, vi } from "vitest";

import { alignes, barycentre, concoursTriangle, droite, egalPt, intersection, milieu, pp, pt } from "@/lib/barycentre29/moteur";
import { add, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E17");

describe("E17 : concours de droites", () => {
  it("exemples : G, pieds manquants, somme nulle", async () => {
    const { SPEC, analyserConcours } = await charger();
    const [def, med, neg, piedManquant, sommeNulle, aplati] = SPEC.exemples.map((e) => analyserConcours(e.p));
    expect(def.conf.concourantes).toBe(true);
    expect(med.conf.concourantes).toBe(true);
    expect(neg.conf.concourantes).toBe(true);
    expect(piedManquant.conf.pieds.D).toBeNull();
    expect(piedManquant.conf.G).not.toBeNull();
    expect(piedManquant.conf.concourantes).toBeNull();
    expect(piedManquant.reg[0]).toBeNull();
    expect(piedManquant.reg[1]).not.toBeNull();
    expect(estNul(sommeNulle.S)).toBe(true);
    expect(sommeNulle.conf.G).toBeNull();
    expect(sommeNulle.reg.every((r) => r === null)).toBe(true);
    expect(aplati.nonDegenere).toBe(false);
    // médianes : G est l'isobarycentre
    expect(egalPt(med.conf.G!, pt(q(2, 3), q(1, 3)))).toBe(true);
  });

  it("200 tirages : les trois droites passent par G (regroupement et intersection exacte)", async () => {
    const { analyserConcours } = await charger();
    const r = generateur(1717);
    let concours = 0;
    let sommeNulle = 0;
    let piedAbsent = 0;
    for (let i = 0; i < 200; i++) {
      const A = pt(entierEntre(r, -7, 7), entierEntre(r, -7, 7));
      const B = pt(entierEntre(r, -7, 7), entierEntre(r, -7, 7));
      const C = pt(entierEntre(r, -7, 7), entierEntre(r, -7, 7));
      const a = q(entierEntre(r, -4, 4), entierEntre(r, 1, 2));
      const b = q(entierEntre(r, -4, 4), entierEntre(r, 1, 2));
      const c = q(entierEntre(r, -4, 4), entierEntre(r, 1, 2));
      const p = { A, B, C, a, b, c };
      const an = analyserConcours(p);
      const S = add(add(a, b), c);
      const direct = barycentre([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b), pp("C", C.x, C.y, c)]);
      if (estNul(S)) {
        sommeNulle++;
        expect(an.conf.G).toBeNull();
        expect(an.conf.concourantes).toBeNull();
        continue;
      }
      expect(direct.type).toBe("unique");
      const G = an.conf.G!;
      expect(direct.type === "unique" && egalPt(direct.G, G)).toBe(true);
      an.reg.forEach((reg, k) => {
        const somme = [add(b, c), add(c, a), add(a, b)][k];
        if (estNul(somme)) {
          piedAbsent++;
          expect(reg).toBeNull();
          expect(an.pieds[k]).toBeNull();
        } else {
          expect(reg).not.toBeNull();
          expect(reg!.memeG).toBe(true);
          expect(egalPt(reg!.G, G)).toBe(true);
          expect(egalPt(reg!.pied, an.pieds[k]!)).toBe(true);
          // G, le sommet et le pied sont alignés : G est sur la droite
          expect(alignes(an.sommets[k], an.pieds[k]!, G)).toBe(true);
        }
      });
      if (an.conf.concourantes === true) {
        concours++;
        const [dA, dB, dC] = an.conf.droites;
        const i1 = intersection(dA, dB);
        if (i1.type === "point") {
          expect(egalPt(i1.M, G)).toBe(true);
          const i2 = intersection(dA, dC);
          if (i2.type === "point") expect(egalPt(i2.M, G)).toBe(true);
          else expect(i2.type).toBe("confondues");
        } else {
          // droites confondues (par exemple c = 0 : D = B et E = A, les deux droites sont (AB))
          expect(i1.type).toBe("confondues");
        }
      }
      expect(an.conf.concourantes).not.toBe(false);
    }
    expect(concours).toBeGreaterThan(80);
    expect(sommeNulle).toBeGreaterThan(0);
    expect(piedAbsent).toBeGreaterThan(0);
  });

  it("coefficients tous nuls ou pied confondu : jamais d'exception", async () => {
    const { analyserConcours } = await charger();
    const p = { A: pt(0, 0), B: pt(0, 0), C: pt(0, 0), a: q(0), b: q(0), c: q(0) };
    const an = analyserConcours(p);
    expect(an.conf.G).toBeNull();
    expect(an.conf.pieds.D).toBeNull();
    const m = analyserConcours({ ...p, A: pt(1, 1), B: pt(1, 1), a: q(1), b: q(1), c: q(1) });
    expect(m.conf.G).not.toBeNull();
    expect(droite(m.sommets[0], m.pieds[0]!)).not.toBeNull();
  });

  it("défi 4 : a = b + c rend G milieu de [AD] (200 graines)", async () => {
    const { SPEC } = await charger();
    for (let g = 1; g <= 200; g++) {
      const d = SPEC.defis[3](g);
      const m = /b=(\d+)\$ et \$c=(\d+)/.exec(d.enonce);
      expect(m).not.toBeNull();
      expect(d.solution).toBe(String(Number(m![1]) + Number(m![2])));
    }
    const c = concoursTriangle(pt(0, 0), pt(4, 0), pt(0, 4), q(2), q(1), q(1));
    expect(egalPt(c.G!, milieu(pt(0, 0), c.pieds.D!))).toBe(true);
  });

  it("la fiche est complète", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("concours");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
    expect(SPEC.exemples.length).toBeGreaterThanOrEqual(3);
  });
});

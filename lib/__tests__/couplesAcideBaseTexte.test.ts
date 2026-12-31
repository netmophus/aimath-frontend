/** Aucun fragment LaTeX ne doit apparaître hors d'une formule dans les textes affichés. */
import { describe, expect, it } from "vitest";

import { CHARGEURS } from "@/components/labo-couples-acide-base/chargeurs";
import { creerRng } from "@/lib/solutionsChimie/rng";

const horsFormule = (s: string) => s.replace(/\$[^$]*\$/g, "");
const BRUT = /\{,\}|\\[a-zA-Z]+|\$|NaN|undefined/;

function textes(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => textes(x, out));
  else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => { if (k !== "depart" && k !== "etat") textes(x, out); });
  return out;
}

describe("textes des 18 expériences", () => {
  for (let num = 1; num <= 18; num++) {
    it(`expérience ${num}`, async () => {
      const def = (await CHARGEURS[num]()).default;
      const tous = textes([def.etapes, def.guidees, def.hypotheses, def.avertissement]);
      for (const d of def.defis) for (let graine = 1; graine <= 80; graine++) textes(d.tirer(creerRng(graine)), tous);
      expect(tous.filter((s) => BRUT.test(horsFormule(s)))).toEqual([]);
    });
  }
});

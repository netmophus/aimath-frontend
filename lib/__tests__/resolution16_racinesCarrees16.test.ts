/**
 * Tests du module lib/resolution16/racinesCarrees16.ts (famille A : racines carrées dans ℂ).
 * Références recalculées par SymPy : script `c10/sympy/racinesCarrees16_sympy.py` (scratchpad du développement),
 * sortie figée dans fixtures16/racinesCarrees16.json.
 */
import { describe, expect, it } from "vitest";

import { cx, modC, sub, type Cx } from "@/lib/complexes";
import { lireComplexe } from "@/lib/complexesTex";
import {
  carreComplexe,
  casDeZ,
  comparerMethodes,
  diagnostiquerAutreRacine,
  diagnostiquerCarre,
  diagnostiquerCouple,
  diagnostiquerRacines,
  formePolaire,
  identification,
  racineParfaite,
  racinesDeZ,
  racinesTrigo,
  texDemi,
  texIdentification,
} from "@/lib/resolution16/racinesCarrees16";
import fixtures from "./fixtures16/racinesCarrees16.json";

const proche = (u: Cx, v: [number, number], tol = 1e-9) => modC(sub(u, cx(v[0], v[1]))) <= tol * Math.max(1, Math.hypot(v[0], v[1]));

describe("racinesDeZ : références SymPy", () => {
  for (const f of fixtures.racines) {
    it(`Z = ${f.A} + ${f.B}i`, () => {
      const r = racinesDeZ(f.A, f.B);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const att = f.racines as Array<[number, number]>;
      expect(r.unique).toBe(att.length === 1);
      const obtenues = r.unique ? [r.z1] : [r.z1, r.z2];
      for (const a of att) expect(obtenues.some((o) => proche(o, a, 1e-8))).toBe(true);
      expect(r.module).toBeCloseTo(f.module, 8);
      expect(r.verifie).toBe(true);
      // z1 : partie réelle > 0, ou nulle avec partie imaginaire > 0
      expect(r.z1.re > 0 || (r.z1.re === 0 && r.z1.im >= 0)).toBe(true);
    });
  }
  it("Z = 0 : racine unique 0, pas de NaN", () => {
    const r = racinesDeZ(0, 0);
    expect(r.ok && r.unique && r.z1.re === 0 && r.z1.im === 0 && r.cas === "nul").toBe(true);
  });
  it("refuse les valeurs infinies ou trop grandes", () => {
    expect(racinesDeZ(Infinity, 0).ok).toBe(false);
    expect(racinesDeZ(NaN, 1).ok).toBe(false);
    expect(racinesDeZ(2e6, 0).ok).toBe(false);
  });
  it("cas particuliers", () => {
    expect(casDeZ(3, 0)).toBe("reel-positif");
    expect(casDeZ(-3, 0)).toBe("reel-negatif");
    expect(casDeZ(0, 2)).toBe("imaginaire-pur");
    expect(casDeZ(1, 2)).toBe("quelconque");
    const r = racinesDeZ(-9, 0);
    expect(r.ok && r.z1.re === 0 && r.z1.im === 3).toBe(true);
    expect(r.ok && r.exact).toBe(true);
    const r2 = racinesDeZ(1, 1);
    expect(r2.ok && r2.exact).toBe(false);
  });
});

describe("carreComplexe", () => {
  for (const f of fixtures.carres) {
    it(`z = ${f.a} + ${f.b}i`, () => {
      const c = carreComplexe(cx(f.a, f.b));
      expect(c.carre.re).toBeCloseTo(f.carre[0], 10);
      expect(c.carre.im).toBeCloseTo(f.carre[1], 10);
      expect(c.module).toBeCloseTo(f.module, 10);
      expect(c.module2).toBeCloseTo(f.module * f.module, 9);
      expect(c.memeCarre).toBe(true);
      if (f.arg === null) {
        expect(c.argument).toBeNull();
        expect(c.argumentCarre).toBeNull();
        expect(c.nul).toBe(true);
      } else {
        expect(c.argument).toBeCloseTo(f.arg, 10);
        expect(c.argumentDouble).toBeCloseTo(2 * f.arg, 10);
        expect(c.argumentCarre!).toBeGreaterThan(-Math.PI);
        expect(c.argumentCarre!).toBeLessThanOrEqual(Math.PI + 1e-12);
      }
    });
  }
  it("l'argument de z² est celui de 2θ réduit : z = −1 + 0i (θ = π) donne z² = 1", () => {
    const c = carreComplexe(cx(-1, 0));
    expect(c.carre).toEqual({ re: 1, im: 0 });
    expect(c.argumentCarre).toBeCloseTo(0, 12);
    expect(c.tours).toBe(1);
  });
});

describe("identification algébrique", () => {
  it("3+4i : |Z| = 5 entier, x² = 4, y² = 1", () => {
    const id = identification(3, 4);
    expect(id.ok).toBe(true);
    if (!id.ok) return;
    expect(id.mEntier).toBe(5);
    expect(id.x2).toBeCloseTo(4, 12);
    expect(id.y2).toBeCloseTo(1, 12);
    expect(id.exact).toBe(true);
    expect(id.candidats.filter((c) => c.compatible)).toHaveLength(2);
    const t = texIdentification(id);
    expect(t.m).toBe("5");
    expect(t.x).toBe("2");
    expect(t.approche).toBe(false);
  });
  it("1+i : modules non carrés, valeurs approchées signalées", () => {
    const id = identification(1, 1);
    expect(id.ok).toBe(true);
    if (!id.ok) return;
    expect(id.mEntier).toBeNull();
    const t = texIdentification(id);
    expect(t.approche).toBe(true);
    expect(t.m).toBe("\\sqrt{2}");
    expect(t.x2).toContain("\\sqrt{2}");
    expect(id.xAbs).toBeCloseTo(Math.sqrt((Math.SQRT2 + 1) / 2), 12);
  });
  it("B < 0 : les couples compatibles ont un produit négatif", () => {
    const id = identification(5, -12);
    expect(id.ok).toBe(true);
    if (!id.ok) return;
    for (const c of id.candidats.filter((c) => c.compatible)) expect(c.x * c.y).toBeLessThan(0);
    expect(id.w1.im).toBeLessThan(0);
  });
  it("Z réel : une des deux inconnues est nulle ; Z = 0 : un seul candidat", () => {
    const a = identification(16, 0);
    expect(a.ok && a.xAbs === 4 && a.yAbs === 0).toBe(true);
    const b = identification(-9, 0);
    expect(b.ok && b.xAbs === 0 && b.yAbs === 3).toBe(true);
    const z = identification(0, 0);
    expect(z.ok && z.candidats.length === 1 && z.w1.re === 0).toBe(true);
  });
  it("racineParfaite et texDemi", () => {
    expect(racineParfaite(169)).toBe(13);
    expect(racineParfaite(2)).toBeNull();
    expect(racineParfaite(-4)).toBeNull();
    expect(texDemi(9)).toBe("9");
    expect(texDemi(0.5)).toBe("\\frac{1}{2}");
    expect(texDemi(-1.5)).toBe("-\\frac{3}{2}");
  });
  it("valeurs extrêmes : jamais de NaN", () => {
    const id = identification(1e6, -1e6);
    expect(id.ok).toBe(true);
    if (!id.ok) return;
    const t = texIdentification(id);
    for (const s of [t.m, t.x, t.y, t.x2, t.y2]) expect(s).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe("diagnostics d'erreurs de signe", () => {
  it("couple correct", () => {
    expect(diagnostiquerCouple(3, 4, 2, 1).code).toBe("ok");
    expect(diagnostiquerCouple(3, 4, -2, -1).ok).toBe(true);
  });
  it("B < 0 avec x et y de même signe : erreur de signe expliquée", () => {
    const d = diagnostiquerCouple(5, -12, 3, 2);
    expect(d.ok).toBe(false);
    expect(d.code).toBe("signe");
    expect(d.message).toContain("signes contraires");
  });
  it("B > 0 avec signes contraires", () => {
    const d = diagnostiquerCouple(5, 12, 3, -2);
    expect(d.code).toBe("signe");
    expect(d.message).toContain("de même signe");
  });
  it("x et y échangés", () => {
    expect(diagnostiquerCouple(5, 12, 2, 3).code).toBe("echange");
  });
  it("liste de racines : conjuguées = mauvais signes ; manque ; correcte", () => {
    const att = racinesDeZ(5, -12);
    expect(att.ok).toBe(true);
    expect(diagnostiquerRacines(5, -12, [cx(3, -2), cx(-3, 2)]).ok).toBe(true);
    const mauvais = diagnostiquerRacines(5, -12, [cx(3, 2), cx(-3, -2)]);
    expect(mauvais.ok).toBe(false);
    expect(mauvais.message).toContain("signe");
    expect(diagnostiquerRacines(5, -12, [cx(3, -2)]).message).toContain("seconde");
    expect(diagnostiquerRacines(5, -12, [cx(7, 1)]).ok).toBe(false);
    expect(diagnostiquerRacines(0, 0, [cx(0, 0)]).ok).toBe(true);
  });
});

describe("trigonométrique : références SymPy", () => {
  for (const f of fixtures.trig) {
    it(`r = ${f.r}, θ = ${f.theta.toFixed(4)}`, () => {
      const t = racinesTrigo(f.r, f.theta);
      expect(t.ok && !t.nul).toBe(true);
      if (!t.ok || t.nul) return;
      expect(proche(t.z1, f.z1 as [number, number], 1e-9)).toBe(true);
      expect(proche(t.Z, f.Z as [number, number], 1e-9)).toBe(true);
      // l'ensemble des racines ne dépend pas de la détermination de l'argument
      expect(t.memeEnsemble).toBe(true);
      expect(modC(sub(t.z2, cx(-t.z1.re, -t.z1.im)))).toBeLessThan(1e-12);
    });
  }
  it("Z = 0 : aucun argument, racine unique", () => {
    const t = racinesTrigo(0, 1.2);
    expect(t.ok && t.nul).toBe(true);
    expect(formePolaire(0, 0)).toBeNull();
  });
  it("refus : module négatif, infini, NaN, trop grand", () => {
    expect(racinesTrigo(-1, 0).ok).toBe(false);
    expect(racinesTrigo(Infinity, 0).ok).toBe(false);
    expect(racinesTrigo(1, NaN).ok).toBe(false);
    expect(racinesTrigo(3e6, 0).ok).toBe(false);
  });
  it("franchissement de π : θ = 181° échange z₁ et z₂ par rapport à θ = −179°", () => {
    const a = racinesTrigo(4, (181 * Math.PI) / 180);
    expect(a.ok && !a.nul).toBe(true);
    if (!a.ok || a.nul) return;
    expect(a.horsPrincipal).toBe(true);
    expect(a.thetaPrincipal).toBeCloseTo((-179 * Math.PI) / 180, 12);
    expect(modC(sub(a.z1, cx(-a.z1Principal.re, -a.z1Principal.im)))).toBeLessThan(1e-12);
    expect(a.z1.re).toBeLessThan(0);
    expect(a.z1Principal.re).toBeGreaterThan(0);
    expect(a.memeEnsemble).toBe(true);
  });
  it("θ = π exactement : racine ±i√r (pas de saut)", () => {
    const a = racinesTrigo(9, Math.PI);
    expect(a.ok && !a.nul && Math.abs(a.z1.im - 3) < 1e-12 && Math.abs(a.z1.re) < 1e-12).toBe(true);
  });
  it("les deux méthodes concordent pour des Z variés", () => {
    for (const [A, B] of [[3, 4], [-3, 4], [-5, -12], [1, 1], [-2, 0], [0, -2], [0, 0], [2, 0], [1e6, -1e6], [-1e-6, 1e-7]]) {
      const c = comparerMethodes(A, B);
      expect(c, `${A}+${B}i`).not.toBeNull();
      expect(c!.accord, `${A}+${B}i`).toBe(true);
    }
  });
});

describe("diagnostics de calcul", () => {
  const lu = (s: string) => {
    const l = lireComplexe(s);
    if (!l.ok) throw new Error(l.erreur);
    return l.valeur;
  };
  it("carré de 2+3i = −5+12i", () => {
    expect(diagnostiquerCarre(2, 3, lu("-5+12i")).ok).toBe(true);
    expect(diagnostiquerCarre(2, 3, lu("13+12i")).message).toContain("i^2=+1");
    expect(diagnostiquerCarre(2, 3, lu("-5+6i")).message).toContain("facteur 2");
    expect(diagnostiquerCarre(2, 3, lu("13")).message).toContain("module");
    expect(diagnostiquerCarre(2, 3, lu("1")).ok).toBe(false);
  });
  it("autre racine : opposé accepté, conjugué expliqué", () => {
    const w = cx(2, 1);
    expect(diagnostiquerAutreRacine(w, cx(-2, -1)).ok).toBe(true);
    expect(diagnostiquerAutreRacine(w, cx(2, -1)).message).toContain("conjugué");
    expect(diagnostiquerAutreRacine(w, cx(2, 1)).message).toContain("l'autre");
    expect(diagnostiquerAutreRacine(w, cx(5, 5)).ok).toBe(false);
  });
});

// Export des solutions des défis (graines 1 et 2) pour la recette dans le navigateur : DUMP_R16_A=chemin.json
describe.skipIf(!process.env.DUMP_R16_A)("export des solutions pour la recette", () => {
  it("écrit les solutions", async () => {
    const { writeFileSync } = await import("node:fs");
    const out: Record<string, Array<Array<{ niveau: number; solution: string; fausse: string; enonce: string }>>> = {};
    for (const [id, fichier] of [["carre-complexe", "E01"], ["racines-opposees", "E02"], ["racines-identification", "E03"], ["racines-trigonometrique", "E04"]] as const) {
      const mod = await import(`../../components/labo-resolution/exp/${fichier}.tsx`);
      out[id] = [1, 2].map((g) => mod.SPEC.defis.map((gen: (n: number) => { niveau: number; solution: string; fausse: string; enonce: string }) => {
        const d = gen(g);
        return { niveau: d.niveau, solution: d.solution, fausse: d.fausse, enonce: d.enonce };
      }));
    }
    writeFileSync(process.env.DUMP_R16_A as string, JSON.stringify(out, null, 1));
  });
});

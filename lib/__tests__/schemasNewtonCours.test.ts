import { createElement } from "react";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";

const BASE = "/images/physique/terminale-d/mouvement-centre-inertie";
const lire = (nom: string) => readFileSync(join(process.cwd(), "public", BASE, "cours", `${nom}.svg`), "utf8");
const sans = (x: string) => x.replace(/\s+/g, "");

const NOUVEAUX = [
  "centre-inertie-solides", "centre-inertie-deux-masses", "quantite-mouvement", "referentiels-galileens", "actions-reciproques",
  "forces-interieures-exterieures", "force-vitesse-acceleration", "dynamique-frenet", "methode-dynamique", "bilan-forces-plan-incline",
] as const;

const ROUGE = "#DC2626", VIOLET = "#7C3AED", VERT = "#16A34A", BLEU = "#2563EB", ORANGE = "#D97706", GRIS = "#64748B", ENCRE = "#1E293B", CYAN = "#0E7490";
const PALETTE = new Set([
  "#fff", "#ffffff", "#2563eb", "#16a34a", "#dc2626", "#7c3aed", "#d97706", "#64748b", "#1e293b", "#cbd5e1", "#f1f5f9", "#e2e8f0",
  "#0e7490", "#f08a8a", "#c45b5b", "#bfdbfe", "#f5f3ff", "#be185d",
]);

interface Trait { x1: number; y1: number; x2: number; y2: number; couleur: string; w: number; pointe: boolean; pointille: boolean; longueur: number; ux: number; uy: number }
/** Tous les segments « M x1 y1 L x2 y2 » ; une flèche (marker-end) mesure le tracé + 12 (voir lib.mjs). */
function traits(svg: string): Trait[] {
  return [...svg.matchAll(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)" fill="none" stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)"([^>]*)\/>/g)].map((m) => {
    const [x1, y1, x2, y2] = [m[1], m[2], m[3], m[4]].map(Number);
    const pointe = /marker-end/.test(m[7]);
    const d = Math.hypot(x2 - x1, y2 - y1);
    return { x1, y1, x2, y2, couleur: m[5].toUpperCase(), w: Number(m[6]), pointe, pointille: /dasharray/.test(m[7]), longueur: d + (pointe ? 12 : 0), ux: (x2 - x1) / d, uy: (y2 - y1) / d };
  });
}
const fleches = (svg: string, couleur?: string) => traits(svg).filter((t) => t.pointe && (!couleur || t.couleur === couleur.toUpperCase()));
const groupe = (svg: string, id: string) => {
  const i = svg.indexOf(`<g id="${id}">`);
  expect(i).toBeGreaterThan(-1);
  return svg.slice(i, svg.indexOf("</g>", i));
};
const cercles = (svg: string) => [...svg.matchAll(/<circle (?:id="(\w+)" )?cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="(#[0-9A-Fa-f]+)"/g)].map((m) => ({ id: m[1], cx: Number(m[2]), cy: Number(m[3]), r: Number(m[4]), fill: m[5].toUpperCase() }));
const pres = (a: number, b: number, tol = 0.6) => expect(Math.abs(a - b)).toBeLessThan(tol);
const dot = (a: { ux: number; uy: number }, b: { ux: number; uy: number }) => a.ux * b.ux + a.uy * b.uy;
const cross = (a: { ux: number; uy: number }, b: { ux: number; uy: number }) => a.ux * b.uy - a.uy * b.ux;
const bout = (t: Trait) => [t.x1 + t.ux * t.longueur, t.y1 + t.uy * t.longueur]; // extrémité théorique de la flèche

describe("illustrations du cours : mouvement du centre d'inertie (Physique Tle D)", () => {
  for (const nom of NOUVEAUX) {
    describe(nom, () => {
      const svg = lire(nom);
      it("est un SVG vectoriel accessible, sans élément actif, ni dégradé, de largeur 1000 et de hauteur maîtrisée", () => {
        expect(svg.startsWith("<svg ")).toBe(true);
        const vb = svg.match(/viewBox="0 0 1000 (\d+)"/);
        expect(vb).not.toBeNull();
        expect(Number(vb![1])).toBeLessThanOrEqual(720);
        expect(svg).toContain('role="img"');
        expect(svg).toMatch(/<title id="t">[^<]+<\/title>/);
        expect(svg).toMatch(/<desc id="d">[^<]{150,}<\/desc>/);
        expect(svg).not.toMatch(/<script|<image|<foreignObject|data:image|@import|Gradient|<filter|opacity=/i);
        expect(svg).not.toMatch(/(?:href|src)="(?!#)/i);
        expect(svg).toMatch(/<rect width="1000" height="\d+" rx="12" fill="#fff"\/>/);
        expect(Buffer.byteLength(svg)).toBeLessThan(30 * 1024);
      });
      it("n'utilise que les couleurs de la charte scientifique", () => {
        const couleurs = [...svg.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{3,6})"/g)].map((m) => m[1].toLowerCase());
        expect(couleurs.filter((c) => !PALETTE.has(c))).toEqual([]);
      });
      it("a des textes d'au moins 22 px (hors indices mathématiques)", () => {
        const tailles = [...svg.matchAll(/<text x="[-\d.]+" y="[-\d.]+" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
        expect(tailles.length).toBeGreaterThan(2);
        expect(Math.min(...tailles)).toBeGreaterThanOrEqual(22);
        const mathTailles = [...svg.matchAll(/font-size="([\d.]+)" font-style="italic"/g)].map((m) => Number(m[1]));
        if (mathTailles.length) expect(Math.min(...mathTailles)).toBeGreaterThanOrEqual(16.5); // indices : 0,7 × 24 px minimum
      });
      it("ne superpose aucun texte courant (boîtes estimées)", () => {
        const decoder = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
        const T = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map((m) => {
          const size = Number(m[3]);
          const s = decoder(m[5]);
          const w = [...s].reduce((a, ch) => a + (ch === " " ? 0.28 : "ijltI.,;:'′!|()".includes(ch) ? 0.3 : "mwMW".includes(ch) ? 0.8 : 0.52) * size, 0);
          const x = /text-anchor="middle"/.test(m[4]) ? Number(m[1]) - w / 2 : /text-anchor="end"/.test(m[4]) ? Number(m[1]) - w : Number(m[1]);
          return { s, x0: x, x1: x + w, y0: Number(m[2]) - 0.8 * size, y1: Number(m[2]) + 0.2 * size };
        });
        const conflits: string[] = [];
        for (let i = 0; i < T.length; i++)
          for (let j = i + 1; j < T.length; j++) {
            const a = T[i], b = T[j];
            if (a.x0 < b.x1 - 2 && b.x0 < a.x1 - 2 && a.y0 < b.y1 - 2 && b.y0 < a.y1 - 2) conflits.push(`${a.s} / ${b.s}`);
          }
        expect(conflits).toEqual([]);
      });
      it("tient dans la largeur : aucun texte courant ne dépasse du cadre", () => {
        for (const m of svg.matchAll(/<text x="([-\d.]+)" y="[-\d.]+" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"([^>]*)>([^<]*)</g)) {
          const w = m[4].length * Number(m[2]) * 0.47;
          const x = Number(m[1]);
          const [g, d] = /text-anchor="middle"/.test(m[3]) ? [x - w / 2, x + w / 2] : /text-anchor="end"/.test(m[3]) ? [x - w, x] : [x, x + w];
          expect(g).toBeGreaterThan(-4);
          expect(d).toBeLessThan(1004);
        }
      });
    });
  }

  describe("1. centre d'inertie des solides homogènes", () => {
    const svg = lire("centre-inertie-solides");
    it("présente les sept solides, chacun avec un centre d'inertie G bleu", () => {
      for (let n = 1; n <= 7; n++) {
        const g = groupe(svg, `solide-${n}`);
        expect(cercles(g).filter((c) => c.r === 7 && c.fill === BLEU)).toHaveLength(1);
      }
    });
    it("place G de la plaque triangulaire exactement à l'intersection des médianes (isobarycentre des sommets)", () => {
      const g = groupe(svg, "solide-7");
      const s = g.match(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)Z"/)!.slice(1).map(Number);
      const G = cercles(g).find((c) => c.r === 7)!;
      pres(G.cx, (s[0] + s[2] + s[4]) / 3, 0.1);
      pres(G.cy, (s[1] + s[3] + s[5]) / 3, 0.1);
      // les trois médianes (pointillés) passent par G
      const med = traits(g).filter((t) => t.pointille);
      expect(med).toHaveLength(3);
      for (const t of med) pres(Math.abs((G.cx - t.x1) * (t.y2 - t.y1) - (G.cy - t.y1) * (t.x2 - t.x1)) / Math.hypot(t.x2 - t.x1, t.y2 - t.y1), 0, 0.2);
    });
    it("place G de l'anneau au centre d'une région sans matière (rayon intérieur > 0, remplissage pair-impair)", () => {
      const g = groupe(svg, "solide-5");
      expect(g).toContain('fill-rule="evenodd"');
      const R = g.match(/M([-\d.]+) ([-\d.]+)A62 62[^M]*M([-\d.]+) ([-\d.]+)A38 38/)!;
      const G = cercles(g).find((c) => c.r === 7)!;
      pres(G.cx, Number(R[1]) + 62, 0.1);
      pres(G.cy, Number(R[2]), 0.1);
      pres(G.cx, Number(R[3]) + 38, 0.1);
    });
    it("place G de la plaque rectangulaire à l'intersection des diagonales, de la tige en son milieu, du disque en son centre", () => {
      const rect = groupe(svg, "solide-2").match(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)!.slice(1).map(Number);
      const G2 = cercles(groupe(svg, "solide-2")).find((c) => c.r === 7)!;
      pres(G2.cx, rect[0] + rect[2] / 2, 0.1); pres(G2.cy, rect[1] + rect[3] / 2, 0.1);
      const tige = groupe(svg, "solide-1").match(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)!.slice(1).map(Number);
      const G1 = cercles(groupe(svg, "solide-1")).find((c) => c.r === 7)!;
      pres(G1.cx, tige[0] + tige[2] / 2, 0.1); pres(G1.cy, tige[1] + tige[3] / 2, 0.1);
      const disque = cercles(groupe(svg, "solide-3")).find((c) => c.r === 62)!;
      const G3 = cercles(groupe(svg, "solide-3")).find((c) => c.r === 7)!;
      pres(G3.cx, disque.cx, 0.1); pres(G3.cy, disque.cy, 0.1);
    });
  });

  describe("2. centre d'inertie de deux points matériels", () => {
    const svg = lire("centre-inertie-deux-masses");
    const c = cercles(svg);
    const A = c.find((x) => x.id === "A")!, B = c.find((x) => x.id === "B")!, G = c.find((x) => x.id === "G")!;
    it("respecte AB = 6 m, AG = 4 m, GB = 2 m à l'échelle (130 px par mètre)", () => {
      expect(B.cx - A.cx).toBe(780);
      expect(G.cx - A.cx).toBe(520);
      expect(B.cx - G.cx).toBe(260);
      expect((G.cx - A.cx) / (B.cx - G.cx)).toBe(2);
    });
    it("vérifie mA·AG = mB·GB (2×4 = 4×2) et xG = (mA·0 + mB·6)/(mA + mB) = 4 m", () => {
      expect(2 * ((G.cx - A.cx) / 130)).toBe(4 * ((B.cx - G.cx) / 130));
      expect((2 * 0 + 4 * 6) / (2 + 4)).toBe(4);
    });
    it("dimensionne les points matériels selon leur masse et place G plus près du plus lourd", () => {
      pres(B.r / A.r, Math.sqrt(2), 0.02);
      expect(Math.abs(B.cx - G.cx)).toBeLessThan(Math.abs(G.cx - A.cx));
    });
    it("trace l'axe gradué de 0 à 6 m et affiche les données et les relations", () => {
      const t = sans(svg);
      for (const k of ["2×4=4×2", "AG=4", "GB=2", "mA=2", "mB=4"]) expect(t.replace(/<[^>]+>/g, "")).toContain(k);
      for (let m = 0; m <= 6; m++) expect(svg).toMatch(new RegExp(`>${m}</text>`));
      expect(t).toContain("plusprochedupointmatérieldemasselaplusimportante");
    });
    it("trace GA et GB d'origine commune G, de sens opposés et de longueurs 4 m et 2 m", () => {
      const [ga, gb] = fleches(svg, ENCRE).filter((f) => f.w === 5);
      pres(ga.x1, G.cx, 0.1); pres(gb.x1, G.cx, 0.1);
      expect(dot(ga, gb)).toBeCloseTo(-1, 6);
      pres(ga.longueur, 520, 0.1); pres(gb.longueur, 260, 0.1);
      pres(ga.longueur * 2 + 0, 2 * 520, 0.1);
      pres(2 * ga.longueur / 130 * 1, 8, 0.01);
    });
  });

  describe("3. quantité de mouvement", () => {
    const svg = lire("quantite-mouvement");
    const cas = [1, 2, 3, 4].map((i) => groupe(svg, `cas-${i}`));
    const v = cas.map((g) => fleches(g, VERT)[0].longueur / 20);
    const p = cas.map((g) => fleches(g, CYAN)[0].longueur / 8);
    it("panneau A : même vitesse 6 m/s, masses 2 et 4 kg, quantités de mouvement 12 et 24 kg·m/s", () => {
      expect(v.slice(0, 2)).toEqual([6, 6]);
      expect(p.slice(0, 2)).toEqual([12, 24]);
    });
    it("panneau B : même masse 2 kg, vitesses 3 et 6 m/s, quantités de mouvement 6 et 12 kg·m/s", () => {
      expect(v.slice(2)).toEqual([3, 6]);
      expect(p.slice(2)).toEqual([6, 12]);
    });
    it("vérifie p = m v dans chaque cas, avec des rapports de longueurs identiques à ceux des grandeurs", () => {
      const m = [2, 4, 2, 2];
      cas.forEach((_, i) => expect(p[i]).toBe(m[i] * v[i]));
      expect(p[1] / p[0]).toBe(2);
      expect(p[3] / p[2]).toBe(2);
      expect(v[3] / v[2]).toBe(2);
    });
    it("utilise des échelles distinctes pour la vitesse (vert) et la quantité de mouvement (couleur propre)", () => {
      expect(fleches(svg, VERT)).toHaveLength(4);
      expect(fleches(svg, CYAN)).toHaveLength(4);
      expect(CYAN).not.toBe(VERT);
      for (const g of cas) {
        const a = fleches(g, VERT)[0], b = fleches(g, CYAN)[0];
        expect(a.ux).toBe(1); expect(b.ux).toBe(1);
      }
      expect(sans(svg)).toContain("vitesse:20pxparm/s");
      expect(sans(svg)).toContain("p:8pxparkg·m/s");
    });
  });

  describe("4. référentiels galiléens usuels", () => {
    const svg = lire("referentiels-galileens");
    const t = sans(svg.replace(/<[^>]+>/g, ""));
    it("présente les trois référentiels et précise que les représentations ne sont pas à l'échelle", () => {
      for (const k of ["RéférentieldeCopernic", "Référentielgéocentrique", "Référentielterrestre", "Représentationsnonàl’échelle"]) expect(t).toContain(k);
      expect(t).toContain("Mouvementdesplanètes");
      expect(t).toContain("Mouvementdelalune".replace("lune", "Lune"));
      expect(t.toLowerCase()).not.toContain("rigoureusement galiléen");
      expect(t).toContain("Galiléensselonlaprécisionetladuréedel’étude");
    });
    it("trace trois repères orthogonaux (deux axes gris perpendiculaires par panneau)", () => {
      const axes = fleches(svg, GRIS);
      expect(axes).toHaveLength(6);
      for (let k = 0; k < 6; k += 2) {
        expect(axes[k].x1).toBeCloseTo(axes[k + 1].x1, 6);
        expect(Math.abs(dot(axes[k], axes[k + 1]))).toBeLessThan(1e-9);
      }
    });
    it("place l'origine de Copernic au Soleil et celle du géocentrique à la Terre", () => {
      const axes = fleches(svg, GRIS);
      const c = cercles(svg);
      const soleil = c.find((x) => x.fill === ORANGE)!;
      const terre = c.find((x) => x.fill === "#BFDBFE")!;
      pres(axes[0].x1, soleil.cx, 0.1); pres(axes[0].y1, soleil.cy, 0.1);
      pres(axes[2].x1, terre.cx, 0.1); pres(axes[2].y1, terre.cy, 0.1);
    });
  });

  describe("5. actions réciproques", () => {
    const svg = lire("actions-reciproques");
    const F = fleches(svg, ROUGE);
    it("représente deux paires de forces de même norme, de même droite d'action et de sens opposés", () => {
      expect(F).toHaveLength(4);
      for (const [a, b] of [[F[0], F[1]], [F[2], F[3]]]) {
        pres(a.longueur, b.longueur, 0.01);
        pres(a.y1, b.y1, 0.01);
        expect(dot(a, b)).toBeCloseTo(-1, 9);
      }
    });
    it("applique chaque force de la paire à un corps différent (points d'application distincts)", () => {
      for (const [a, b] of [[F[0], F[1]], [F[2], F[3]]]) expect(a.x1).not.toBe(b.x1);
      const [h, m] = [F[0], F[1]];
      expect(h.x1).toBeLessThan(m.x1); // l'homme (à gauche) et le mur (à droite) : force du mur sur l'homme vers la gauche, de l'homme sur le mur vers la droite
      expect(h.ux).toBe(-1); expect(m.ux).toBe(1);
      expect(F[2].ux).toBe(1); expect(F[3].ux).toBe(-1); // attraction : chaque force est dirigée vers l'autre corps
    });
    it("énonce F_A/B = −F_B/A et précise que ces forces n'appartiennent pas au bilan d'un seul corps", () => {
      const t = sans(svg.replace(/<[^>]+>/g, ""));
      expect(t).toContain("mêmenorme,mêmedirection,sensopposés");
      expect(t).toContain("ellesnefigurentpasdanslebiland’unmêmecorps.");
      expect(svg).toContain("F A/B = - F B/A");
    });
  });

  describe("6. forces intérieures et extérieures", () => {
    const svg = lire("forces-interieures-exterieures");
    const rouges = fleches(svg, ROUGE);
    it("système A : seule la force de B sur A est comptée ; celle de A sur B est grisée, hors de la frontière", () => {
      const A = { x: 110, y: 190 }; // A est le premier corps, frontière de rayon 56
      const frontiere = cercles(svg).find((c) => c.fill === "NONE");
      expect(frontiere).toBeUndefined(); // frontière tracée en fill="none" (non captée) : vérifiée ci-dessous
      expect(svg).toContain('r="56" fill="none" stroke="#2563EB"');
      const comptee = rouges[0];
      expect(Math.hypot(comptee.x1 - A.x, comptee.y1 - A.y)).toBeLessThan(56);
      const fantome = fleches(svg, "#CBD5E1")[0];
      expect(Math.hypot(fantome.x1 - A.x, fantome.y1 - A.y)).toBeGreaterThan(56);
      expect(dot(comptee, fantome)).toBeCloseTo(-1, 9);
      expect(sans(svg.replace(/<[^>]+>/g, ""))).toContain("n’estpasdanslebilandeA.");
    });
    it("système {A + B} : deux forces intérieures de même norme et de sens opposés, de somme nulle, dans la frontière", () => {
      const [a, b] = rouges.slice(1);
      pres(a.longueur, b.longueur, 0.01);
      expect(dot(a, b)).toBeCloseTo(-1, 9);
      pres(a.ux * a.longueur + b.ux * b.longueur, 0, 1e-6);
      const r = svg.match(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="30" fill="none"/)!.slice(1).map(Number);
      for (const f of [a, b]) {
        expect(f.x1).toBeGreaterThan(r[0]); expect(f.x1).toBeLessThan(r[0] + r[2]);
        expect(f.y1).toBeGreaterThan(r[1]); expect(f.y1).toBeLessThan(r[1] + r[3]);
      }
      expect(sans(svg.replace(/<[^>]+>/g, ""))).toContain("deuxforcesintérieures");
    });
  });

  describe("7. force, vitesse et accélération", () => {
    const svg = lire("force-vitesse-acceleration");
    const M = 2, KF = 30, KA = 40;
    const jeu = (i: number) => {
      const g = groupe(svg, `cas-${i}`);
      return { v: fleches(g, VERT)[0], F: fleches(g, ROUGE)[0], a: fleches(g, VIOLET)[0] };
    };
    it("cas 1 : résultante nulle, pas de vecteur force ni accélération, vitesse seule", () => {
      const g = groupe(svg, "cas-1");
      expect(fleches(g)).toHaveLength(1);
      expect(fleches(g, VERT)).toHaveLength(1);
    });
    it("cas 2 et 3 : résultante colinéaire à la vitesse, de même sens puis de sens opposé", () => {
      const c2 = jeu(2), c3 = jeu(3);
      expect(dot(c2.v, c2.F)).toBeCloseTo(1, 9);
      expect(dot(c3.v, c3.F)).toBeCloseTo(-1, 9);
    });
    it("cas 4 : résultante perpendiculaire à la vitesse", () => {
      const c = jeu(4);
      expect(Math.abs(dot(c.v, c.F))).toBeLessThan(1e-9);
    });
    it("cas 5 : résultante oblique, composantes tangentielle et normale non nulles", () => {
      const c = jeu(5);
      expect(Math.abs(dot(c.v, c.F))).toBeGreaterThan(0.3);
      expect(Math.abs(cross(c.v, c.F))).toBeGreaterThan(0.3);
    });
    it("a_G = F_rés / m : même direction et même sens que la résultante, norme divisée par m (échelles distinctes)", () => {
      for (const i of [2, 3, 4, 5]) {
        const { F, a } = jeu(i);
        expect(dot(F, a)).toBeCloseTo(1, 3);
        pres(a.longueur / KA, F.longueur / KF / M, 0.01); // m/s², tracé arrondi à 0,1 px
      }
      expect(KA).not.toBe(KF);
    });
    it("indique la nature du mouvement pour chaque cas", () => {
      const t = sans(svg.replace(/<[^>]+>/g, ""));
      for (const k of ["vconstante", "mouvementaccéléré", "mouvementretardé", "vchangededirection", "valeuretdirectiondevvarient"]) expect(t).toContain(k);
    });
  });

  describe("8. dynamique dans le repère de Frenet", () => {
    const svg = lire("dynamique-frenet");
    const encre = fleches(svg, ENCRE), rouges = fleches(svg, ROUGE), vert = fleches(svg, VERT)[0];
    const [T, N] = encre;
    const [FT, FN, F] = [rouges.find((f) => f.w === 4 && Math.abs(f.longueur - 120) < 0.3)!, rouges.find((f) => f.w === 4 && Math.abs(f.longueur - 170) < 0.3)!, rouges.find((f) => f.w === 6.5)!];
    it("construit un repère orthonormé : T ⟂ N, vecteurs unitaires de même longueur, N dirigé vers le centre de courbure C", () => {
      expect(Math.abs(dot(T, N))).toBeLessThan(2e-3);
      pres(T.longueur, N.longueur, 0.2);
      const arc = svg.match(/<path id="trajectoire" d="M[-\d.]+ [-\d.]+A(\d+) (\d+) 0 0 1/)!;
      expect(arc[1]).toBe("250");
      const rayon = traits(svg).find((t) => t.pointille && t.couleur === GRIS)!;
      const C = cercles(svg).find((c) => c.fill === GRIS)!;
      pres(rayon.x1, T.x1, 0.1); pres(rayon.y1, T.y1, 0.1);
      pres(rayon.x2, C.cx, 0.1); pres(rayon.y2, C.cy, 0.1);
      pres(Math.hypot(C.cx - T.x1, C.cy - T.y1), 250, 0.5); // rayon de courbure
      pres(rayon.ux, N.ux, 2e-3); pres(rayon.uy, N.uy, 2e-3);
    });
    it("rend T tangent à la trajectoire en G (T ⟂ rayon GC) et la vitesse portée par T, dans le sens du mouvement", () => {
      const rayon = traits(svg).find((t) => t.pointille && t.couleur === GRIS)!;
      expect(Math.abs(dot(T, rayon))).toBeLessThan(2e-3);
      pres(Math.abs(cross(vert, T)), 0, 2e-3);
      expect(dot(vert, T)).toBeCloseTo(1, 3);
    });
    it("décompose exactement la résultante : F = F_T T + F_N N, parallélogramme fermé", () => {
      pres(FT.ux, T.ux, 2e-3); pres(FT.uy, T.uy, 2e-3);
      pres(FN.ux, N.ux, 2e-3); pres(FN.uy, N.uy, 2e-3);
      const [fx, fy] = bout(F), [tx, ty] = bout(FT), [nx, ny] = bout(FN);
      pres(fx, tx + nx - F.x1, 0.3); pres(fy, ty + ny - F.y1, 0.3);
      // côtés du parallélogramme (pointillés rouges) : de la pointe de F_T et de F_N à la pointe de F
      const cotes = traits(svg).filter((t) => t.pointille && t.couleur === ROUGE);
      expect(cotes).toHaveLength(2);
      for (const [px, py] of [[tx, ty], [nx, ny]]) expect(cotes.some((c) => Math.hypot(c.x1 - px, c.y1 - py) < 1.5 && Math.hypot(c.x2 - fx, c.y2 - fy) < 1.5)).toBe(true);
    });
    it("a des composantes tangentielle et normale non nulles, et distingue vecteurs unitaires (encre, 80 px) et forces (rouge)", () => {
      expect(FT.longueur).toBeGreaterThan(0); expect(FN.longueur).toBeGreaterThan(0);
      expect(encre).toHaveLength(2);
      pres(T.longueur, 80, 0.2);
      expect(FT.couleur).not.toBe(T.couleur);
      expect(sans(svg.replace(/<[^>]+>/g, ""))).toContain("longueur1,sansunité");
    });
    it("fait apparaître ΣF_T = m dv/dt et ΣF_N = m v²/R_c", () => {
      const t = sans(svg.replace(/<[^>]+>/g, ""));
      expect(t).toContain("dv/dt");
      expect(t).toContain("v");
      expect(svg).toContain("Σ");
      expect(t).toContain("/R");
    });
  });

  describe("9. méthode de résolution", () => {
    const svg = lire("methode-dynamique");
    it("contient les huit étapes numérotées en deux lignes de quatre (serpentin)", () => {
      const pos = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const g = groupe(svg, `etape-${n}`);
        expect(g).toContain(`>${n}</text>`);
        const r = g.match(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)!.slice(1).map(Number);
        return { x: r[0], y: r[1], w: r[2], h: r[3] };
      });
      for (let n = 0; n < 3; n++) { expect(pos[n + 1].x).toBeGreaterThan(pos[n].x); expect(pos[n].y).toBe(pos[0].y); }
      for (let n = 4; n < 7; n++) { expect(pos[n + 1].x).toBeLessThan(pos[n].x); expect(pos[n].y).toBe(pos[4].y); }
      expect(pos[4].x).toBe(pos[3].x); expect(pos[7].x).toBe(pos[0].x);
      for (const p of pos) { expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x + p.w).toBeLessThanOrEqual(1000); }
    });
    it("relie les huit étapes par sept flèches et reste compact", () => {
      expect(fleches(svg, GRIS)).toHaveLength(7);
      expect(Number(svg.match(/viewBox="0 0 1000 (\d+)"/)![1])).toBeLessThanOrEqual(480);
    });
    it("reprend les libellés des huit étapes du cours", () => {
      const t = sans(svg.replace(/<[^>]+>/g, ""));
      for (const k of ["Définirlesystème", "Choisirleréférentiel", "Orienterlesaxes", "Fairelebilandesforces", "Appliquerlethéorème", "Projetersurlesaxes", "Résoudreleséquations", "Vérifieretinterpréter"]) expect(t).toContain(k);
    });
  });

  describe("10. plan incliné sans frottement", () => {
    const svg = lire("bilan-forces-plan-incline");
    const m = 4, g = 9.81, al = Math.PI / 6, KF = 3.4, KA = 14;
    const P = m * g, Px = P * Math.sin(al), Py = -P * Math.cos(al), R = P * Math.cos(al), ax = g * Math.sin(al);
    const A = groupe(svg, "panneau-A"), Bp = svg.slice(svg.indexOf('<g id="panneau-B">'));
    const forcesA = fleches(A, ROUGE), forcesB = fleches(Bp, ROUGE);
    it("calcule les résultats numériques du cours", () => {
      pres(P, 39.24, 1e-9); pres(Px, 19.62, 1e-9); pres(Py, -33.98, 0.005); pres(R, 33.98, 0.005); pres(ax, 4.905, 1e-9);
      const t = sans(svg.replace(/<[^>]+>/g, ""));
      for (const k of ["19,62", "−33,98", "33,98", "4,905"]) expect(t).toContain(k);
      for (const k of ["39,24", "4,905"]) expect(svg).toContain(k);
    });
    it("trace un plan incliné de 30° : angle en bas du plan = 30°", () => {
      const tri = svg.match(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)Z" fill="#E2E8F0"/)!.slice(1).map(Number);
      const ang = Math.atan2(tri[3] - tri[1], tri[2] - tri[0]); // pente du plan
      pres((ang * 180) / Math.PI, 30, 0.05);
      expect(tri[3]).toBe(tri[5]); // base horizontale
      expect(tri[0]).toBe(tri[4]); // côté vertical
    });
    it("panneau A : poids vertical vers le bas, réaction perpendiculaire au plan, accélération parallèle au plan vers le bas", () => {
      const [Pf, Rf] = forcesA;
      expect(forcesA).toHaveLength(2); // aucune force de frottement ni composante ajoutée au bilan
      expect(Pf.ux).toBeCloseTo(0, 9); expect(Pf.uy).toBeGreaterThan(0.99);
      const u = { ux: Math.cos(al), uy: Math.sin(al) };
      expect(Math.abs(dot(Rf, u))).toBeLessThan(1e-3);
      expect(Rf.uy).toBeLessThan(0); // du support vers l'extérieur
      const a = fleches(A, VIOLET)[0];
      expect(Math.abs(cross(a, u))).toBeLessThan(1e-3);
      expect(dot(a, u)).toBeGreaterThan(0.999);
    });
    it("utilise une échelle commune pour les forces (P, R, Px, Py) et une échelle distincte pour l'accélération", () => {
      const [Pf, Rf] = forcesA;
      pres(Pf.longueur, KF * P, 0.2); pres(Rf.longueur, KF * R, 0.2);
      const a = fleches(A, VIOLET)[0];
      pres(a.longueur, KA * ax, 0.2);
      expect(KA).not.toBe(KF);
      const [Pb, Rb] = forcesB.filter((f) => f.w === 6);
      pres(Pb.longueur, KF * P, 0.2); pres(Rb.longueur, KF * R, 0.2);
    });
    it("l'égalité R = |P_y| = mg cos α : la réaction compense la composante normale du poids", () => {
      const [, Rb] = forcesB.filter((f) => f.w === 6);
      const [, cy] = fleches(Bp, "#F08A8A");
      pres(Rb.longueur, cy.longueur, 0.2);
      expect(dot(Rb, cy)).toBeCloseTo(-1, 3);
    });
    it("panneau B : décomposition exacte P = P_x i + P_y j (parallélogramme fermé), P_x = mg sin α et |P_y| = mg cos α", () => {
      const comp = fleches(Bp, "#F08A8A");
      const [cx, cy] = comp;
      const [Pb] = forcesB.filter((f) => f.w === 6);
      pres(cx.longueur, KF * Px, 0.2); pres(cy.longueur, KF * Math.abs(Py), 0.2);
      expect(Math.abs(dot(cx, cy))).toBeLessThan(1e-3);
      const [px, py] = bout(Pb), [qx, qy] = bout(cx), [rx, ry] = bout(cy);
      pres(px, qx + rx - Pb.x1, 0.3); pres(py, qy + ry - Pb.y1, 0.3);
      const cotes = traits(Bp).filter((t) => t.pointille && t.couleur === ROUGE);
      expect(cotes).toHaveLength(2);
      for (const [ex, ey] of [[qx, qy], [rx, ry]]) expect(cotes.some((c) => Math.hypot(c.x1 - ex, c.y1 - ey) < 1.5 && Math.hypot(c.x2 - px, c.y2 - py) < 1.5)).toBe(true);
      pres(cx.longueur / Pb.longueur, 0.5, 1e-3); // P_x / P = sin 30°
      pres(cy.longueur / Pb.longueur, Math.cos(al), 1e-3);
    });
    it("ne représente ni frottement ni résultante ajoutés comme forces supplémentaires dans le bilan", () => {
      expect(forcesB.filter((f) => f.w === 6)).toHaveLength(2);
      expect(svg).not.toMatch(/\\vec\{f\}|frottement\s*=/i);
    });
  });

  describe("intégration Markdown : douze références d'images", () => {
    const REFS: [string, string][] = [
      ["cours/centre-inertie-solides.svg", "Figure 1 : Position du centre d'inertie de quelques solides homogènes"],
      ["cours/centre-inertie-deux-masses.svg", "Figure 2 : Détermination du centre d'inertie de deux points matériels"],
      ["cours/quantite-mouvement.svg", "Figure 3 : Influence de la masse et de la vitesse sur la quantité de mouvement"],
      ["cours/referentiels-galileens.svg", "Figure 4 : Les référentiels usuels en mécanique"],
      ["cours/actions-reciproques.svg", "Figure 5 : Illustration du principe des actions réciproques"],
      ["cours/forces-interieures-exterieures.svg", "Figure 6 : Influence du choix du système sur la classification des forces"],
      ["pourquoi/masse-force-acceleration.svg", "Influence de la masse sur l'accélération"],
      ["cours/force-vitesse-acceleration.svg", "Figure 7 : Influence de la résultante des forces sur le vecteur vitesse"],
      ["cours/dynamique-frenet.svg", "Figure 8 : Décomposition de la résultante des forces dans le repère de Frenet"],
      ["pourquoi/trajectoire-centre-inertie.svg", "Translation et rotation d'un solide autour de son centre d'inertie"],
      ["cours/methode-dynamique.svg", "Figure 9 : Les huit étapes de résolution d'un problème de dynamique"],
      ["cours/bilan-forces-plan-incline.svg", "Figure 10 : Bilan et projection des forces sur un plan incliné sans frottement"],
    ];
    it("référence douze fichiers existants (dix nouveaux, deux réutilisés sans copie)", () => {
      expect(REFS).toHaveLength(12);
      for (const [f] of REFS) expect(existsSync(join(process.cwd(), "public", BASE, f))).toBe(true);
      expect(REFS.filter(([f]) => f.startsWith("pourquoi/"))).toHaveLength(2);
      expect(existsSync(join(process.cwd(), "public", BASE, "cours", "masse-force-acceleration.svg"))).toBe(false);
      expect(existsSync(join(process.cwd(), "public", BASE, "cours", "trajectoire-centre-inertie.svg"))).toBe(false);
    });
    it("rend chaque image avec sa légende, en chargement différé", () => {
      for (const [f, legende] of REFS) {
        const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: `![Description](${BASE}/${f} "${legende}")` }));
        expect(html).toContain(`src="${BASE}/${f}"`);
        expect(html).toContain('loading="lazy"');
        expect(html).toContain(legende.replace(/'/g, "&#x27;"));
      }
    });
    it("numérote dix figures nouvelles, et deux illustrations réutilisées sans numéro", () => {
      const num = REFS.filter(([, l]) => /^Figure \d+ :/.test(l)).map(([, l]) => Number(l.match(/^Figure (\d+)/)![1]));
      expect(num).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });
  });
});

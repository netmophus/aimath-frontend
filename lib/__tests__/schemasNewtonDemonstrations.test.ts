import { createElement } from "react";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";

const BASE = "/images/physique/terminale-d/mouvement-centre-inertie";
const lire = (nom: string, dossier = "demonstrations") => readFileSync(join(process.cwd(), "public", BASE, dossier, `${nom}.svg`), "utf8");

const NOUVEAUX = [
  "relation-barycentrique", "quantite-mouvement-totale", "demonstration-theoreme-centre-inertie", "conservation-quantite-mouvement", "travail-energie-cinetique",
] as const;
const REUTILISES = [
  "centre-inertie-deux-masses", "forces-interieures-exterieures", "actions-reciproques", "dynamique-frenet", "bilan-forces-plan-incline",
] as const;

const ROUGE = "#DC2626", VERT = "#16A34A", BLEU = "#2563EB", ORANGE = "#D97706", GRIS = "#64748B", ENCRE = "#1E293B", CYAN = "#0E7490", ROSE = "#BE185D";
const PALETTE = new Set([
  "#fff", "#ffffff", "#2563eb", "#16a34a", "#dc2626", "#7c3aed", "#d97706", "#64748b", "#1e293b", "#cbd5e1", "#f1f5f9", "#e2e8f0",
  "#0e7490", "#be185d",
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
/** Contenu d'un groupe <g id="..."> (groupes imbriqués pris en compte). */
function groupe(svg: string, id: string): string {
  const debut = svg.indexOf(`<g id="${id}">`);
  expect(debut).toBeGreaterThan(-1);
  let profondeur = 0;
  for (const m of svg.slice(debut).matchAll(/<g[ >]|<\/g>/g)) {
    profondeur += m[0] === "</g>" ? -1 : 1;
    if (profondeur === 0) return svg.slice(debut, debut + m.index! + 4);
  }
  throw new Error(`groupe ${id} non fermé`);
}
const cercles = (svg: string) => [...svg.matchAll(/<circle (?:id="(\w+)" )?cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="(#[0-9A-Fa-f]+)"/g)].map((m) => ({ id: m[1], cx: Number(m[2]), cy: Number(m[3]), r: Number(m[4]), fill: m[5].toUpperCase() }));
const rect = (svg: string, id: string) => {
  const m = svg.match(new RegExp(`<rect id="${id}" x="([-\\d.]+)" y="([-\\d.]+)" width="([\\d.]+)" height="([\\d.]+)"`))!;
  expect(m).not.toBeNull();
  return { x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]) };
};
/** Texte brut d'un fragment SVG, sans balises ni espaces. */
const texte = (fragment: string) => fragment.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, "");
const pres = (a: number, b: number, tol = 0.6) => expect(Math.abs(a - b)).toBeLessThan(tol);
const dot = (a: { ux: number; uy: number }, b: { ux: number; uy: number }) => a.ux * b.ux + a.uy * b.uy;
const bout = (t: Trait) => [t.x1 + t.ux * t.longueur, t.y1 + t.uy * t.longueur]; // extrémité théorique de la flèche

describe("illustrations des démonstrations : mouvement du centre d'inertie (Physique Tle D)", () => {
  for (const nom of NOUVEAUX) {
    describe(nom, () => {
      const svg = lire(nom);
      it("est un SVG vectoriel accessible, sans élément actif, ni dégradé, de largeur 1000 et de hauteur maîtrisée", () => {
        expect(svg.startsWith("<svg ")).toBe(true);
        const vb = svg.match(/viewBox="0 0 1000 (\d+)"/);
        expect(vb).not.toBeNull();
        expect(Number(vb![1])).toBeGreaterThanOrEqual(400);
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
      it("a des textes courants d'au moins 22 px et des expressions mathématiques lisibles", () => {
        const tailles = [...svg.matchAll(/<text x="[-\d.]+" y="[-\d.]+" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
        expect(tailles.length).toBeGreaterThan(2);
        expect(Math.min(...tailles)).toBeGreaterThanOrEqual(22);
        const maths = [...svg.matchAll(/<text x="[-\d.]+" y="[-\d.]+" font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
        expect(maths.length).toBeGreaterThan(0);
        expect(Math.min(...maths)).toBeGreaterThanOrEqual(16.5); // indices : 0,7 × 24 px minimum
      });
      it("ne superpose aucun texte courant (boîtes estimées)", () => {
        const T = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map((m) => {
          const size = Number(m[3]);
          const s = m[5].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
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
      it("tient dans la largeur : aucun texte ne dépasse du cadre", () => {
        for (const m of svg.matchAll(/<text x="([-\d.]+)" y="[-\d.]+" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"([^>]*)>([^<]*)</g)) {
          const w = m[4].length * Number(m[2]) * 0.47;
          const x = Number(m[1]);
          const [g, d] = /text-anchor="middle"/.test(m[3]) ? [x - w / 2, x + w / 2] : /text-anchor="end"/.test(m[3]) ? [x - w, x] : [x, x + w];
          expect(g).toBeGreaterThan(-4);
          expect(d).toBeLessThan(1004);
        }
        for (const m of svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"/g)) {
          expect(Number(m[1])).toBeGreaterThan(-4);
          expect(Number(m[1])).toBeLessThan(1000);
          expect(Number(m[2])).toBeLessThan(Number(svg.match(/viewBox="0 0 1000 (\d+)"/)![1]));
        }
      });
    });
  }

  describe("figure 1 : relation barycentrique et relation de Chasles", () => {
    const svg = lire("relation-barycentrique");
    const K = 44, OX = 70, OY = 400;
    const pts = cercles(groupe(svg, "points"));
    const noirs = pts.filter((c) => c.fill === ENCRE && c.r === 8);
    const G = pts.find((c) => c.fill === BLEU)!;
    const rep = (c: { cx: number; cy: number }) => [(c.cx - OX) / K, (OY - c.cy) / K];
    it("place les trois points matériels A1(2 ; 6), A2(8 ; 4), A3(5 ; 1) dans le repère d'origine O", () => {
      expect(noirs).toHaveLength(3);
      const coords = noirs.map(rep).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
      expect(coords).toEqual([[2, 6], [8, 4], [5, 1]]);
      const O = pts.find((c) => c.r === 6)!;
      pres(O.cx, OX, 0.1); pres(O.cy, OY, 0.1);
    });
    it("place G exactement au centre d'inertie des trois masses égales : (5 ; 11/3)", () => {
      const [xg, yg] = rep(G);
      pres(xg, (2 + 8 + 5) / 3, 0.01);
      pres(yg, (6 + 4 + 1) / 3, 0.01);
      pres(G.cx, noirs.reduce((a, c) => a + c.cx, 0) / 3, 0.1);
      pres(G.cy, noirs.reduce((a, c) => a + c.cy, 0) / 3, 0.1);
    });
    const v = groupe(svg, "vecteurs");
    const OG = fleches(v, BLEU)[0], OA2 = fleches(v, ENCRE)[0], GA2 = fleches(v, ROSE)[0];
    it("trace OG, GA2 et OA2 avec leurs extrémités exactes", () => {
      expect(fleches(v)).toHaveLength(3);
      pres(OG.x1, OX, 0.1); pres(OG.y1, OY, 0.1);
      pres(bout(OG)[0], G.cx, 0.2); pres(bout(OG)[1], G.cy, 0.2);
      pres(GA2.x1, G.cx, 0.2); pres(GA2.y1, G.cy, 0.2);
      pres(bout(GA2)[0], noirs[1].cx, 0.2); pres(bout(GA2)[1], noirs[1].cy, 0.2);
      pres(OA2.x1, OX, 0.1); pres(OA2.y1, OY, 0.1);
      pres(bout(OA2)[0], noirs[1].cx, 0.2); pres(bout(OA2)[1], noirs[1].cy, 0.2);
    });
    it("referme la construction : OA2 = OG + GA2 et GA2 = OA2 − OG, avec une échelle géométrique commune", () => {
      const vec = (t: Trait) => [t.ux * t.longueur, t.uy * t.longueur];
      const [a, b, c] = [vec(OA2), vec(OG), vec(GA2)];
      pres(a[0], b[0] + c[0], 0.4); pres(a[1], b[1] + c[1], 0.4);
      pres(c[0], a[0] - b[0], 0.4); pres(c[1], a[1] - b[1], 0.4);
      // même échelle K px par unité que le repère : |OG| = K·√(5² + (11/3)²)
      pres(OG.longueur, K * Math.hypot(5, 11 / 3), 0.4);
      pres(OA2.longueur, K * Math.hypot(8, 4), 0.4);
      pres(GA2.longueur, K * Math.hypot(3, 1 / 3), 0.4);
    });
    it("affiche les relations de Chasles, GA_i = OA_i − OG et la relation barycentrique", () => {
      const t = texte(svg);
      for (const nom of ["OA", "OG", "GA"]) expect(t).toContain(nom);
      expect(t).toContain("RelationdeChasles");
      expect(t).toContain("OA2=OG+GA2");
      expect(t).toContain("GA2=OA2−OG");
      expect(t).toContain("Pourchaquepoint");
      expect(t).toContain("GAi=OAi−OG");
      expect(t).toContain("Relationbarycentrique:mOG=ΣmiOAi");
    });
  });

  describe("figure 2 : quantité de mouvement totale d'un solide", () => {
    const svg = lire("quantite-mouvement-totale");
    const S = 130, KV = 34, KP = 12, W = 2;
    const A = groupe(svg, "panneau-A"), B = groupe(svg, "panneau-B");
    const noirs = cercles(A).filter((c) => c.fill === ENCRE && c.r === 8);
    const G = cercles(A).find((c) => c.fill === BLEU && c.r === 9)!;
    const m = (c: { cx: number; cy: number }) => [(c.cx - G.cx) / S, (G.cy - c.cy) / S]; // repère centré sur G, en mètres
    it("est un solide de trois masses de 1 kg dont G est exactement le centre d'inertie", () => {
      expect(noirs).toHaveLength(3);
      const [p1, p2, p3] = noirs.map(m);
      pres(p1[0], -1, 0.01); pres(p1[1], -1 / 3, 0.01);
      pres(p2[0], 1, 0.01); pres(p2[1], -1 / 3, 0.01);
      pres(p3[0], 0, 0.01); pres(p3[1], 2 / 3, 0.01);
      pres(p1[0] + p2[0] + p3[0], 0, 0.01);
      pres(p1[1] + p2[1] + p3[1], 0, 0.01);
    });
    it("garde constantes les distances entre les points matériels (solide indéformable)", () => {
      const [p1, p2, p3] = noirs.map(m);
      const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      pres(d(p1, p2), 2, 0.01); pres(d(p1, p3), Math.SQRT2, 0.01); pres(d(p2, p3), Math.SQRT2, 0.01);
    });
    const v = groupe(A, "vitesses");
    const fl = fleches(v, VERT);
    const vG = fl.find((t) => t.w === 6.5)!;
    const vi = noirs.map((c) => fl.find((t) => Math.hypot(t.x1 - c.cx, t.y1 - c.cy) < 0.2 && t.w === 4)!);
    const comp = (t: Trait) => [(t.ux * t.longueur) / KV, -(t.uy * t.longueur) / KV];
    it("trace vG = 3 i à l'échelle de 34 px par m/s", () => {
      pres(vG.x1, G.cx, 0.1); pres(vG.y1, G.cy, 0.1);
      expect(comp(vG)[0]).toBeCloseTo(3, 1);
      expect(Math.abs(comp(vG)[1])).toBeLessThan(0.02);
    });
    it("donne à chaque point la vitesse vi = vG + ω ∧ GAi (composantes calculées)", () => {
      const P = noirs.map(m);
      P.forEach(([x, y], i) => {
        const [vx, vy] = comp(vi[i]);
        expect(vx).toBeCloseTo(3 - W * y, 1);
        expect(vy).toBeCloseTo(0 + W * x, 1);
      });
      expect(comp(vi[0])[0]).toBeCloseTo(11 / 3, 1);
      expect(comp(vi[2])[0]).toBeCloseTo(5 / 3, 1);
    });
    it("est compatible avec un mouvement de solide indéformable : (vi − vj)·(Ai − Aj) = 0", () => {
      const P = noirs.map(m), V = vi.map(comp);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        const dv = [V[i][0] - V[j][0], V[i][1] - V[j][1]], dp = [P[i][0] - P[j][0], P[i][1] - P[j][1]];
        expect(Math.abs(dv[0] * dp[0] + dv[1] * dp[1])).toBeLessThan(0.02);
      }
    });
    it("fait se compenser les contributions de la rotation : Σ mi vi = 3 vG = (9 ; 0) kg·m/s", () => {
      const V = vi.map(comp);
      pres(V.reduce((a, c) => a + c[0], 0), 9, 0.03);
      pres(V.reduce((a, c) => a + c[1], 0), 0, 0.03);
      const P = noirs.map(m);
      pres(P.reduce((a, [, y]) => a + -W * y, 0), 0, 0.01); // Σ (−ω yi) = 0
      pres(P.reduce((a, [x]) => a + W * x, 0), 0, 0.01); // Σ (ω xi) = 0
    });
    it("représente le point matériel équivalent de 3 kg avec p = m vG = 9 i à une échelle distincte", () => {
      const vg = fleches(B, VERT)[0], p = fleches(B, CYAN)[0];
      expect(vg.longueur / KV).toBeCloseTo(3, 1);
      expect(p.longueur / KP).toBeCloseTo(9, 1);
      expect(p.longueur / KP).toBeCloseTo(3 * (vg.longueur / KV), 1);
      expect(dot(p, vg)).toBeCloseTo(1, 3);
      expect(KV).not.toBe(KP);
      const t = texte(B);
      expect(t).toContain("m=3kg");
      expect(t).toContain("=9");
    });
    it("indique le sens de rotation (arc orange) et ω = 2 rad/s", () => {
      expect(A).toContain(`id="rotation"`);
      expect(A).toContain(`stroke="${ORANGE}"`);
      expect(texte(A)).toContain("ω=2rad/s");
    });
  });

  describe("figure 3 : démonstration du théorème du centre d'inertie", () => {
    const svg = lire("demonstration-theoreme-centre-inertie");
    const bloc = (n: number) => {
      const g = groupe(svg, `bloc-${n}`);
      const m = g.match(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)!;
      return { g, x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]) };
    };
    const [b1, b2, b3, b4] = [1, 2, 3, 4].map(bloc);
    it("présente quatre blocs numérotés 1 à 4, disposés en deux lignes de deux blocs", () => {
      [b1, b2, b3, b4].forEach((b, i) => expect(b.g).toContain(`>${i + 1}</text>`));
      expect(b1.y).toBe(b2.y); expect(b3.y).toBe(b4.y);
      expect(b1.x).toBe(b3.x); expect(b2.x).toBe(b4.x);
      expect(b1.x + b1.w).toBeLessThan(b2.x);
      expect(b1.y + b1.h).toBeLessThan(b3.y);
      expect(Number(svg.match(/viewBox="0 0 1000 (\d+)"/)![1])).toBeLessThanOrEqual(700); // pas d'organigramme vertical interminable
    });
    const parcours = groupe(svg, "parcours");
    const fl = fleches(parcours, ENCRE);
    const dans = (p: number[], b: { x: number; y: number; w: number; h: number }, marge = 8) => p[0] >= b.x - marge && p[0] <= b.x + b.w + marge && p[1] >= b.y - marge && p[1] <= b.y + b.h + marge;
    it("relie les étapes dans l'ordre 1 → 2 → 3 → 4 → résultat par quatre flèches", () => {
      expect(fl).toHaveLength(4);
      const [a, b, c, d] = fl;
      expect(dans([a.x1, a.y1], b1)).toBe(true); expect(dans(bout(a), b2)).toBe(true);
      expect(dans(bout(b), b3)).toBe(true);
      expect(dans([c.x1, c.y1], b3)).toBe(true); expect(dans(bout(c), b4)).toBe(true);
      expect(dans([d.x1, d.y1], b4)).toBe(true);
      const R = svg.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="14" fill="#fff"/)!.slice(1).map(Number);
      expect(dans(bout(d), { x: R[0], y: R[1], w: R[2], h: R[3] })).toBe(true);
      expect(dot(a, { ux: 1, uy: 0 })).toBeCloseTo(1, 3); expect(dot(c, { ux: 1, uy: 0 })).toBeCloseTo(1, 3);
      expect(dot(b, { ux: 0, uy: 1 })).toBeCloseTo(1, 3); expect(dot(d, { ux: 0, uy: 1 })).toBeCloseTo(1, 3);
    });
    it("raccorde le bloc 2 au bloc 3 par un coude qui part du bas du bloc 2 et arrive au-dessus du bloc 3", () => {
      const segments = traits(parcours).filter((t) => !t.pointe);
      const depart = segments.find((t) => Math.abs(t.x1 - (b2.x + b2.w / 2)) < 0.2 && Math.abs(t.y1 - (b2.y + b2.h)) < 0.2)!;
      expect(depart).toBeDefined();
      const horiz = segments.find((t) => Math.abs(t.y1 - depart.y2) < 0.2 && Math.abs(t.y2 - depart.y2) < 0.2)!;
      expect(horiz).toBeDefined();
      pres(horiz.x2, b3.x + b3.w / 2, 3);
      pres(fl[1].x1, b3.x + b3.w / 2, 0.2);
    });
    it("écrit les relations mathématiques exactes de chaque étape", () => {
      expect(texte(b1.g)).toContain("ΣFext=dp/dt");
      expect(texte(b2.g)).toContain("p=mvG");
      expect(texte(b2.g)).toContain("ΣFext=d(mvG)/dt");
      expect(texte(b3.g)).toContain("dm/dt=0");
      expect(texte(b3.g)).toContain("ΣFext=mdvG/dt");
      expect(texte(b4.g)).toContain("aG=dvG/dt");
      expect(texte(groupe(svg, "resultat"))).toContain("ΣFext=maG");
    });
    it("fait apparaître les deux conditions de validité : référentiel galiléen et masse constante", () => {
      const c = groupe(svg, "conditions");
      expect(c).toContain("Référentiel galiléen");
      expect(c).toContain("Masse constante");
      expect(c).toContain("Conditions de validité");
    });
  });

  describe("figure 4 : conservation de la quantité de mouvement de deux chariots", () => {
    const svg = lire("conservation-quantite-mouvement");
    const MA = 2, MB = 4, KV = 36, KP = 9;
    const R = { Bav: rect(svg, "chariot-B-avant"), Aav: rect(svg, "chariot-A-avant"), Bap: rect(svg, "chariot-B-apres"), Aap: rect(svg, "chariot-A-apres") };
    const centre = (r: { x: number; w: number }) => r.x + r.w / 2;
    it("affiche les masses de 4 kg (chariot B) et de 2 kg (chariot A) dans les deux panneaux", () => {
      expect(svg.match(/B · 4 kg/g)).toHaveLength(2);
      expect(svg.match(/A · 2 kg/g)).toHaveLength(2);
    });
    it("conserve la position relative des chariots : B à gauche, A à droite, avant et après", () => {
      expect(R.Bav.x + R.Bav.w).toBeLessThan(R.Aav.x);
      expect(R.Bap.x + R.Bap.w).toBeLessThan(R.Aap.x);
      expect(R.Bap.x).toBeLessThan(R.Bav.x); // B part vers la gauche
      expect(R.Aap.x).toBeGreaterThan(R.Aav.x); // A part vers la droite
      expect(R.Bav.y).toBe(R.Aav.y - 0);
    });
    it("garde fixe le centre d'inertie du système (déplacements inversement proportionnels aux masses)", () => {
      const cm = (b: number, a: number) => (MB * b + MA * a) / (MB + MA);
      pres(cm(centre(R.Bav), centre(R.Aav)), cm(centre(R.Bap), centre(R.Aap)), 0.01);
      pres(centre(R.Bap) - centre(R.Bav), -(MA / MB) * (centre(R.Aap) - centre(R.Aav)), 0.01);
    });
    it("n'a aucun vecteur dans le panneau « avant » (vitesses initiales nulles) et indique p initiale = 0", () => {
      expect(fleches(groupe(svg, "avant"))).toHaveLength(0);
      expect(texte(groupe(svg, "avant"))).toContain("Vitessesinitialesnulles");
      expect(texte(groupe(svg, "avant"))).toContain("pi=");
    });
    const vit = fleches(groupe(svg, "vitesses"), VERT);
    const [vB, vA] = [...vit].sort((a, b) => a.x1 - b.x1);
    const qte = fleches(groupe(svg, "quantites"), CYAN);
    const [pB, pA] = [...qte].sort((a, b) => a.x1 - b.x1);
    it("trace vA,x = +3 m/s et vB,x = −1,5 m/s : rapport exact de 2 entre les longueurs, sens opposés", () => {
      expect(vit).toHaveLength(2);
      pres(vA.x1, centre(R.Aap), 0.1); pres(vB.x1, centre(R.Bap), 0.1);
      expect(vA.ux).toBeGreaterThan(0.999); expect(vB.ux).toBeLessThan(-0.999);
      pres(vA.longueur / KV, 3, 0.02); pres(vB.longueur / KV, 1.5, 0.02);
      pres(vA.longueur / vB.longueur, 2, 0.001);
    });
    it("trace pA = +6 et pB = −6 kg·m/s : même norme, sens opposés, somme nulle, à une échelle distincte", () => {
      expect(qte).toHaveLength(2);
      pres(pA.longueur / KP, MA * 3, 0.02); pres(pB.longueur / KP, MB * 1.5, 0.02);
      pres(pA.longueur, pB.longueur, 0.001);
      expect(dot(pA, pB)).toBeCloseTo(-1, 3);
      pres(pA.ux * pA.longueur + pB.ux * pB.longueur, 0, 0.001); // p finale = 0
      expect(KV).not.toBe(KP);
      pres(MA * (vA.ux * vA.longueur / KV) + MB * (vB.ux * vB.longueur / KV), 0, 0.03);
    });
    it("garde les deux chariots et le ressort à l'intérieur de la frontière du système, dans les deux panneaux", () => {
      const front = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="16" fill="none" stroke="#64748B" stroke-width="3" stroke-dasharray="10 7"\/>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]) }));
      expect(front).toHaveLength(2);
      const dedans = (b: typeof front[0], r: { x: number; y: number; w: number; h: number }) => r.x >= b.x && r.x + r.w <= b.x + b.w && r.y >= b.y && r.y + r.h <= b.y + b.h;
      expect(dedans(front[0], { ...R.Bav, h: 50 })).toBe(true); expect(dedans(front[0], { ...R.Aav, h: 50 })).toBe(true);
      expect(dedans(front[1], { ...R.Bap, h: 50 })).toBe(true); expect(dedans(front[1], { ...R.Aap, h: 50 })).toBe(true);
      // ressorts : tracés « M … L … » polylignes de la couleur de l'encre, entre les chariots
      const ressorts = [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)((?:L[\d.]+ [\d.]+){8,})" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"\/>/g)];
      expect(ressorts).toHaveLength(2);
      const xs = (m: RegExpMatchArray) => [Number(m[1]), ...[...m[3].matchAll(/L([\d.]+) /g)].map((k) => Number(k[1]))];
      const [x0av, x1av] = [Math.min(...xs(ressorts[0])), Math.max(...xs(ressorts[0]))];
      pres(x0av, R.Bav.x + R.Bav.w, 0.2); pres(x1av, R.Aav.x, 0.2); // ressort comprimé entre les deux chariots (avant)
      pres(Math.max(...xs(ressorts[1])), R.Aap.x, 0.2); // après : attaché au chariot A, dans le système
      expect(Math.min(...xs(ressorts[1]))).toBeGreaterThan(front[1].x);
    });
    it("détaille les calculs numériques et la conclusion pi = pf", () => {
      const t = texte(svg);
      expect(t).toContain("−1,5");
      expect(t).toContain("4×(−1,5)=−6");
      expect(t).toContain("2×3=6");
      expect(t).toContain("6−6=0");
      expect(t).toContain("pi");
      expect(t).toContain("pf");
    });
    it("oriente l'axe horizontal vers la droite", () => {
      const axe = fleches(svg, GRIS).find((a) => a.w === 3)!;
      expect(axe.ux).toBeGreaterThan(0.999);
    });
  });

  describe("figure 5 : travail des forces et variation d'énergie cinétique", () => {
    const svg = lire("travail-energie-cinetique");
    const A = groupe(svg, "panneau-A"), B = groupe(svg, "panneau-B"), C = groupe(svg, "panneau-C");
    const d = (g: string) => fleches(g, BLEU)[0];
    const F = (g: string) => fleches(g, ROUGE)[0];
    const vitesses = (g: string) => [...fleches(g, VERT)].sort((a, b) => a.x1 - b.x1);
    it("A : résultante de même sens que le déplacement (θ = 0°), W = Fd > 0, vitesse finale supérieure", () => {
      expect(Math.acos(Math.min(1, dot(F(A), d(A)))) * (180 / Math.PI)).toBeCloseTo(0, 3);
      const [v1, v2] = vitesses(A);
      expect(v2.longueur).toBeGreaterThan(v1.longueur);
      expect(dot(v1, d(A))).toBeGreaterThan(0.999); expect(dot(v2, d(A))).toBeGreaterThan(0.999); // pas de changement de sens
      const t = texte(A);
      expect(t).toContain("θ=0°"); expect(t).toContain("W=Fd>0"); expect(t).toContain("ΔEc>0"); expect(t).toContain("vf>vi");
    });
    it("B : résultante de sens opposé au déplacement (θ = 180°), W = −Fd < 0, vitesse finale inférieure, sans changement de sens", () => {
      expect(Math.acos(Math.max(-1, dot(F(B), d(B)))) * (180 / Math.PI)).toBeCloseTo(180, 3);
      const [v1, v2] = vitesses(B);
      expect(v2.longueur).toBeLessThan(v1.longueur);
      expect(dot(v1, d(B))).toBeGreaterThan(0.999); expect(dot(v2, d(B))).toBeGreaterThan(0.999);
      const t = texte(B);
      expect(t).toContain("θ=180°"); expect(t).toContain("W=−Fd<0"); expect(t).toContain("ΔEc<0"); expect(t).toContain("vf<vi");
    });
    it("A et B : même résultante F (mêmes normes), appliquée au centre du solide, et mêmes déplacement d", () => {
      pres(F(A).longueur, F(B).longueur, 0.001);
      pres(d(A).longueur, d(B).longueur, 0.001);
      for (const g of [A, B]) {
        const r = g.match(/<rect x="([\d.]+)" y="([\d.]+)" width="70" height="44" rx="6" fill="#F1F5F9"/)!.slice(1).map(Number);
        pres(F(g).x1, r[0] + 35, 0.2); pres(F(g).y1, r[1] + 22, 0.2);
      }
    });
    it("C : arc de cercle, résultante normale (centripète) perpendiculaire à la vitesse à chaque instant (θ = 90°)", () => {
      const pts = cercles(C).filter((c) => c.fill === BLEU && c.r === 7);
      const O = cercles(C).find((c) => c.fill === GRIS && c.r === 6)!;
      expect(pts).toHaveLength(2);
      const vs = fleches(C, VERT), fs = fleches(C, ROUGE);
      expect(vs).toHaveLength(2); expect(fs).toHaveLength(2);
      for (const p of pts) {
        pres(Math.hypot(p.cx - O.cx, p.cy - O.cy), 110, 0.15);
        const v = vs.find((t) => Math.hypot(t.x1 - p.cx, t.y1 - p.cy) < 0.2)!, f = fs.find((t) => Math.hypot(t.x1 - p.cx, t.y1 - p.cy) < 0.2)!;
        expect(Math.abs(dot(v, f))).toBeLessThan(0.005); // v ⟂ F
        const n = { ux: (O.cx - p.cx) / 110, uy: (O.cy - p.cy) / 110 };
        expect(dot(f, n)).toBeGreaterThan(0.999); // F dirigée vers le centre
        expect(Math.abs(v.ux * n.ux + v.uy * n.uy)).toBeLessThan(0.005); // v tangente
      }
      pres(vs[0].longueur, vs[1].longueur, 0.001); // valeur de la vitesse constante
      expect(C).toContain('id="trajectoire"');
      const t = texte(C);
      expect(t).toContain("θ=90°"); expect(t).toContain("W=0"); expect(t).toContain("ΔEc=0"); expect(t).toContain("vf=vi");
      expect([...C.matchAll(/stroke="#1E293B" stroke-width="1.8"/g)]).toHaveLength(2); // marques d'angle droit
    });
    it("rappelle que le solide est en translation et que le vecteur rouge est la résultante des forces extérieures", () => {
      expect(texte(svg)).toContain("Solideentranslation");
      expect(texte(svg)).toContain("résultantedesforcesextérieures");
    });
    it("synthèse : ΔEc = ΣW(Fext), W = Fd cos θ, et mise en garde sur l'égalité des énergies cinétiques", () => {
      const t = texte(svg);
      expect(t).toContain("ΔEc=ΣW(");
      expect(t).toContain("W=Fdcosθ");
      expect(t).toContain("Ecfinale=Ecinitialen’impliquepasunevitesseconstante");
    });
  });
});

describe("intégration des onze illustrations dans les démonstrations de la leçon 70", () => {
  const D = `${BASE}/demonstrations/`, C = `${BASE}/cours/`;
  const REFS: [string, string, string][] = [
    [D + "relation-barycentrique.svg", "Construction vectorielle permettant d'établir la relation barycentrique", "Figure 1 : Application de la relation de Chasles au centre d'inertie"],
    [C + "centre-inertie-deux-masses.svg", "Position du centre d'inertie de deux points matériels", "Position du centre d'inertie de deux points matériels"],
    [D + "quantite-mouvement-totale.svg", "Quantité de mouvement totale d'un solide en translation et rotation", "Figure 2 : Quantité de mouvement d'un solide et mouvement de son centre d'inertie"],
    [C + "forces-interieures-exterieures.svg", "Compensation des forces intérieures d'un système matériel", "Compensation des forces intérieures d'un système matériel"],
    [C + "actions-reciproques.svg", "Principe des actions réciproques et compensation vectorielle des forces intérieures", "Principe des actions réciproques et compensation vectorielle des forces intérieures"],
    [D + "demonstration-theoreme-centre-inertie.svg", "Étapes de démonstration du théorème du centre d'inertie", "Figure 3 : De la relation fondamentale de la dynamique au théorème du centre d'inertie"],
    [D + "conservation-quantite-mouvement.svg", "Conservation de la quantité de mouvement de deux chariots qui se repoussent", "Figure 4 : Conservation de la quantité de mouvement lors de la séparation de deux chariots"],
    [C + "dynamique-frenet.svg", "Projection de la résultante des forces dans le repère de Frenet", "Projection de la résultante des forces dans le repère de Frenet"],
    [C + "bilan-forces-plan-incline.svg", "Décomposition du poids et bilan des forces sur un plan incliné", "Décomposition du poids et bilan des forces sur un plan incliné"],
    [D + "travail-energie-cinetique.svg", "Influence du travail total des forces extérieures sur l'énergie cinétique", "Figure 5 : Travail moteur, travail résistant et travail nul"],
    [C + "bilan-forces-plan-incline.svg", "Application du théorème de l'énergie cinétique au plan incliné sans frottement", "Application du théorème de l'énergie cinétique au plan incliné sans frottement"],
  ];
  const md = REFS.map(([p, alt, leg]) => `![${alt}](${p} "${leg}")`).join("\n\n");
  const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: md }));
  it("référence onze images existantes : cinq nouveaux SVG et six réutilisations (dont deux fois le bilan du plan incliné)", () => {
    expect(REFS).toHaveLength(11);
    for (const [p] of REFS) expect(existsSync(join(process.cwd(), "public", p)), p).toBe(true);
    expect(REFS.filter(([p]) => p.includes("/demonstrations/"))).toHaveLength(5);
    expect(REFS.filter(([p]) => p.includes("/cours/"))).toHaveLength(6);
    for (const nom of REUTILISES) expect(REFS.some(([p]) => p.endsWith(`${nom}.svg`))).toBe(true);
    expect(REFS.filter(([p]) => p.endsWith("bilan-forces-plan-incline.svg"))).toHaveLength(2);
  });
  it("rend chaque image avec chargement différé, texte alternatif et légende visible", () => {
    expect(html.match(/<img /g)).toHaveLength(11);
    expect(html.match(/loading="lazy"/g)).toHaveLength(11);
    for (const [p, alt, leg] of REFS) {
      expect(html).toContain(`src="${p}"`);
      expect(html).toContain(`alt="${alt.replace(/'/g, "&#x27;")}"`);
      expect(html).toContain(leg.replace(/'/g, "&#x27;"));
    }
  });
  it("numérote Figure 1 à Figure 5 les seuls nouveaux schémas ; les six réutilisations ont une légende descriptive non numérotée", () => {
    const numerotees = REFS.filter(([, , leg]) => /^Figure \d/.test(leg));
    expect(numerotees.map(([, , leg]) => leg.slice(0, 8))).toEqual(["Figure 1", "Figure 2", "Figure 3", "Figure 4", "Figure 5"]);
    expect(numerotees.every(([p]) => p.includes("/demonstrations/"))).toBe(true);
    expect(REFS.filter(([p]) => p.includes("/cours/")).every(([, , leg]) => !/^Figure/.test(leg))).toBe(true);
  });
  it("ne crée aucune carte supplémentaire : les images ne contiennent ni titre H2 ni titre H3", () => {
    expect(md).not.toMatch(/^#{1,3} /m);
  });
});

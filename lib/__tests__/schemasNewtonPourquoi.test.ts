import { createElement } from "react";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";

const DOSSIER = "public/images/physique/terminale-d/mouvement-centre-inertie/pourquoi";
const URL_BASE = "/images/physique/terminale-d/mouvement-centre-inertie/pourquoi";
const SCHEMAS = ["cinematique-dynamique", "principe-inertie", "trajectoire-centre-inertie", "masse-force-acceleration"] as const;

const lire = (nom: string) => readFileSync(join(process.cwd(), DOSSIER, `${nom}.svg`), "utf8");
const sans = (x: string) => x.replace(/\s+/g, "");
const decoder = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** Texte brut d'un SVG (balises, espaces retirés ; comparer avec `sans()`). */
const texte = (svg: string) => decoder(svg.replace(/<title[\s\S]*?<\/desc>/, "").replace(/<[^>]+>/g, "")).replace(/\s+/g, "");

const ROUGE = "#DC2626";
const VIOLET = "#7C3AED";
const VERT = "#16A34A";
const BLEU = "#2563EB";
const ORANGE = "#D97706";
const ROSE = "#BE185D";
const PALETTE = new Set(["#fff", "#ffffff", "#2563eb", "#16a34a", "#dc2626", "#7c3aed", "#d97706", "#be185d", "#64748b", "#1e293b", "#cbd5e1", "#f1f5f9", "#94a3b8", "#b45309", "#e2e8f0"]);

interface Fleche { x1: number; y1: number; x2: number; y2: number; w: number; couleur: string; longueur: number }
/** Flèches « M x1 y1 L x2 y2 » munies d'une pointe (marker-end) : la pointe ajoute 12 au tracé (voir lib.mjs). */
function fleches(svg: string): Fleche[] {
  return [...svg.matchAll(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)" fill="none" stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)"[^>]*marker-end/g)].map((m) => {
    const [x1, y1, x2, y2] = [m[1], m[2], m[3], m[4]].map(Number);
    return { x1, y1, x2, y2, w: Number(m[6]), couleur: m[5], longueur: Math.hypot(x2 - x1, y2 - y1) + 12 };
  });
}
interface Cercle { cx: number; cy: number; r: number; fill: string }
const cercles = (svg: string): Cercle[] => [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="(#[0-9A-Fa-f]+)"/g)].map((m) => ({ cx: Number(m[1]), cy: Number(m[2]), r: Number(m[3]), fill: m[4] }));

describe("illustrations « Pourquoi cette notion ? » : mouvement du centre d'inertie (Physique Tle D)", () => {
  for (const nom of SCHEMAS) {
    describe(nom, () => {
      const svg = lire(nom);
      it("est un SVG vectoriel accessible (viewBox, titre, description) sans élément actif", () => {
        expect(svg.startsWith("<svg ")).toBe(true);
        expect(svg).toMatch(/viewBox="0 0 1000 \d+"/);
        expect(svg).toContain('role="img"');
        expect(svg).toMatch(/<title id="t">[^<]+<\/title>/);
        expect(svg).toMatch(/<desc id="d">[^<]{150,}<\/desc>/);
        expect(svg).not.toMatch(/<script|<image|<foreignObject|data:image|@import/i);
        expect(svg).not.toMatch(/(?:href|src)="(?!#)/i);
        expect(svg).not.toMatch(/Gradient|<filter|opacity=/i);
      });
      it("a un fond blanc intégré, reste léger et n'utilise que les couleurs de la charte", () => {
        expect(svg).toMatch(/<rect width="1000" height="\d+" rx="12" fill="#fff"\/>/);
        expect(Buffer.byteLength(svg)).toBeLessThan(30 * 1024);
        const couleurs = [...svg.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{3,6})"/g)].map((m) => m[1].toLowerCase());
        expect(couleurs.filter((c) => !PALETTE.has(c))).toEqual([]);
      });
      it("a des polices lisibles (la plupart ≥ 16, titres ≥ 24)", () => {
        const tailles = [...svg.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
        expect(Math.max(...tailles)).toBeGreaterThanOrEqual(24);
        expect(tailles.filter((t) => t >= 16).length).toBeGreaterThan(tailles.length / 2);
        expect(Math.min(...tailles.filter((t) => t >= 10))).toBeGreaterThanOrEqual(13);
      });
      it("ne superpose aucun texte courant (boîtes estimées, hors expressions mathématiques)", () => {
        const T = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-family="Arial,Helvetica,sans-serif" font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map((m) => {
          const size = Number(m[3]);
          const s = decoder(m[5]);
          const w = [...s].reduce((a, ch) => a + (ch === " " ? 0.28 : "ijltI.,;:'′!|()".includes(ch) ? 0.3 : "mwMW".includes(ch) ? 0.8 : 0.52) * size, 0);
          const x = /text-anchor="middle"/.test(m[4]) ? Number(m[1]) - w / 2 : /text-anchor="end"/.test(m[4]) ? Number(m[1]) - w : Number(m[1]);
          return { s, x0: x, x1: x + w, y0: Number(m[2]) - 0.8 * size, y1: Number(m[2]) + 0.2 * size };
        });
        expect(T.length).toBeGreaterThan(3);
        const conflits: string[] = [];
        for (let i = 0; i < T.length; i++)
          for (let j = i + 1; j < T.length; j++) {
            const ox = Math.min(T[i].x1, T[j].x1) - Math.max(T[i].x0, T[j].x0);
            const oy = Math.min(T[i].y1, T[j].y1) - Math.max(T[i].y0, T[j].y0);
            if (ox > 3 && oy > 3) conflits.push(`${T[i].s} / ${T[j].s}`);
          }
        expect(conflits).toEqual([]);
        for (const t of T) {
          expect(t.x0).toBeGreaterThanOrEqual(0);
          expect(t.x1).toBeLessThanOrEqual(1000);
        }
      });
    });
  }

  it("cinematique-dynamique : questions, chaîne position → vitesse → accélération, relation et cohérence forces / accélération", () => {
    const svg = lire("cinematique-dynamique");
    const t = texte(svg);
    for (const s of ["Comment le mobile se déplace-t-il ?", "Pourquoi le mouvement du mobile change-t-il ?", "Cinématique", "Dynamique", "Position", "Vitesse", "Accélération", "= m"]) expect(t).toContain(sans(s));
    expect(t).toContain("Σ");
    // positions M0…M4 : abscisses équidistantes (intervalles de temps égaux) et ordonnées paraboliques (accélération constante)
    const pos = cercles(svg).filter((c) => c.fill === BLEU && c.r === 9).slice(0, 5);
    expect(pos).toHaveLength(5);
    const dx = pos.map((c, i) => (i ? c.cx - pos[i - 1].cx : 0)).slice(1);
    for (const d of dx) expect(d).toBeCloseTo(190, 0);
    const dy = pos.map((c, i) => (i ? c.cy - pos[i - 1].cy : 0)).slice(1);
    for (let i = 1; i < dy.length; i++) expect(dy[i] - dy[i - 1]).toBeCloseTo(44, 0);
    // forces : poids et réaction de même norme (équilibre vertical) ; résultante = traction − frottement, même sens que l'accélération
    const F = fleches(svg).filter((f) => f.couleur === ROUGE);
    const verticales = F.filter((f) => Math.abs(f.x2 - f.x1) < 0.2).map((f) => ({ h: f.y2 - f.y1, n: f.longueur }));
    expect(verticales).toHaveLength(2);
    expect(verticales[0].n).toBeCloseTo(verticales[1].n, 3);
    expect(Math.sign(verticales[0].h)).toBe(-Math.sign(verticales[1].h));
    const horiz = F.filter((f) => Math.abs(f.y2 - f.y1) < 0.2 && f.w === 5);
    const traction = horiz.find((f) => f.x2 > f.x1)!, frottement = horiz.find((f) => f.x2 < f.x1)!;
    const resultante = F.find((f) => f.w === 8)!;
    expect(resultante.longueur).toBeCloseTo(traction.longueur - frottement.longueur, 3);
    const acc = fleches(svg).find((f) => f.couleur === VIOLET && f.w === 8)!;
    expect(Math.sign(acc.x2 - acc.x1)).toBe(Math.sign(resultante.x2 - resultante.x1));
    expect(acc.y1).not.toBe(resultante.y1); // forces et accélération sont graphiquement distinctes
  });

  describe("principe-inertie : quatre surfaces, même bille, même vitesse initiale", () => {
    const svg = lire("principe-inertie");
    const bille = cercles(svg).filter((c) => c.fill === BLEU);
    const lignes = [...new Set(bille.map((c) => c.cy))].sort((a, b) => a - b);
    const rangees = lignes.map((cy) => bille.filter((c, i, tout) => c.cy === cy && c.cx < 900 && tout.findIndex((d) => d.cy === cy && d.cx === c.cx) === i).sort((a, b) => a.cx - b.cx)); // sans doublon : le point d'application de P et R se superpose à une position
    const V0 = 110, X0 = 150;

    it("a quatre rangées de positions qui partent toutes de la même abscisse", () => {
      const principales = rangees.filter((r) => r.length >= 3);
      expect(principales).toHaveLength(4);
      for (const r of principales) expect(r[0].cx).toBeCloseTo(X0, 1);
    });
    it("sable, sol rugueux, sol lisse : espacements décroissants à intervalles de temps égaux (distance d'arrêt croissante)", () => {
      const principales = rangees.filter((r) => r.length >= 3);
      const k = [44, 22, 11];
      const dernier = principales.slice(0, 3).map((r) => r[r.length - 1].cx);
      principales.slice(0, 3).forEach((r, i) => {
        const ecarts = r.map((c, n) => (n ? c.cx - r[n - 1].cx : 0)).slice(1);
        for (let n = 1; n < ecarts.length; n++) expect(ecarts[n]).toBeLessThan(ecarts[n - 1]);
        r.forEach((c, n) => expect(c.cx).toBeCloseTo(X0 + V0 * n - 0.5 * k[i] * n * n, 0));
      });
      expect(dernier[0]).toBeLessThan(dernier[1]);
      expect(dernier[1]).toBeLessThan(dernier[2]);
    });
    it("surface idéale : espacements strictement constants ; Σ F ext = 0 ; v G = constante ; poids et réaction de même norme", () => {
      const r = rangees.filter((r) => r.length >= 3)[3];
      const ecarts = r.map((c, n) => (n ? c.cx - r[n - 1].cx : 0)).slice(1);
      for (const e of ecarts) expect(e).toBeCloseTo(V0, 1);
      const t = texte(svg);
      expect(t).toContain(sans("= 0"));
      expect(t).toContain(sans("= constante"));
      expect(t).toContain(sans("Le poids existe toujours"));
      expect(t).toContain(sans("compensé par la réaction du support"));
      const vert = fleches(svg).filter((f) => f.couleur === ROUGE && Math.abs(f.x2 - f.x1) < 0.2);
      expect(vert).toHaveLength(2);
      expect(vert[0].longueur).toBeCloseTo(vert[1].longueur, 3);
      expect(Math.sign(vert[0].y2 - vert[0].y1)).toBe(-Math.sign(vert[1].y2 - vert[1].y1));
    });
    it("a la même vitesse initiale dans les quatre situations et des frottements décroissants, nuls dans le cas idéal", () => {
      const f = fleches(svg);
      const v0 = f.filter((a) => a.couleur === VERT);
      expect(v0).toHaveLength(4);
      for (const a of v0) expect(a.longueur).toBeCloseTo(v0[0].longueur, 3);
      const frot = f.filter((a) => a.couleur === ROUGE && a.x2 < a.x1 && Math.abs(a.y2 - a.y1) < 0.2).map((a) => a.longueur);
      expect(frot).toHaveLength(3);
      expect(frot[0]).toBeGreaterThan(frot[1]);
      expect(frot[1]).toBeGreaterThan(frot[2]);
    });
    it("précise que la comparaison est qualitative", () => {
      expect(texte(svg)).toContain(sans("Comparaison qualitative"));
    });
  });

  describe("trajectoire-centre-inertie : règle homogène lancée et tournant (modèle x_G, y_G, θ)", () => {
    const svg = lire("trajectoire-centre-inertie");
    const S = 116, X = 100, g = 10, v0x = 7, v0y = 5, dt = 0.125, L = 0.7, omega = 2 * Math.PI, theta0 = 0.35;
    const GY1 = 285;
    const c = cercles(svg);
    const pt = (couleur: string, r: number) => c.filter((p) => p.fill === couleur && p.r === r);
    const G = pt(BLEU, 7), A = pt(ORANGE, 7), B = pt(ROSE, 7);

    it("représente neuf positions de la règle à intervalles de temps égaux", () => {
      expect(G).toHaveLength(9);
      expect(A).toHaveLength(9);
      expect(B).toHaveLength(9);
      for (let k = 1; k < 9; k++) expect(G[k].cx - G[k - 1].cx).toBeCloseTo(S * v0x * dt, 0);
    });
    it("place G sur la parabole du modèle (seconde différence constante −g·dt²) à chaque instant", () => {
      G.forEach((p, k) => {
        const t = k * dt;
        expect(p.cx).toBeCloseTo(X + S * v0x * t, 0);
        expect(p.cy).toBeCloseTo(GY1 - S * (v0y * t - 0.5 * g * t * t), 0);
      });
      const d2 = G.map((p, k) => (k > 1 ? p.cy - 2 * G[k - 1].cy + G[k - 2].cy : 0)).slice(2);
      for (const v of d2) expect(v).toBeCloseTo(S * g * dt * dt, 0);
    });
    it("garde G au milieu de la règle et la longueur constante (L = 0,70 m) à chaque instant", () => {
      for (let k = 0; k < 9; k++) {
        expect((A[k].cx + B[k].cx) / 2).toBeCloseTo(G[k].cx, 0);
        expect((A[k].cy + B[k].cy) / 2).toBeCloseTo(G[k].cy, 0);
        expect(Math.hypot(A[k].cx - B[k].cx, A[k].cy - B[k].cy)).toBeCloseTo(S * L, 0);
        expect(Math.hypot(A[k].cx - G[k].cx, A[k].cy - G[k].cy)).toBeCloseTo((S * L) / 2, 0);
      }
    });
    it("fait tourner la règle de ω·dt entre deux instants et place A et B selon θ(t) = θ0 + ωt", () => {
      for (let k = 0; k < 9; k++) {
        const th = theta0 + omega * k * dt;
        expect(A[k].cx - G[k].cx).toBeCloseTo(((S * L) / 2) * Math.cos(th), 0);
        expect(A[k].cy - G[k].cy).toBeCloseTo(-((S * L) / 2) * Math.sin(th), 0);
      }
      const ang = (p: Cercle, q: Cercle) => Math.atan2(-(p.cy - q.cy), p.cx - q.cx);
      for (let k = 1; k < 9; k++) {
        let d = ang(A[k], G[k]) - ang(A[k - 1], G[k - 1]);
        d = ((d % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        expect(d).toBeCloseTo((omega * dt) % (2 * Math.PI), 1);
      }
    });
    it("trace G selon une parabole exacte et A, B selon des courbes qui s'en écartent nettement", () => {
      const courbes = [...svg.matchAll(/<path d="M([^"]+)" fill="none" stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)" stroke-linejoin="round"/g)]
        .filter((m) => !m[0].includes("stroke-dasharray"))
        .map((m) => ({ couleur: m[2], w: Number(m[3]), pts: m[1].split("L").map((s) => s.trim().split(" ").map(Number)) }))
        .filter((o) => o.pts.length > 100);
      const blue = courbes.find((o) => o.couleur === BLEU)!, orange = courbes.find((o) => o.couleur === ORANGE)!, rose = courbes.find((o) => o.couleur === ROSE)!;
      expect(blue && orange && rose).toBeTruthy();
      const ecartParabole = (pts: number[][]) => {
        // ajuste y = a x² + b x + c sur trois points (début, milieu, fin), puis mesure l'écart maximal
        const i = [0, Math.floor(pts.length / 2), pts.length - 1];
        const [x1, y1, x2, y2, x3, y3] = i.flatMap((j) => pts[j]);
        const a = ((y3 - y1) / (x3 - x1) - (y2 - y1) / (x2 - x1)) / (x3 - x2);
        const b = (y2 - y1) / (x2 - x1) - a * (x1 + x2);
        const cc = y1 - a * x1 * x1 - b * x1;
        return Math.max(...pts.map(([x, y]) => Math.abs(y - (a * x * x + b * x + cc))));
      };
      expect(ecartParabole(blue.pts)).toBeLessThan(0.3);
      expect(ecartParabole(orange.pts)).toBeGreaterThan(8);
      expect(ecartParabole(rose.pts)).toBeGreaterThan(8);
      // les extrémités restent à distance constante de G le long de toute la trajectoire
      const n = blue.pts.length;
      for (const i of [0, 10, 40, 80, 120, 159]) {
        expect(Math.hypot(orange.pts[i][0] - blue.pts[i][0], orange.pts[i][1] - blue.pts[i][1])).toBeCloseTo((S * L) / 2, 0);
        expect(Math.hypot(rose.pts[i][0] - blue.pts[i][0], rose.pts[i][1] - blue.pts[i][1])).toBeCloseTo((S * L) / 2, 0);
      }
      expect(n).toBe(161);
    });
    it("a une hauteur réduite (≤ 900), conserve les légendes et les hypothèses et n'affiche plus le bloc détaillé des équations", () => {
      expect(svg).toMatch(/viewBox="0 0 1000 (7|8)\d\d"/);
      const t = texte(svg);
      for (const s of ["pesanteur uniforme", "résistance de l’air négligée", "G : parabole", "A : trajectoire complexe", "B : trajectoire complexe", "0,125 s", "GA = GB = L/2"]) expect(t).toContain(sans(s));
      expect(t).not.toContain("Modèle utilisé");
      expect(t).not.toContain(sans("v_{0x}"));
      const tailles = [...svg.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
      expect(Math.min(...tailles.filter((x) => x >= 10))).toBeGreaterThanOrEqual(19);
    });
  });

  describe("masse-force-acceleration : deux chariots, même résultante de 8 N", () => {
    const svg = lire("masse-force-acceleration");
    const KF = 18, KA = 25;
    const f = fleches(svg);
    const rouges = f.filter((a) => a.couleur === ROUGE);
    const violettes = f.filter((a) => a.couleur === VIOLET);
    it("représente des résultantes identiques (8 N, même longueur, même échelle)", () => {
      expect(rouges).toHaveLength(2);
      expect(rouges[0].longueur).toBeCloseTo(rouges[1].longueur, 3);
      expect(rouges[0].longueur).toBeCloseTo(8 * KF, 3);
    });
    it("a des accélérations de 4 et 2 m/s² : le premier vecteur est exactement deux fois plus long que le second", () => {
      expect(violettes).toHaveLength(2);
      expect(violettes[0].longueur / violettes[1].longueur).toBeCloseTo(2, 6);
      expect(violettes[0].longueur).toBeCloseTo(4 * KA, 3);
      expect(violettes[1].longueur).toBeCloseTo(2 * KA, 3);
      // échelles distinctes pour les forces et les accélérations
      expect(KF).not.toBe(KA);
    });
    it("affiche masses, forces, accélérations avec leurs unités, la relation encadrée et la conclusion", () => {
      const t = texte(svg);
      for (const s of ["m_1 = 2 kg", "m_2 = 4 kg", "= 8 N", "= 4 m/s²", "= 2 m/s²", "8 / 2 = 4", "8 / 4 = 2", "À force résultante constante, lorsque la masse double,", "l’accélération est divisée par deux."]) expect(t.replace(/[_\\]/g, "")).toContain(sans(s).replace(/[_\\]/g, ""));
      expect(svg).toMatch(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="76" rx="10" fill="#fff" stroke="#1E293B"/);
    });
    it("garantit a = F / m pour les deux chariots (valeurs lues dans le dessin)", () => {
      const m = [2, 4];
      violettes.forEach((a, i) => expect(a.longueur / KA).toBeCloseTo(rouges[i].longueur / KF / m[i], 6));
    });
    it("place les deux chariots à la même abscisse de G (comparaison directe)", () => {
      const g = cercles(svg).filter((p) => p.fill === BLEU && p.r === 7);
      const xs = [...new Set(g.map((p) => p.cx))];
      expect(xs).toEqual([330]);
    });
  });

  it("les cinq insertions Markdown prévues s'affichent avec texte alternatif, légende et chargement différé", () => {
    for (const [fichier, alt, legende] of [
      ["cinematique-dynamique.svg", "Différence entre la cinématique et la dynamique", "Figure 1 : De la description du mouvement à l'étude de ses causes"],
      ["principe-inertie.svg", "Influence des résistances au mouvement et principe d'inertie", "Figure 2 : Comprendre le principe d'inertie à partir du mouvement d'une bille"],
      ["trajectoire-centre-inertie.svg", "Trajectoires des différents points d'un solide en translation et en rotation", "Figure 3 : Le rôle privilégié du centre d'inertie d'un solide"],
      ["masse-force-acceleration.svg", "Influence de la masse sur l'accélération pour une même force résultante", "Figure 4 : Relation entre la masse, la force résultante et l'accélération"],
    ]) {
      expect(existsSync(join(process.cwd(), DOSSIER, fichier))).toBe(true);
      const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: `Texte avant $a=1$.\n\n![${alt}](${URL_BASE}/${fichier} "${legende}")\n\nTexte après.` }));
      expect(html).toContain(`src="${URL_BASE}/${fichier}"`);
      expect(html).toContain('loading="lazy"');
      expect(html).toContain("katex");
      expect(html.replace(/&#x27;/g, "'")).toContain(legende);
    }
  });
});

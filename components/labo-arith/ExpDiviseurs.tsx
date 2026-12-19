"use client";

import { useEffect, useRef, useState } from "react";

import {
  EXEMPLES_DIVISEURS,
  N_MAX_DIV,
  N_MIN_DIV,
  construireEtapes,
  couplesDe,
  diviseursDe,
  estCarreParfait,
  genererDefiDiviseurs,
  presetDiviseurs,
  racineEntiere,
  verifierDefiDiviseurs,
  type Couple,
  type EtapeDiviseurs,
} from "@/lib/laboArith/diviseurs";
import {
  BarreOutils,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  ZoneEtapes,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

type Vue = "rectangles" | "arcs";

function defiDiviseurs(graine: number): DefiGenere {
  const d = genererDefiDiviseurs(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiDiviseurs(d, rep) };
}

/** Rectangle d × e de n cases : aire = n, mis à l'échelle de sa boîte. */
function Rectangle({ couple, n, courant }: { couple: Couple; n: number; courant: boolean }) {
  const reduit = useMouvementReduit();
  const bw = 116;
  const bh = 66;
  const u = Math.min(bw / couple.e, bh / couple.d);
  const w = couple.e * u;
  const h = Math.max(2, couple.d * u);
  const x0 = (bw - w) / 2 + 4;
  const y0 = (bh - h) / 2 + 4;
  const couleur = couple.carre ? Palette.vert : courant ? Palette.orange : Palette.bleu;
  const grille = u >= 6;
  return (
    <figure className={`m-0 flex w-[132px] shrink-0 flex-col items-center rounded-xl border bg-white px-1 pb-1.5 pt-1 ${courant ? "border-fh-orange shadow-sm" : "border-slate-200"}`} aria-label={`Rectangle ${couple.d} par ${couple.e}, aire ${n}`}>
      <svg viewBox={`0 0 ${bw + 8} ${bh + 8}`} className="block h-auto w-full" aria-hidden="true">
        <rect x={x0} y={y0} width={w} height={h} fill={couleur} fillOpacity={0.18} stroke={couleur} strokeWidth={2} rx={couple.carre ? 0 : 2} style={reduit ? undefined : { transition: "all .4s" }} />
        {grille &&
          Array.from({ length: couple.e - 1 }, (_, i) => <line key={`v${i}`} x1={x0 + (i + 1) * u} y1={y0} x2={x0 + (i + 1) * u} y2={y0 + h} stroke={couleur} strokeOpacity={0.4} />)}
        {grille &&
          Array.from({ length: couple.d - 1 }, (_, i) => <line key={`h${i}`} x1={x0} y1={y0 + (i + 1) * u} x2={x0 + w} y2={y0 + (i + 1) * u} stroke={couleur} strokeOpacity={0.4} />)}
      </svg>
      <figcaption className="text-center text-sm font-bold leading-tight" style={{ color: couleur }}>
        {couple.d} × {couple.e}
        {couple.carre ? " (carré)" : ""}
      </figcaption>
    </figure>
  );
}

/** Grande figure du test en cours : n cases rangées en d lignes ; les cases en trop (reste) sont en rose. */
function TestEnCours({ n, e }: { n: number; e: EtapeDiviseurs }) {
  const d = e.d;
  if (d === null || d === 0) return <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">Les {n} cases seront rangées en rectangles de d lignes : on regarde si elles se rangent sans reste.</p>;
  const q = Math.floor(n / d);
  const r = n % d;
  const colonnes = q + (r > 0 ? 1 : 0);
  const bw = 300;
  const bh = 110;
  const u = Math.min(bw / colonnes, bh / d);
  const w = q * u;
  const h = d * u;
  const x0 = (bw - colonnes * u) / 2 + 4;
  const y0 = (bh - h) / 2 + 4;
  const grille = u >= 6;
  const bon = r === 0;
  return (
    <div className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border-2 bg-white p-2 ${bon ? "border-emerald-300" : "border-rose-300"}`}>
      <svg viewBox={`0 0 ${bw + 8} ${bh + 8}`} className="block h-auto w-full max-w-[420px]" role="img" aria-label={`Test de d = ${d} : ${n} cases rangées en ${d} lignes de ${q}${r > 0 ? `, avec ${r} case${r > 1 ? "s" : ""} en trop` : ", sans reste"}`}>
        <rect x={x0} y={y0} width={w} height={h} fill={Palette.bleu} fillOpacity={0.15} stroke={Palette.bleu} strokeWidth={2} />
        {r > 0 && <rect x={x0 + w} y={y0} width={u} height={r * u} fill={Palette.rose} fillOpacity={0.3} stroke={Palette.rose} strokeWidth={2} strokeDasharray="4 3" />}
        {grille &&
          Array.from({ length: colonnes + 1 }, (_, i) => <line key={`v${i}`} x1={x0 + i * u} y1={y0} x2={x0 + i * u} y2={y0 + (i < q ? h : i === q ? r * u : 0)} stroke={i < q + 1 ? Palette.bleu : Palette.rose} strokeOpacity={0.35} />)}
        {grille &&
          Array.from({ length: d + 1 }, (_, i) => <line key={`h${i}`} x1={x0} y1={y0 + i * u} x2={x0 + (i <= r && r > 0 ? colonnes * u : q * u)} y2={y0 + i * u} stroke={Palette.bleu} strokeOpacity={0.35} />)}
      </svg>
      <p className="m-0 text-center text-sm font-semibold" style={{ color: bon ? Palette.vert : Palette.rose }}>
        {bon ? `✓ ${d} lignes de ${q} cases : aucun reste, ${d} × ${q} = ${n}` : `✗ ${d} lignes de ${q} cases et ${r} case${r > 1 ? "s" : ""} en trop (reste ${r})`}
      </p>
    </div>
  );
}

function Arcs({ n, couples, courantD }: { n: number; couples: Couple[]; courantD: number | null }) {
  const reduit = useMouvementReduit();
  const u = Math.max(6, 400 / n);
  const M = 22;
  const largeur = Math.max(440, Math.round((n - 1) * u + 2 * M));
  const X = (v: number) => M + (v - 1) * u;
  const AXE = 150;
  const conteneur = useRef<HTMLDivElement>(null);
  const dernier = couples[couples.length - 1];
  const xc = dernier ? X((dernier.d + dernier.e) / 2) : 0;
  useEffect(() => {
    const c = conteneur.current;
    if (!c || c.scrollWidth <= c.clientWidth + 1) return;
    c.scrollLeft = (xc / largeur) * c.scrollWidth - c.clientWidth / 2;
  }, [xc, largeur]);
  const graduations: number[] = [];
  const pas = n > 100 ? 20 : n > 50 ? 10 : n > 20 ? 5 : 1;
  for (let v = 1; v <= n; v++) if (v === 1 || v % pas === 0) graduations.push(v);
  return (
    <div ref={conteneur} className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg viewBox={`0 0 ${largeur} 225`} style={{ width: `${largeur}px`, minWidth: "100%", height: "auto", display: "block" }} role="img" aria-label={`Arcs reliant chaque diviseur de ${n} à son compagnon sur la droite de 1 à ${n}`}>
        <line x1={M - 8} y1={AXE} x2={X(n) + 10} y2={AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        {graduations.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={AXE - 4} x2={X(v)} y2={AXE + 4} stroke="#94a3b8" strokeWidth={1.2} />
            <text x={X(v)} y={AXE + 17} textAnchor="middle" fontSize={10} fill="#94a3b8">
              {v}
            </text>
          </g>
        ))}
        {courantD !== null && courantD >= 1 && courantD <= n && !couples.some((c) => c.d === courantD) && (
          <g>
            <line x1={X(courantD)} y1={AXE - 24} x2={X(courantD)} y2={AXE + 4} stroke={Palette.rose} strokeWidth={2} strokeDasharray="3 3" />
            <text x={X(courantD)} y={AXE - 28} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.rose}>
              {courantD} ✗
            </text>
          </g>
        )}
        {couples.map((c, i) => {
          const x1 = X(c.d);
          const x2 = X(c.e);
          const actuel = i === couples.length - 1;
          const couleur = c.carre ? Palette.vert : actuel ? Palette.orange : Palette.bleu;
          const h = Math.min(105, 14 + (x2 - x1) * 0.28);
          const xm = (x1 + x2) / 2;
          return (
            <g key={c.d}>
              {c.carre ? (
                <circle cx={x1} cy={AXE - 18} r={15} fill="none" stroke={couleur} strokeWidth={3}>
                  {!reduit && <animate attributeName="r" from="0" to="15" dur="0.35s" fill="freeze" />}
                </circle>
              ) : (
                <path d={`M ${x1} ${AXE} Q ${xm} ${AXE - 2 * h} ${x2} ${AXE}`} fill="none" stroke={couleur} strokeWidth={actuel ? 3.5 : 2.5} strokeLinecap="round" />
              )}
              {[c.d, ...(c.carre ? [] : [c.e])].map((v, k) => (
                <g key={k}>
                  <circle cx={X(v)} cy={AXE} r={6} fill={couleur} stroke="#fff" strokeWidth={1.5} />
                  <text x={X(v)} y={AXE + 34 + (i % 3) * 14} textAnchor="middle" fontSize={12} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                    {v}
                  </text>
                </g>
              ))}
              {!c.carre && h > 30 && (
                <text x={xm} y={AXE - h - 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {c.d} × {c.e}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ExpDiviseurs({ exemple }: { exemple?: string }) {
  const initial = presetDiviseurs(exemple);
  const [n, setN] = useState(initial.n);
  const [vue, setVue] = useState<Vue>("rectangles");
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DIVISEURS.some((e) => e.id === exemple) ? exemple : null);

  const etapes = construireEtapes(n);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const e = etapes[courante];
  const tous = couplesDe(n);
  const montres = tous.slice(0, e.nbCouples);
  const divs = diviseursDe(n);
  const trouves = new Set(montres.flatMap((c) => [c.d, c.e]));
  const s = racineEntiere(n);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);

  const appliquer = (v: number, id: string | null) => {
    lecture.arreter();
    setN(v);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    appliquer(exempleActif ? presetDiviseurs(exempleActif).n : initial.n, exempleActif);
    setVue("rectangles");
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const fini = courante === nbEt - 1;

  const guides: GuideDef[] = [
    {
      id: "carre",
      titre: "Le carré parfait",
      consigne: <>Règle n = 36 et avance jusqu&apos;à d = 6.</>,
      essayer: () => appliquer(36, null),
      question: <>Que devient le rectangle pour d = 6 ? Combien de diviseurs au total ?</>,
      reponse: <>Le rectangle 6 × 6 est un carré : le couple (6 ; 6) ne compte qu&apos;une fois. 36 a donc 9 diviseurs, un nombre impair, alors que 30, par exemple, en a 8.</>,
    },
    {
      id: "deux",
      titre: "Un nombre avec peu de diviseurs",
      consigne: <>Règle n = 17 et regarde tous les tests d = 1, 2, 3, 4.</>,
      essayer: () => appliquer(17, null),
      question: <>Combien de rectangles réussis ? Que laissent les autres tests ?</>,
      reponse: <>Un seul rectangle, 1 × 17 : 17 n&apos;a que deux diviseurs, 1 et 17. Pour d = 2, 3 et 4, il reste toujours des cases en trop (en rose).</>,
    },
    {
      id: "arret",
      titre: "Pourquoi s'arrêter à la racine ?",
      consigne: <>Règle n = 30, avance jusqu&apos;à l&apos;étape d&apos;arrêt, puis passe en vue « Arcs ».</>,
      essayer: () => {
        appliquer(30, null);
        setVue("arcs");
      },
      question: <>Quels diviseurs trouve-t-on en testant seulement d de 1 à 5 ? Où sont les autres ?</>,
      reponse: <>On trouve 1, 2, 3, 5 ; leurs compagnons 30, 15, 10, 6 donnent les quatre autres diviseurs. Tester au-delà de 5 ne donnerait que les mêmes couples dans l&apos;autre sens.</>,
    },
    {
      id: "aire",
      titre: "Aire constante",
      consigne: <>Règle n = 24 et compare tous les rectangles obtenus.</>,
      essayer: () => appliquer(24, null),
      question: <>Que valent les aires ? Comment les côtés sont-ils liés ?</>,
      reponse: <>Toutes les aires valent 24 : chaque rectangle a pour côtés d et 24/d, avec d × (24/d) = 24. Les côtés d&apos;un même rectangle sont deux diviseurs compagnons.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Couples de diviseurs"
      observe="Chaque diviseur d de n a un compagnon n/d : ils forment les côtés d'un rectangle d'aire n, ou les deux bouts d'un arc sur la droite. On teste d = 1, 2, 3… et on s'arrête à la racine de n."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DIVISEURS} actif={exempleActif} onChoisir={(id) => appliquer(presetDiviseurs(id).n, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <p className="m-0 leading-relaxed">
              <strong>Diviseurs de {n} : </strong>
              {divs.map((d, i) => (
                <span key={d}>
                  {i > 0 && ", "}
                  <span className={trouves.has(d) ? "font-bold" : "text-slate-400"} style={trouves.has(d) ? { color: d * d === n ? Palette.vert : Palette.bleu } : undefined}>
                    {d}
                  </span>
                </span>
              ))}
              {!fini && <span className="text-xs text-fh-ardoise/60"> (en gris : pas encore trouvés)</span>}
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Nombre de diviseurs : </strong>
              {fini ? divs.length : `${trouves.size} trouvé${trouves.size > 1 ? "s" : ""} pour l'instant`} · <strong>Couples : </strong>
              {tous.length} · <strong>Carré parfait : </strong>
              {estCarreParfait(n) ? `oui (${s} × ${s})` : "non"}
            </p>
            <Tex expr={`${n}=${tous.map((c) => `${c.d}\\times ${c.e}`).join("=")}`} bloc />
            {divs.length === 2 && <p className="m-0 text-sm font-semibold" style={{ color: Palette.cyan }}>{n} n&apos;a que deux diviseurs : 1 et {n}.</p>}
          </Resultats>
          <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDiviseurs} />}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <Curseur etiquette={`Entier n (de ${N_MIN_DIV} à ${N_MAX_DIV})`} valeur={n} min={N_MIN_DIV} max={N_MAX_DIV} pas={1} decimales={0} onChange={(v) => appliquer(Math.round(v), null)} />
        </div>
        <div role="radiogroup" aria-label="Représentation" className="flex flex-wrap gap-2">
          {(["rectangles", "arcs"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={vue === v}
              onClick={() => setVue(v)}
              className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${vue === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {v === "rectangles" ? "Rectangles" : "Arcs sur la droite"}
            </button>
          ))}
        </div>
      </div>
      {vue === "rectangles" ? (
        <div className="flex min-w-0 flex-col gap-3">
          <TestEnCours n={n} e={e} />
          <div className="flex min-w-0 flex-wrap gap-2" aria-label="Rectangles trouvés">
            {montres.length === 0 ? <p className="m-0 text-sm text-fh-ardoise/70">Aucun couple trouvé pour l&apos;instant : avance d&apos;une étape.</p> : montres.map((c, i) => <Rectangle key={c.d} couple={c} n={n} courant={i === montres.length - 1 && e.trouve} />)}
          </div>
        </div>
      ) : (
        <Arcs n={n} couples={montres} courantD={e.d} />
      )}
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "couple trouvé (rectangle ou arc)", forme: "carre" },
          { couleur: Palette.orange, libelle: "dernier couple trouvé", forme: "losange" },
          { couleur: Palette.vert, libelle: "couple (d ; d) : carré", forme: "carre" },
          { couleur: Palette.rose, libelle: "cases en trop : d ne divise pas n", forme: "rond" },
        ]}
      />
    </PanneauExperience>
  );
}

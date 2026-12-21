"use client";

import { useState, type ReactNode } from "react";

import {
  BORNE_DESSIN,
  BORNE_LISTE,
  MAX_CASES,
  ajusterDimensions,
  analyseRect,
  couplesDiviseurs,
  dispositionInitiale,
  dispositionsExactes,
  essaisLignes,
  genererDefiRect,
  lireNprect,
  phraseRect,
  pourquoiPremier,
  presetRect,
  verdictRect,
  verifierDefiRect,
  verifierNombreSaisi,
  EXEMPLES_RECT,
} from "@/lib/laboArith/nprect";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiRect(graine: number): DefiGenere {
  const d = genererDefiRect(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiRect(d, rep) };
}

/** Réglage ± d'une dimension (boutons tactiles de 44 px et curseur). */
function Reglage({ nom, valeur, max, couleur, onChange }: { nom: string; valeur: number; max: number; couleur: string; onChange: (v: number) => void }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg border-l-4 pl-2" style={{ borderColor: couleur }}>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Une ${nom} de moins`} onClick={() => onChange(valeur - 1)} disabled={valeur <= 1} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sky-200 bg-white text-lg font-bold text-fh-bleu-vif disabled:opacity-40">
          −
        </button>
        <span className="min-w-[5.5rem] text-center text-sm font-bold" style={{ color: couleur }}>
          {valeur} {nom}
          {valeur > 1 ? "s" : ""}
        </span>
        <button type="button" aria-label={`Une ${nom} de plus`} onClick={() => onChange(valeur + 1)} disabled={valeur >= max} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sky-200 bg-white text-lg font-bold text-fh-bleu-vif disabled:opacity-40">
          +
        </button>
      </div>
      {max > 1 && <Curseur etiquette={`Nombre de ${nom}s`} valeur={valeur} min={1} max={max} pas={1} decimales={0} onChange={(v) => onChange(Math.round(v))} />}
    </div>
  );
}

/** Dessin des objets : cercles pleins (placés), losanges orange (reste), carrés pointillés avec × (cases vides). */
function FigureRect({ total, lignes, colonnes }: { total: number; lignes: number; colonnes: number }) {
  const a = analyseRect(total, lignes, colonnes);
  const ce = a.reste > 0 ? Math.max(1, Math.ceil(Math.sqrt(a.reste))) : 0;
  const re = ce > 0 ? Math.ceil(a.reste / ce) : 0;
  const unitesL = colonnes + (a.reste > 0 ? 1.5 + ce : 0);
  const unitesH = Math.max(lignes, re);
  const s = Math.min(34, 600 / unitesL, 360 / unitesH);
  const W = unitesL * s;
  const H = unitesH * s;
  const marge = Math.max(1, s * 0.15);
  const cases: ReactNode[] = [];
  for (let r = 0; r < lignes; r++) {
    for (let k = 0; k < colonnes; k++) {
      const i = r * colonnes + k;
      const x = k * s;
      const y = r * s;
      if (i < total) cases.push(<circle key={`o${i}`} cx={x + s / 2} cy={y + s / 2} r={Math.max(1, s / 2 - marge)} fill={Palette.bleu} />);
      else
        cases.push(
          <g key={`v${i}`}>
            <rect x={x + marge} y={y + marge} width={s - 2 * marge} height={s - 2 * marge} fill="#fff1f2" stroke={Palette.rose} strokeWidth={Math.max(0.5, s / 18)} strokeDasharray="3 2" />
            {s >= 10 && (
              <text x={x + s / 2} y={y + s / 2 + s / 6} textAnchor="middle" fontSize={s * 0.5} fill={Palette.rose} fontWeight={800}>
                ×
              </text>
            )}
          </g>,
        );
    }
  }
  const xr = (colonnes + 1.5) * s;
  const extras: ReactNode[] = [];
  for (let i = 0; i < a.reste; i++) {
    const cx = xr + (i % ce) * s + s / 2;
    const cy = Math.floor(i / ce) * s + s / 2;
    const h = Math.max(1, s / 2 - marge);
    extras.push(<polygon key={`e${i}`} points={`${cx},${cy - h} ${cx + h},${cy} ${cx},${cy + h} ${cx - h},${cy}`} fill={Palette.orange} />);
  }
  return (
    <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={`${total} objets rangés en ${lignes} lignes et ${colonnes} colonnes : ${a.exacte ? "disposition exacte" : a.reste > 0 ? `${a.reste} objets en reste` : `${a.vides} cases vides`}`} className="mx-auto block h-auto w-full max-w-full" style={{ maxHeight: 380 }}>
      <rect x={0} y={0} width={colonnes * s} height={lignes * s} fill={Palette.fond} stroke={a.exacte ? Palette.vert : "#94a3b8"} strokeWidth={a.exacte ? 2.5 : 1.5} />
      {cases}
      {extras}
    </svg>
  );
}

export default function ExpNpRect({ exemple }: { exemple?: string }) {
  const initial = presetRect(exemple);
  const dInit = dispositionInitiale(Math.abs(initial.n));
  const [texte, setTexte] = useState(String(initial.n));
  const [dim, setDim] = useState(dInit);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_RECT.some((e) => e.id === exemple) ? exemple : null);

  const lecture0 = lireNprect(texte);
  const valide = lecture0.ok;
  const n = lecture0.ok ? lecture0.valeur : initial.n;
  const m = Math.abs(n);
  const dessin = m >= 1 && m <= BORNE_DESSIN;
  const verdict = verdictRect(n);
  const essais = essaisLignes(m);
  const nbEt = Math.max(1, essais.length);
  const courante = Math.min(Math.max(etape ?? 0, 0), nbEt - 1);
  const lignes = Math.min(dim.lignes, Math.max(1, m));
  const colonnes = Math.min(dim.colonnes, Math.max(1, m));
  const an = analyseRect(m, lignes, colonnes);
  const couples = couplesDiviseurs(m);
  const dispos = dispositionsExactes(m);

  const allerEtape = (i: number) => {
    const e = essais[Math.max(0, Math.min(essais.length - 1, i))];
    if (!e) return;
    setEtape(Math.max(0, Math.min(essais.length - 1, i)));
    if (dessin) setDim({ lignes: e.lignes, colonnes: Math.max(1, e.q) });
  };
  const lecture = useLecture(nbEt, courante, allerEtape, vitesse);

  const appliquer = (val: number, id: string | null, d?: { lignes: number; colonnes: number }) => {
    lecture.arreter();
    setTexte(String(val));
    setDim(d ?? dispositionInitiale(Math.abs(val)));
    setEtape(null);
    setExempleActif(id);
  };
  const saisir = (t: string) => {
    lecture.arreter();
    setTexte(t);
    setEtape(null);
    setExempleActif(null);
    const l = lireNprect(t);
    if (l.ok) setDim(dispositionInitiale(Math.abs(l.valeur)));
  };
  const reinitialiser = () => appliquer(exempleActif ? presetRect(exempleActif).n : initial.n, exempleActif);
  const regler = (quoi: "l" | "c", v: number) => {
    lecture.arreter();
    setEtape(null);
    setDim(ajusterDimensions(m, lignes, colonnes, quoi, v));
  };

  const guides: GuideDef[] = [
    {
      id: "douze",
      titre: "Les rectangles de 12",
      consigne: <>Règle n = 12 et regarde les dispositions marquées « reste 0 » dans la liste des essais.</>,
      essayer: () => appliquer(12, "n12"),
      question: <>Combien de dispositions rectangulaires sans reste existent-elles (lignes × colonnes, 3 × 4 et 4 × 3 comptant pour deux) ?</>,
      reponse: <>Il y en a {dispositionsExactes(12).length} : {dispositionsExactes(12).map(([a, b]) => `${a}×${b}`).join(", ")}. Elles correspondent aux diviseurs positifs de 12 : {dispositionsExactes(12).map(([a]) => a).join(", ")}.</>,
      verifier: (s) => verifierNombreSaisi(s, dispositionsExactes(12).length, "Oui : une disposition par diviseur positif de 12.", "Compte les diviseurs positifs de 12 : 1, 2, 3, 4, 6, 12."),
    },
    {
      id: "dixsept",
      titre: "Pourquoi 17 est premier",
      consigne: <>Règle n = 17. Avance les essais avec 2, 3, 4 lignes : regarde le reste.</>,
      essayer: () => appliquer(17, "n17", { lignes: 4, colonnes: 4 }),
      question: <>Combien de couples de diviseurs (à l&apos;ordre près) 17 possède-t-il ?</>,
      reponse: <>Un seul : 1 × 17. {pourquoiPremier(17)}</>,
      verifier: (s) => verifierNombreSaisi(s, couplesDiviseurs(17).length, "Oui : un nombre premier n'a que le couple 1 × p.", "Les essais avec 2, 3, 4 lignes laissent tous un reste : combien de couples exacts reste-t-il ?"),
    },
    {
      id: "reste",
      titre: "Un rectangle qui n'est pas exact",
      consigne: <>Règle n = 24, puis 5 lignes et 4 colonnes avec les boutons ±.</>,
      essayer: () => appliquer(24, "n24", { lignes: 5, colonnes: 4 }),
      question: <>Le rectangle 5 × 4 contient 20 cases. Combien d&apos;objets restent hors du rectangle ?</>,
      reponse: <>24 − 20 = {24 - 20} objets restent (losanges orange). La disposition est exacte seulement si lignes × colonnes = 24 ; avec 5 lignes, la division donne 24 = 5 × 4 + 4.</>,
      verifier: (s) => verifierNombreSaisi(s, 4, "Oui : 24 − 5×4 = 4.", "Calcule 24 − 5×4."),
    },
    {
      id: "zeroun",
      titre: "Le cas de 1 et de 0",
      consigne: <>Règle n = 1 (un seul objet), puis n = 0 et lis les messages.</>,
      essayer: () => appliquer(1, "n1"),
      question: <>Combien de couples de diviseurs positifs (à l&apos;ordre près) 1 possède-t-il ? 1 est-il premier ?</>,
      reponse: <>Un seul couple, 1 × 1 : un seul diviseur positif, alors qu&apos;un nombre premier en a exactement deux. 1 n&apos;est ni premier ni composé ; 0 non plus (tout entier divise 0).</>,
      verifier: (s) => verifierNombreSaisi(s, 1, "Oui : un seul couple, donc 1 n'est pas premier.", "Pense à 1 × 1 : combien de couples distincts ?"),
    },
    {
      id: "negatif",
      titre: "Un entier négatif",
      consigne: <>Règle n = −13 : le dessin utilise la valeur absolue 13.</>,
      essayer: () => appliquer(-13, "nm13"),
      question: <>Combien de diviseurs entiers (positifs et négatifs) −13 possède-t-il ?</>,
      reponse: <>Quatre : 1, −1, 13 et −13. Dans ℤ, les éléments premiers sont les entiers ±p avec p premier : −13 en est un.</>,
      verifier: (s) => verifierNombreSaisi(s, 4, "Oui : ±1 et ±13.", "Les diviseurs positifs de 13 sont 1 et 13 ; ajoute les opposés."),
    },
  ];

  
  return (
    <PanneauExperience
      titre="Rectangles et diviseurs"
      observe="Tu ranges un nombre d'objets en lignes et colonnes. Quand lignes × colonnes = n sans reste, tu as trouvé un couple de diviseurs. Un nombre premier n'a qu'un seul couple (1 × p)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_RECT} actif={exempleActif} onChoisir={(id) => appliquer(presetRect(id).n, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide && essais.length > 0 ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => allerEtape(courante - 1), onSuivant: () => allerEtape(courante + 1) } : undefined}
          lecture={valide && essais.length > 1 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <Resultats>
            <p className="m-0 font-semibold" style={{ color: verdict.categorie === "premier" ? Palette.vert : verdict.categorie === "compose" ? Palette.bleu : Palette.ambre }}>
              {verdict.titre}
            </p>
            <p className="m-0 leading-relaxed">{verdict.texte}</p>
            {m >= 1 && (
              <p className="m-0 leading-relaxed">
                <strong>Couples de diviseurs positifs (à l&apos;ordre près) : </strong>
                {couples.map(([d, q]) => `${d} × ${q}`).join(" ; ")} ({couples.length} couple{couples.length > 1 ? "s" : ""}, {dispos.length} diviseur{dispos.length > 1 ? "s" : ""} positif{dispos.length > 1 ? "s" : ""}).
              </p>
            )}
            {verdict.categorie === "premier" && <p className="m-0 leading-relaxed">{pourquoiPremier(m)}</p>}
            {m >= 1 && (
              <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
                Ces exemples illustrent la notion de nombre premier ; ils ne remplacent pas la démonstration du cours (un entier supérieur ou égal à 2 est premier si et seulement si ses seuls diviseurs positifs sont 1 et lui-même).
              </p>
            )}
          </Resultats>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiRect} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Nombre d'objets n (|n| ≤ ${BORNE_LISTE.toLocaleString("fr-FR")}, dessin si |n| ≤ ${BORNE_DESSIN})`} valeur={texte} onChange={saisir} lecture={versLectureEntier(lecture0)} />
        </div>
      </div>
      {valide && m > BORNE_DESSIN && <Message>Au-delà de {BORNE_DESSIN} objets, les points ne sont pas dessinés : tu peux seulement lire la liste des couples de diviseurs (jusqu&apos;à {BORNE_LISTE.toLocaleString("fr-FR")}).</Message>}
      {valide && m === 0 && <Message>0 objet : rien à ranger. 0 n&apos;est ni premier ni composé (message détaillé dans Résultats).</Message>}
      {valide && n < 0 && m >= 1 && <Message type="info">n est négatif : le dessin représente la valeur absolue {m}.</Message>}
      {valide && dessin && (
        <>
          <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Tableau des nombres du rectangle">
            {[
              ["Objets", String(m), Palette.bleu],
              ["Lignes", String(lignes), Palette.violet],
              ["Colonnes", String(colonnes), Palette.orange],
              ["Reste", an.exacte ? "0" : an.reste > 0 ? String(an.reste) : `manque ${an.vides}`, an.exacte ? Palette.vert : Palette.rose],
            ].map(([t, v, c]) => (
              <div key={t} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center">
                <div className="text-xs font-semibold text-fh-ardoise/70">{t}</div>
                <div className="text-lg font-extrabold" style={{ color: c }}>
                  {v}
                </div>
              </div>
            ))}
          </div>
          <FigureRect total={m} lignes={lignes} colonnes={colonnes} />
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "● objet placé", forme: "rond" },
              { couleur: Palette.orange, libelle: "◆ objet en reste (hors rectangle)", forme: "losange" },
              { couleur: Palette.rose, libelle: "× case vide (il manque un objet)", forme: "carre" },
              { couleur: Palette.vert, libelle: "cadre vert épais : disposition exacte", forme: "carre" },
            ]}
          />
          <div className="flex flex-wrap gap-3">
            <Reglage nom="ligne" valeur={lignes} max={m} couleur={Palette.violet} onChange={(v) => regler("l", v)} />
            <Reglage nom="colonne" valeur={colonnes} max={m} couleur={Palette.orange} onChange={(v) => regler("c", v)} />
          </div>
          <p role="status" className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${an.exacte ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
            <span aria-hidden="true">{an.exacte ? "✓ " : "✗ "}</span>
            {phraseRect(an)}
          </p>
          <p className="m-0 text-xs text-fh-ardoise/70">Le rectangle est limité à {MAX_CASES} cases ; il est exact seulement si lignes × colonnes = n.</p>
        </>
      )}
      {valide && m >= 2 && (
        <Zone titre="Essais : k lignes, quel reste ?" ton="neutre">
          <div className="flex min-w-0 flex-col gap-2">
            <Tex expr={`${m}=${essais[courante].lignes}\\times ${essais[courante].q}+${essais[courante].r}\\quad(\\text{reste }${essais[courante].r})`} bloc />
            <div className="flex min-w-0 flex-wrap gap-1.5" role="group" aria-label="Essais avec k lignes">
              {essais.map((e, i) => (
                <button
                  key={e.lignes}
                  type="button"
                  onClick={() => {
                    lecture.arreter();
                    allerEtape(i);
                  }}
                  aria-pressed={i === courante && etape !== null}
                  aria-label={`${e.lignes} ligne${e.lignes > 1 ? "s" : ""} : reste ${e.r}${e.exact ? ", disposition exacte" : ""}`}
                  className={`inline-flex min-h-11 min-w-11 flex-col items-center justify-center rounded-lg border px-1.5 text-xs font-bold ${e.exact ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"} ${i === courante && etape !== null ? "ring-2 ring-fh-bleu-vif" : ""}`}
                >
                  <span>{e.lignes}</span>
                  <span aria-hidden="true">{e.exact ? "✓" : `r=${e.r}`}</span>
                </button>
              ))}
            </div>
            <p className="m-0 text-xs text-fh-ardoise/70">On s&apos;arrête à ⌊√n⌋ lignes : au-delà, les couples reviennent dans l&apos;autre ordre.</p>
          </div>
        </Zone>
      )}
      {valide && m >= 1 && dessin && (
        <Zone titre="Dispositions sans reste" ton="neutre">
          <div className="flex min-w-0 flex-wrap gap-2" role="group" aria-label="Dispositions possibles sans reste">
            {dispos.map(([l, c]) => (
              <Bouton
                key={`${l}-${c}`}
                onClick={() => {
                  lecture.arreter();
                  setEtape(null);
                  setDim({ lignes: l, colonnes: c });
                }}
              >
                {l} × {c}
              </Bouton>
            ))}
          </div>
        </Zone>
      )}
    </PanneauExperience>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { IconBulb, IconChartLine, IconCopy, IconEye, IconEyeOff, IconListCheck, IconPlayerPause, IconPlayerPlay, IconPlayerTrackNext, IconPlus, IconRefresh, IconRotate, IconRuler2, IconTable, IconTrash, IconTargetArrow, IconX } from "@tabler/icons-react";

import { fr } from "@/lib/cinematique";
import type { Activite } from "@/lib/dynamiqueSolideActivites";
import { Bouton, CarteQuestion, Curseur, Etapes, Panneau, Pastille, fmt, ticksNets, valeurEchelle, type Etape, type Horloge } from "./ui";

/** Briques communes des simulations « solide » du laboratoire de dynamique : navigation compacte, cadre d'une expérience, relevé de mesures, activités guidées. */

// --- Navigation compacte entre les expériences --------------------------------------------------------------------------

export interface TuileLabo {
  id: string;
  libelle: string;
  icone: ReactNode;
  /** identifiants supplémentaires que cette tuile représente (ex. l'ancien « plan » sans frottement) */
  alias?: string[];
}

/**
 * Sélecteur d'expérience : grille de tuiles (icône + libellé court) qui passe à la ligne, sans défilement horizontal.
 * Motif WAI-ARIA des onglets : flèches gauche/droite, début/fin ; une seule simulation est montée à la fois.
 */
export function NavigationLabo({ tuiles, actif, onChoisir, prefixe, etiquette }: { tuiles: TuileLabo[]; actif: string; onChoisir: (id: string) => void; prefixe: string; etiquette: string }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const courant = Math.max(0, tuiles.findIndex((t) => t.id === actif || t.alias?.includes(actif)));
  function clavier(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = tuiles.length;
    let j = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + n) % n;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else return;
    e.preventDefault();
    onChoisir(tuiles[j].id);
    refs.current[j]?.focus();
  }
  return (
    <div role="tablist" aria-label={etiquette} className={`grid grid-cols-3 gap-1.5 min-[34rem]:grid-cols-5 ${tuiles.length >= 10 ? "min-[22.5rem]:grid-cols-4" : ""}`}>
      {tuiles.map((t, i) => {
        const sel = i === courant;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${prefixe}-onglet-${t.id}`}
            aria-selected={sel}
            aria-controls={`${prefixe}-panneau-${t.id}`}
            tabIndex={sel ? 0 : -1}
            onClick={() => onChoisir(t.id)}
            onKeyDown={(e) => clavier(e, i)}
            className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 min-[34rem]:px-1.5 text-center text-xs font-semibold leading-tight transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif min-[34rem]:text-[13px] ${
              sel ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm" : "border-[#c9d8f5] bg-white text-[#102A66] hover:border-[#2563EB]/60 hover:bg-[#eef4ff]"
            }`}
          >
            <span className={sel ? "[&_svg]:!text-white" : ""} aria-hidden="true">
              {t.icone}
            </span>
            <span className="min-w-0 break-words">{t.libelle}</span>
          </button>
        );
      })}
    </div>
  );
}

// --- Zone de scène adaptée à l'espace disponible --------------------------------------------------------------------------

/** Largeur réelle (en pixels) de la zone de scène : le SVG est dessiné à l'échelle 1:1, les textes gardent donc leur taille réelle. */
export function useLargeurScene(min = 236, max = 1100) {
  const ref = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(560);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const maj = (w: number) => setLargeur(Math.round(Math.min(max, Math.max(min, w))));
    maj(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => maj(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [min, max]);
  return [ref, largeur] as const;
}

/** Conteneur d'une scène SVG : fournit la largeur disponible à la fonction enfant, qui compose la scène en conséquence. */
export function ZoneScene({ children }: { children: (largeur: number) => ReactNode }) {
  const [ref, w] = useLargeurScene();
  return (
    <div ref={ref} className="min-w-0">
      {children(w)}
    </div>
  );
}

/** Échelles des vecteurs en légende HTML (la longueur de la barre est celle des flèches du schéma, à l'échelle 1:1). */
export function Echelles({ items }: { items: Array<{ k: number; unite: string; couleur: string; libelle: string }> }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fh-ardoise" aria-label="Échelles des vecteurs">
      {items.map((i) => {
        const v = valeurEchelle(i.k);
        return (
          <li key={i.libelle} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-1.5 rounded" style={{ width: Math.max(8, Math.round(v * i.k)), background: i.couleur }} />
            <span>
              <b style={{ color: i.couleur }}>{i.libelle}</b> : {fmt(v, v < 1 ? 2 : 0)} {i.unite}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// --- Commandes de lecture communes ---------------------------------------------------------------------------------------------

const VITESSES_LECTURE = [0.25, 0.5, 1, 2];

/** Lecture / Pause (Reprendre), Pas, Recommencer, Réinitialiser, vitesse de lecture (sans effet sur le modèle) et curseur du temps. */
export function CommandesLecture({ h, duree, onReinitialiser, pas = 0.1 }: { h: Horloge; duree: number; onReinitialiser: () => void; pas?: number }) {
  const idVitesse = useId();
  const enCours = h.t > 1e-9 && h.t < duree - 1e-9;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Commandes de la simulation" className="flex flex-wrap items-center gap-2">
        {h.enLecture ? (
          <Bouton onClick={h.pause} variante="plein">
            <IconPlayerPause size={18} aria-hidden="true" />
            Pause
          </Bouton>
        ) : (
          <Bouton onClick={h.lecture} variante="plein">
            <IconPlayerPlay size={18} aria-hidden="true" />
            {enCours ? "Reprendre" : "Lecture"}
          </Bouton>
        )}
        <Bouton
          onClick={() => {
            h.pause();
            h.setT(Math.min(duree, h.t + pas));
          }}
          disabled={h.t >= duree - 1e-9}
        >
          <IconPlayerTrackNext size={18} aria-hidden="true" />
          Pas de {fr(pas, 2)} s
        </Bouton>
        <Bouton onClick={h.recommencer}>
          <IconRotate size={18} aria-hidden="true" />
          Recommencer
        </Bouton>
        <Bouton onClick={onReinitialiser}>
          <IconRefresh size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
        <label htmlFor={idVitesse} className="ml-auto flex items-center gap-2 text-xs font-semibold text-fh-ardoise/80">
          Vitesse de lecture
          <select id={idVitesse} value={h.vitesse} onChange={(e) => h.setVitesse(Number(e.target.value))} className="min-h-11 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
            {VITESSES_LECTURE.map((v) => (
              <option key={v} value={v}>
                ×{String(v).replace(".", ",")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Curseur etiquette="Instant observé" valeur={h.t} min={0} max={duree} pas={Math.max(0.01, duree / 600)} onChange={(v) => { h.pause(); h.setT(v); }} decimales={2} unite="s" />
      {h.reduit && <p className="text-xs text-fh-ardoise/70">Animations réduites sur cet appareil : la lecture avance par pas d&apos;une demi-seconde ; utilise aussi le curseur de temps.</p>}
    </div>
  );
}

// --- Relevé de mesures -------------------------------------------------------------------------------------------------------

export interface ColonneReleve {
  id: string;
  etiquette: string;
  unite?: string;
  decimales?: number;
}
export type LigneReleve = Record<string, number>;
export const MAX_RELEVES = 12;

/** Texte tabulé du relevé (collable dans un tableur ou un compte rendu). */
export function texteReleve(colonnes: ColonneReleve[], lignes: LigneReleve[]): string {
  const entete = ["n°", ...colonnes.map((c) => (c.unite ? `${c.etiquette} (${c.unite})` : c.etiquette))].join("\t");
  const corps = lignes.map((l, i) => [String(i + 1), ...colonnes.map((c) => (Number.isFinite(l[c.id]) ? fr(l[c.id], c.decimales ?? 2) : "—"))].join("\t"));
  return [entete, ...corps].join("\n");
}

/**
 * Tableau de mesures : l'élève relève les valeurs affichées, puis cherche une loi. Les lignes enregistrées sont des valeurs
 * figées : elles ne changent pas quand un paramètre est modifié ensuite.
 */
export function ReleveMesures({
  colonnes,
  lignes,
  onReleve,
  onEffacer,
  onSupprimer,
  aide,
}: {
  colonnes: ColonneReleve[];
  lignes: LigneReleve[];
  onReleve: () => void;
  onEffacer: () => void;
  onSupprimer: (index: number) => void;
  aide?: ReactNode;
}) {
  const plein = lignes.length >= MAX_RELEVES;
  const [copie, setCopie] = useState<"ok" | "echec" | null>(null);
  async function copier() {
    const texte = texteReleve(colonnes, lignes);
    try {
      await navigator.clipboard.writeText(texte);
      setCopie("ok");
    } catch {
      setCopie("echec");
    }
    window.setTimeout(() => setCopie(null), 2500);
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {aide && <p className="text-sm text-fh-ardoise">{aide}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={onReleve} variante="plein" disabled={plein}>
          <IconPlus size={18} aria-hidden="true" />
          Relever la mesure
        </Bouton>
        <Bouton onClick={copier} disabled={lignes.length === 0}>
          <IconCopy size={18} aria-hidden="true" />
          Copier
        </Bouton>
        <Bouton onClick={onEffacer} disabled={lignes.length === 0}>
          <IconTrash size={18} aria-hidden="true" />
          Vider le tableau
        </Bouton>
        <span className="text-xs text-fh-ardoise/70" role="status">
          {copie === "ok" ? "Relevé copié." : copie === "echec" ? "Copie impossible sur cet appareil." : `${lignes.length} / ${MAX_RELEVES} mesures${plein ? " : tableau plein" : ""}`}
        </span>
      </div>
      {lignes.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[#c9d8f5] bg-white px-3 py-4 text-sm text-fh-ardoise/80">Aucune mesure pour l&apos;instant : règle les paramètres, puis clique sur « Relever la mesure ».</p>
      ) : (
        <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white">
          <table className="w-full min-w-max border-collapse text-sm">
            <caption className="sr-only">Mesures relevées</caption>
            <thead>
              <tr className="bg-[#eef4ff] text-left text-xs text-[#102A66]">
                <th scope="col" className="px-2.5 py-2 font-bold">
                  n°
                </th>
                {colonnes.map((c) => (
                  <th key={c.id} scope="col" className="px-2.5 py-2 font-bold">
                    {c.etiquette}
                    {c.unite ? <span className="font-normal text-fh-ardoise/70"> ({c.unite})</span> : null}
                  </th>
                ))}
                <th scope="col" className="px-2 py-2">
                  <span className="sr-only">Supprimer</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((l, i) => (
                <tr key={i} className="border-t border-[#e7eefc]">
                  <th scope="row" className="px-2.5 py-1.5 text-xs font-semibold text-fh-ardoise/70">
                    {i + 1}
                  </th>
                  {colonnes.map((c) => (
                    <td key={c.id} className="px-2.5 py-1.5 tabular-nums text-[#102A66]">
                      {Number.isFinite(l[c.id]) ? fr(l[c.id], c.decimales ?? 2) : "—"}
                    </td>
                  ))}
                  <td className="px-1 py-0.5">
                    <button type="button" onClick={() => onSupprimer(i)} aria-label={`Supprimer la mesure ${i + 1}`} className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md text-fh-ardoise/70 hover:bg-rose-50 hover:text-rose-700">
                      <IconX size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// --- Activités guidées -------------------------------------------------------------------------------------------------------

/**
 * Chaque activité : objectif, paramètres de départ (« Charger l'expérience »), manipulation, observation, questions, puis
 * conclusion scientifique masquée jusqu'à ce que l'élève la demande.
 */
export function ActivitesGuidees<P>({ activites, appliquer, etiquettes }: { activites: Array<Activite<P>>; appliquer: (reglages: Partial<P>) => void; etiquettes?: Record<string, string> }) {
  const [i, setI] = useState(0);
  const [appliquee, setAppliquee] = useState<string | null>(null);
  const [conclusion, setConclusion] = useState(false);
  const a = activites[i];
  const reglages = etiquettes
    ? Object.entries(a.reglages as Record<string, unknown>)
        .filter(([k, v]) => etiquettes[k] && typeof v === "number")
        .map(([k, v]) => `${etiquettes[k].replace("{v}", fr(v as number, 2).replace(/,00$/, "").replace(/(,\d)0$/, "$1"))}`)
        .join(" · ")
    : "";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Activités guidées" className="flex flex-wrap gap-2">
        {activites.map((x, k) => (
          <Pastille
            key={x.id}
            actif={k === i}
            onClick={() => {
              setI(k);
              setAppliquee(null);
              setConclusion(false);
            }}
          >
            {k + 1}. {x.titre}
          </Pastille>
        ))}
      </div>
      <section aria-label={a.titre} className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-[#f7faff] p-3">
        <h5 className="text-sm font-bold text-[#102A66]">
          Activité {i + 1} sur {activites.length} : {a.titre}
        </h5>
        <p className="text-sm text-fh-ardoise">
          <b>Objectif :</b> {a.objectif}
        </p>
        {reglages && (
          <p className="text-xs text-fh-ardoise/80">
            <b>Réglages de départ :</b> {reglages}
          </p>
        )}
        <p className="text-sm text-fh-ardoise">
          <b>Manipulation :</b> {a.consigne}
        </p>
        <p className="text-sm text-fh-ardoise">
          <b>À observer :</b> {a.observer}.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Bouton
            onClick={() => {
              appliquer(a.reglages);
              setAppliquee(a.id);
            }}
            variante="plein"
          >
            <IconRefresh size={18} aria-hidden="true" />
            Charger l&apos;expérience
          </Bouton>
          {appliquee === a.id && (
            <span role="status" className="text-xs font-semibold text-emerald-700">
              Expérience chargée : lance la simulation.
            </span>
          )}
        </div>
      </section>
      <ol className="flex min-w-0 flex-col gap-3">
        {a.questions.map((q, k) => (
          <CarteQuestion key={`${a.id}-${q.id}`} q={q} numero={k + 1} />
        ))}
      </ol>
      <div className="flex min-w-0 flex-col gap-2">
        <Bouton onClick={() => setConclusion((c) => !c)}>
          {conclusion ? <IconEyeOff size={18} aria-hidden="true" /> : <IconEye size={18} aria-hidden="true" />}
          {conclusion ? "Masquer la conclusion" : "Voir la conclusion"}
        </Bouton>
        {conclusion && (
          <p role="note" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950">
            <b>À retenir :</b> {a.conclusion}
          </p>
        )}
      </div>
    </div>
  );
}

// --- Cadre d'une expérience ----------------------------------------------------------------------------------------------------

type Volet = "graphiques" | "releve" | "activites" | "calculs";
const VOLETS: Array<{ id: Volet; libelle: string; icone: ReactNode }> = [
  { id: "graphiques", libelle: "Graphiques", icone: <IconChartLine size={20} aria-hidden="true" /> },
  { id: "releve", libelle: "Relevé", icone: <IconTable size={20} aria-hidden="true" /> },
  { id: "activites", libelle: "Activités", icone: <IconListCheck size={20} aria-hidden="true" /> },
  { id: "calculs", libelle: "Calculs", icone: <IconBulb size={20} aria-hidden="true" /> },
];

export interface CadreExperienceProps {
  titre: string;
  icone?: ReactNode;
  /** une phrase : la loi à retrouver */
  principe?: ReactNode;
  scene: ReactNode;
  commandes: ReactNode;
  alerte?: ReactNode;
  scenarios?: Array<{ id: string; libelle: string }>;
  scenarioActif?: string | null;
  onScenario?: (id: string) => void;
  onReprendre: () => void;
  parametres: ReactNode;
  options?: ReactNode;
  resultats: ReactNode;
  graphiques: ReactNode;
  releve: ReactNode;
  activites: ReactNode;
  etapes: Etape[];
  /** volet ouvert au départ */
  voletInitial?: Volet;
}

/**
 * Disposition : la simulation occupe la place principale. Sur ordinateur, les paramètres et les résultats en direct sont dans
 * une colonne à droite et les graphiques, le relevé, les activités et les calculs dans un volet sous l'animation ; sur
 * téléphone tout s'empile dans l'ordre : animation, résultats, paramètres, volet.
 */
export function CadreExperience(c: CadreExperienceProps) {
  const [volet, setVolet] = useState<Volet>(c.voletInitial ?? "graphiques");
  const id = useId();
  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      {c.alerte}
      <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-2 @[64rem]:grid-cols-[minmax(0,1fr)_19rem] @[64rem]:items-start">
        <div className="flex min-w-0 flex-col gap-3 @2xl:col-span-2 @[64rem]:col-span-1 @[64rem]:col-start-1 @[64rem]:row-start-1">
          <Panneau titre={c.titre} icone={c.icone}>
            {c.principe && <p className="text-sm text-fh-ardoise">{c.principe}</p>}
            {c.scene}
            {c.commandes}
          </Panneau>
        </div>
        <div className="grid min-w-0 grid-cols-1 items-start gap-3 @2xl:col-span-2 @2xl:grid-cols-2 @[64rem]:col-span-1 @[64rem]:col-start-2 @[64rem]:row-span-2 @[64rem]:row-start-1 @[64rem]:grid-cols-1">
          <Panneau titre="Résultats en direct" ton="resultat">
            {c.resultats}
          </Panneau>
          <Panneau titre="Paramètres" icone={<IconRuler2 size={20} aria-hidden="true" className="text-[#2563EB]" />}>
            {c.scenarios && c.onScenario && (
              <div role="group" aria-label="Situations du cours" className="flex flex-wrap items-center gap-2">
                {c.scenarios.map((s) => (
                  <Pastille key={s.id} actif={c.scenarioActif === s.id} onClick={() => c.onScenario?.(s.id)}>
                    {s.libelle}
                  </Pastille>
                ))}
                <Bouton onClick={c.onReprendre}>
                  <IconRefresh size={18} aria-hidden="true" />
                  Valeurs initiales
                </Bouton>
              </div>
            )}
            <div className="flex min-w-0 flex-col gap-3 [&>*]:min-w-0">{c.parametres}</div>
            {c.options && (
              <div role="group" aria-label="Affichage" className="flex flex-wrap gap-x-4">
                {c.options}
              </div>
            )}
          </Panneau>
        </div>
        <div className="flex min-w-0 flex-col gap-3 @2xl:col-span-2 @[64rem]:col-span-1 @[64rem]:col-start-1 @[64rem]:row-start-2">
          <Panneau titre="Explorer" icone={<IconTargetArrow size={20} aria-hidden="true" className="text-[#2563EB]" />}>
            <div role="tablist" aria-label="Volets d'exploration" className="grid grid-cols-4 gap-1.5">
              {VOLETS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  id={`${id}-onglet-${v.id}`}
                  aria-selected={volet === v.id}
                  aria-controls={`${id}-volet-${v.id}`}
                  onClick={() => setVolet(v.id)}
                  className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border px-1 py-1.5 text-[11px] font-semibold leading-tight transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif min-[34rem]:flex-row min-[34rem]:gap-1.5 min-[34rem]:text-sm ${
                    volet === v.id ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-[#eef4ff]"
                  }`}
                >
                  {v.icone}
                  <span>{v.libelle}</span>
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`${id}-volet-${volet}`} aria-labelledby={`${id}-onglet-${volet}`} className="min-w-0">
              {volet === "graphiques" && c.graphiques}
              {volet === "releve" && c.releve}
              {volet === "activites" && c.activites}
              {volet === "calculs" && <Etapes etapes={c.etapes} />}
            </div>
          </Panneau>
        </div>
      </div>
    </div>
  );
}

/** Grille de résultats numériques (colonnes qui se replient selon la largeur disponible). */
export function GrilleResultats({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-2 min-[30rem]:grid-cols-2 @[64rem]:grid-cols-1 @[64rem]:gap-1.5">{children}</div>;
}

/** Grille de graphiques synchronisés : deux colonnes dès que la place le permet. */
export function GrilleGraphiques({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-2">{children}</div>;
}

// --- Graphique paramétrique (grandeur en fonction d'un paramètre, pas du temps) -----------------------------------------

function decimalesGraduation(ticks: number[]): number {
  if (ticks.length < 2) return 0;
  const pas = Math.abs(ticks[1] - ticks[0]);
  return pas >= 1 - 1e-9 ? 0 : pas >= 0.1 - 1e-9 ? 1 : pas >= 0.01 - 1e-9 ? 2 : 3;
}

export interface SerieParametrique {
  f: (x: number) => number;
  couleur: string;
  libelle: string;
  pointille?: boolean;
}

/**
 * Graphique d'une grandeur en fonction d'un PARAMÈTRE (vitesse, angle, rayon, longueur…), avec le point de fonctionnement actuel.
 * Le cadre est dessiné à l'échelle 1:1 de la largeur disponible (textes de 13 px réels) ; la légende et les grandeurs maintenues
 * constantes sont en HTML, hors du SVG.
 */
export function CourbeParametrique({
  titre,
  abscisse,
  unite,
  min,
  max,
  series,
  points = [],
  constantes,
  verticales = [],
}: {
  titre: string;
  abscisse: string;
  unite: string;
  min: number;
  max: number;
  series: SerieParametrique[];
  /** point de fonctionnement actuel : abscisse (le point est placé sur chaque série) */
  points?: Array<{ x: number; couleur?: string }>;
  /** texte « grandeurs maintenues constantes » */
  constantes?: string;
  /** repères verticaux (ex. limite d'adhérence) */
  verticales?: Array<{ x: number; libelle: string }>;
}) {
  const [ref, W] = useLargeurScene(236, 720);
  const H = W < 420 ? 220 : 250;
  const ML = 58;
  const MR = 14;
  const MT = 14;
  const MB = 34;
  const N = 160;
  const echant = series.map((s) => Array.from({ length: N + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / N;
    const y = s.f(x);
    return [x, Number.isFinite(y) ? y : 0] as [number, number];
  }));
  let ymin = 0;
  let ymax = 0;
  for (const pts of echant) for (const [, y] of pts) {
    ymin = Math.min(ymin, y);
    ymax = Math.max(ymax, y);
  }
  for (const s of series) for (const p of points) {
    const y = s.f(p.x);
    if (Number.isFinite(y)) ymax = Math.max(ymax, y);
  }
  if (ymax - ymin < 1e-9) ymax = ymin + 1;
  ymax += (ymax - ymin) * 0.08;
  const X = (x: number) => ML + ((x - min) / (max - min)) * (W - ML - MR);
  const Y = (y: number) => MT + ((ymax - y) / (ymax - ymin)) * (H - MT - MB);
  const tx = ticksNets(min, max, W < 420 ? 4 : 6);
  const ty = ticksNets(ymin, ymax, 4);
  const dx = decimalesGraduation(tx);
  const dy = decimalesGraduation(ty);
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="flex flex-wrap items-center gap-x-3 text-xs font-bold text-[#102A66]">
        <span>{titre}</span>
        {series.map((s) => (
          <span key={s.libelle} className="inline-flex items-center gap-1 font-medium" style={{ color: s.couleur }}>
            <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: s.couleur }} />
            {s.libelle}
          </span>
        ))}
      </figcaption>
      <div ref={ref} className="min-w-0">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${titre}, en fonction de ${abscisse}`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-white">
          {tx.map((x) => (
            <g key={`x${x}`}>
              <line x1={X(x)} y1={MT} x2={X(x)} y2={H - MB} stroke="#e8edf5" strokeWidth={1} />
              <text x={X(x)} y={H - 14} textAnchor="middle" fontSize={13} fill="#64748b">
                {fmt(x, dx)}
              </text>
            </g>
          ))}
          {ty.map((y) => (
            <g key={`y${y}`}>
              <line x1={ML} y1={Y(y)} x2={W - MR} y2={Y(y)} stroke="#e8edf5" strokeWidth={1} />
              <text x={ML - 6} y={Y(y) + 4} textAnchor="end" fontSize={13} fill="#64748b">
                {fmt(y, dy)}
              </text>
            </g>
          ))}
          <line x1={ML} y1={Y(Math.max(ymin, 0))} x2={W - MR} y2={Y(Math.max(ymin, 0))} stroke="#334155" strokeWidth={1.4} />
          <line x1={ML} y1={MT} x2={ML} y2={H - MB} stroke="#334155" strokeWidth={1.4} />
          <text x={W - MR} y={H - 1} textAnchor="end" fontSize={13} fontWeight={700} fill="#334155">
            {abscisse}
          </text>
          <text x={ML + 6} y={MT + 4} fontSize={13} fontWeight={700} fill="#334155">
            {unite}
          </text>
          {verticales.map((r) => (
            <g key={r.libelle}>
              <line x1={X(r.x)} y1={MT} x2={X(r.x)} y2={H - MB} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={X(r.x) - 4} y={MT + 14} textAnchor="end" fontSize={13} fill="#475569">
                {r.libelle}
              </text>
            </g>
          ))}
          {series.map((s, i) => (
            <polyline key={s.libelle} points={echant[i].map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")} fill="none" stroke={s.couleur} strokeWidth={2.6} strokeDasharray={s.pointille ? "7 5" : undefined} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {points.map((p) => series.map((s) => <circle key={`${p.x}-${s.libelle}`} cx={X(Math.min(max, Math.max(min, p.x)))} cy={Y(s.f(Math.min(max, Math.max(min, p.x))))} r={5} fill={p.couleur ?? s.couleur} stroke="#fff" strokeWidth={2} />))}
        </svg>
      </div>
      {constantes && <p className="text-xs text-fh-ardoise/80">Grandeurs maintenues constantes : {constantes}</p>}
    </figure>
  );
}

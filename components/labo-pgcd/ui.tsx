"use client";

import { useId, useMemo, type ReactNode } from "react";
import katex from "katex";
import { IconBulb, IconCircleCheck, IconSearch, IconEye, IconPlayerTrackNext, IconPlayerTrackPrev, IconRefresh, IconDice5 } from "@tabler/icons-react";

import { lireEntier, type LectureEntier } from "@/lib/arithmetique";

/** Éléments d'interface partagés par les six simulations du Laboratoire PGCD & PPCM. */

/** Entier TeX entre parenthèses s'il est négatif. */
export function par(n: bigint | number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

/** Formule KaTeX (même rendu que HorlogeModulaire : katex.renderToString, sans CDN). Les formules longues défilent dans leur boîte. */
export function Tex({ expr, bloc = false, className = "" }: { expr: string; bloc?: boolean; className?: string }) {
  const html = useMemo(() => katex.renderToString(expr, { throwOnError: false, output: "html", displayMode: false }), [expr]);
  if (bloc) {
    return <div className={`max-w-full overflow-x-auto py-1 ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const ZONES: Array<{ re: RegExp; fond: string; icone: ReactNode; puce: string }> = [
  { re: /d[ée]couvr/i, fond: "border-sky-100 bg-sky-50", icone: <IconSearch size={15} />, puce: "bg-sky-100 text-sky-700" },
  { re: /comprend/i, fond: "border-violet-100 bg-violet-50", icone: <IconBulb size={15} />, puce: "bg-violet-100 text-violet-700" },
  { re: /v[ée]rifi/i, fond: "border-emerald-100 bg-emerald-50", icone: <IconCircleCheck size={15} />, puce: "bg-emerald-100 text-emerald-700" },
];

/** Zone nommée d'une simulation (Découvrir, Comprendre, Vérifier, Paramètres, Résultat…) : fond pastel, coins arrondis, petite icône, titre sans majuscules intégrales. */
export function Zone({ titre, children, ton = "neutre" }: { titre: string; children: ReactNode; ton?: "neutre" | "resultat" | "explication" }) {
  const connue = ZONES.find((z) => z.re.test(titre));
  const fond = connue
    ? connue.fond
    : ton === "resultat"
      ? "border-emerald-100 bg-emerald-50"
      : ton === "explication"
        ? "border-amber-100 bg-amber-50/60"
        : "border-slate-200 bg-white";
  return (
    <section className={`flex min-w-0 flex-col gap-2.5 rounded-xl border p-3 sm:p-4 ${fond}`} aria-label={titre}>
      <h4 className="flex items-center gap-2 text-sm font-bold text-fh-bleu">
        {connue && (
          <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${connue.puce}`} aria-hidden="true">
            {connue.icone}
          </span>
        )}
        {titre}
      </h4>
      {children}
    </section>
  );
}

/** Explication en trois temps : Que faisons-nous ? Pourquoi ? Qu'obtenons-nous ? */
export function TroisQuestions({ quoi, pourquoi, obtenu }: { quoi: ReactNode; pourquoi: ReactNode; obtenu: ReactNode }) {
  const ligne = (etiquette: string, couleur: string, contenu: ReactNode) => (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <span className={`shrink-0 text-xs font-bold sm:w-28 sm:pt-0.5 ${couleur}`}>{etiquette}</span>
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-fh-ardoise">{contenu}</div>
    </div>
  );
  return (
    <div className="flex flex-col gap-2.5">
      {ligne("Que faisons-nous ?", "text-fh-bleu-vif", quoi)}
      {ligne("Pourquoi ?", "text-fh-orange", pourquoi)}
      {ligne("Qu'obtenons-nous ?", "text-emerald-700", obtenu)}
    </div>
  );
}

export function Message({ type = "info", children }: { type?: "info" | "erreur" | "ok"; children: ReactNode }) {
  const style =
    type === "erreur"
      ? "bg-red-50 text-red-800 border-red-200"
      : type === "ok"
        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
        : "bg-amber-50 text-amber-900 border-amber-200";
  return (
    <p role={type === "erreur" ? "alert" : "status"} className={`rounded-lg border px-3 py-2 text-sm ${style}`}>
      {children}
    </p>
  );
}

interface ChampEntierProps {
  etiquette: string;
  valeur: string;
  onChange: (texte: string) => void;
  /** Résultat de lireEntier sur `valeur` (le parent le calcule déjà, on évite de le refaire). */
  lecture: LectureEntier;
  maxChiffres?: number;
  /** Texte d'aide additionnel sous le champ. */
  aide?: string;
}

/** Champ de saisie d'un entier : libellé associé, message d'erreur lié par aria-describedby. */
export function ChampEntier({ etiquette, valeur, onChange, lecture, aide }: ChampEntierProps) {
  const id = useId();
  const erreur = lecture.ok ? null : lecture.erreur;
  return (
    <div className="flex min-w-[7.5rem] flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-fh-ardoise/80">
        {etiquette}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={erreur !== null}
        aria-describedby={erreur ? `${id}-err` : aide ? `${id}-aide` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${
          erreur ? "border-red-400" : "border-fh-sable"
        }`}
      />
      {erreur ? (
        <span id={`${id}-err`} className="text-xs text-red-700">
          {erreur}
        </span>
      ) : aide ? (
        <span id={`${id}-aide`} className="text-xs text-fh-ardoise/60">
          {aide}
        </span>
      ) : null}
    </div>
  );
}

/** Lit un entier ou null (sans message), pour les champs facultatifs. */
export function entierOuNull(texte: string): bigint | null {
  const l = lireEntier(texte);
  return l.ok ? l.valeur : null;
}

const BOUTON =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif";

export function Bouton({
  onClick,
  children,
  disabled,
  variante = "contour",
}: {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  variante?: "contour" | "plein";
}) {
  const style =
    variante === "plein"
      ? "border-fh-bleu-vif bg-fh-bleu-vif text-white hover:bg-fh-bleu"
      : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100";
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${BOUTON} ${style}`}>
      {children}
    </button>
  );
}

interface CommandesProps {
  etape: number;
  total: number;
  onPrecedent: () => void;
  onSuivant: () => void;
  onTout: () => void;
  onRecommencer: () => void;
  onExemple?: () => void;
}

/** Commandes pas à pas : précédent, suivant, tout afficher, recommencer, nouvel exemple. */
export function Commandes({ etape, total, onPrecedent, onSuivant, onTout, onRecommencer, onExemple }: CommandesProps) {
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Commandes pas à pas" className="flex flex-wrap items-center gap-2">
        <Bouton onClick={onPrecedent} disabled={etape <= 0}>
          <IconPlayerTrackPrev size={18} aria-hidden="true" />
          Étape précédente
        </Bouton>
        <Bouton variante="plein" onClick={onSuivant} disabled={etape >= total}>
          Étape suivante
          <IconPlayerTrackNext size={18} aria-hidden="true" />
        </Bouton>
        <Bouton onClick={onTout} disabled={etape >= total}>
          <IconEye size={18} aria-hidden="true" />
          Tout afficher
        </Bouton>
        <Bouton onClick={onRecommencer} disabled={etape === 0}>
          <IconRefresh size={18} aria-hidden="true" />
          Recommencer
        </Bouton>
        {onExemple && (
          <Bouton onClick={onExemple}>
            <IconDice5 size={18} aria-hidden="true" />
            Nouvel exemple
          </Bouton>
        )}
      </div>
      <p className="text-xs text-fh-ardoise/70" aria-live="polite">
        Étape {etape} sur {total}
      </p>
    </div>
  );
}

/** Étape courante bornée dans [0, total]. */
export function borner(etape: number, total: number): number {
  return Math.max(0, Math.min(total, etape));
}

/** Écriture TeX d'une combinaison linéaire : somme([[2,"x"],[3,"y"]]) = « 2x + 3y ». Une variable vide ("") désigne un terme constant. Les coefficients nuls disparaissent. */
export function somme(termes: Array<[bigint | number, string]>): string {
  let s = "";
  for (const [coef, v] of termes) {
    const c = BigInt(coef);
    if (c === BigInt(0)) continue;
    const negatif = c < BigInt(0);
    const absolu = negatif ? -c : c;
    const nombre = v !== "" && absolu === BigInt(1) ? "" : `${absolu}`;
    const corps = `${nombre}${v}`;
    s += s === "" ? `${negatif ? "-" : ""}${corps}` : ` ${negatif ? "-" : "+"} ${corps}`;
  }
  return s === "" ? "0" : s;
}

export interface OngletDef {
  id: string;
  libelle: string;
  icone?: ReactNode;
}

/** Teintes pastel des cartes d'onglets (inactif : fond clair ; actif : fond plus prononcé + bordure de la couleur). */
const TEINTES_ONGLETS = [
  { repos: "bg-sky-50 border-sky-100 text-sky-900", actif: "bg-sky-200 border-sky-500 text-sky-950", pastille: "bg-sky-600" },
  { repos: "bg-fuchsia-50 border-fuchsia-100 text-fuchsia-900", actif: "bg-fuchsia-200 border-fuchsia-500 text-fuchsia-950", pastille: "bg-fuchsia-600" },
  { repos: "bg-emerald-50 border-emerald-100 text-emerald-900", actif: "bg-emerald-200 border-emerald-500 text-emerald-950", pastille: "bg-emerald-600" },
  { repos: "bg-amber-50 border-amber-100 text-amber-900", actif: "bg-amber-200 border-amber-500 text-amber-950", pastille: "bg-amber-600" },
  { repos: "bg-indigo-50 border-indigo-100 text-indigo-900", actif: "bg-indigo-200 border-indigo-500 text-indigo-950", pastille: "bg-indigo-600" },
  { repos: "bg-rose-50 border-rose-100 text-rose-900", actif: "bg-rose-200 border-rose-500 text-rose-950", pastille: "bg-rose-600" },
];

/**
 * Menu d'onglets accessible (rôle tablist, flèches, Début/Fin) : grille de cartes compactes, icône au-dessus du libellé,
 * tous les onglets visibles sans défilement (2 colonnes en dessous de 360 px, 3 ensuite, une seule rangée sur grand écran).
 * Le panneau associé est rendu par l'appelant avec l'id `${prefixe}-panneau-${id}`. Le paramètre `grille` n'est plus utilisé (compatibilité).
 */
export function Onglets({
  onglets,
  actif,
  onChoisir,
  prefixe,
  etiquette,
}: {
  onglets: OngletDef[];
  actif: string;
  onChoisir: (id: string) => void;
  prefixe: string;
  etiquette: string;
  grille?: string;
}) {
  function touche(ev: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let cible = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") cible = (index + 1) % onglets.length;
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") cible = (index - 1 + onglets.length) % onglets.length;
    else if (ev.key === "Home") cible = 0;
    else if (ev.key === "End") cible = onglets.length - 1;
    if (cible < 0) return;
    ev.preventDefault();
    onChoisir(onglets[cible].id);
    document.getElementById(`${prefixe}-onglet-${onglets[cible].id}`)?.focus();
  }
  // Colonnes sur grand écran : une rangée si possible (jusqu'à 6), sinon on équilibre.
  const colonnes = onglets.length === 8 ? 4 : Math.min(onglets.length, 6);
  const colsGrand = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-4", "md:grid-cols-5", "md:grid-cols-6"][colonnes];
  return (
    <div role="tablist" aria-label={etiquette} className={`grid grid-cols-2 gap-1.5 min-[360px]:grid-cols-3 sm:gap-2 ${colsGrand}`}>
      {onglets.map((o, i) => {
        const selectionne = o.id === actif;
        const t = TEINTES_ONGLETS[i % TEINTES_ONGLETS.length];
        return (
          <button
            key={o.id}
            id={`${prefixe}-onglet-${o.id}`}
            role="tab"
            type="button"
            aria-selected={selectionne}
            aria-controls={`${prefixe}-panneau-${o.id}`}
            tabIndex={selectionne ? 0 : -1}
            onClick={() => onChoisir(o.id)}
            onKeyDown={(ev) => touche(ev, i)}
            className={`flex min-h-[3.75rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-1.5 text-center text-[12.5px] font-semibold leading-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif min-[360px]:text-[13px] ${
              selectionne ? `${t.actif} border-2 shadow-sm` : `${t.repos} hover:brightness-95`
            }`}
          >
            {o.icone ?? (
              <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${t.pastille}`} aria-hidden="true">
                {i + 1}
              </span>
            )}
            <span className="max-w-full break-words">{o.libelle}</span>
          </button>
        );
      })}
    </div>
  );
}

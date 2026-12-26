"use client";

import { useId, useState, type ReactNode } from "react";

import { Curseur } from "@/components/labo-moivre/ui";
import { MAX_CHIFFRES, depuisPas, lireQ, num, q, txtQ, type Q } from "@/lib/barycentre29/rationnel";
import type { Pt } from "@/lib/barycentre29/moteur";

/** Valeur absolue maximale acceptée dans un champ (les saisies excessives sont refusées avec un message). */
export const BORNE_SAISIE = 1000;

/**
 * Champ numérique exact : accepte « 3 », « −2,5 », « 3/4 ». Tant que la saisie est invalide ou incomplète, la valeur précédente est
 * conservée et un message s'affiche ; la saisie n'est jamais écrasée pendant la frappe.
 */
export function ChampQ({
  etiquette,
  valeur,
  onChange,
  min = -BORNE_SAISIE,
  max = BORNE_SAISIE,
  aide,
  largeur = "w-24",
}: {
  etiquette: ReactNode;
  valeur: Q;
  onChange: (v: Q) => void;
  min?: number;
  max?: number;
  aide?: string;
  largeur?: string;
}) {
  const id = useId();
  const [tampon, setTampon] = useState<string | null>(null);
  let erreur: string | null = null;
  if (tampon !== null && tampon.trim() !== "") {
    const l = lireQ(tampon);
    if (!l.ok) erreur = l.erreur;
    else if (num(l.valeur) < min || num(l.valeur) > max) erreur = `Choisis une valeur entre ${min} et ${max}.`;
  }
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</label>
      <input
        id={id}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        value={tampon ?? txtQ(valeur).replace("−", "-")}
        aria-invalid={erreur !== null}
        aria-describedby={erreur ? `${id}-e` : undefined}
        onChange={(e) => {
          const t = e.target.value;
          setTampon(t);
          const l = lireQ(t);
          if (l.ok && num(l.valeur) >= min && num(l.valeur) <= max) onChange(l.valeur);
        }}
        onBlur={() => setTampon(null)}
        className={`min-h-11 ${largeur} rounded-lg border bg-white px-2 text-center text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${erreur ? "border-red-400" : "border-fh-sable"}`}
      />
      {erreur && <p id={`${id}-e`} role="alert" className="m-0 max-w-[16rem] text-xs text-red-700">{erreur}</p>}
      {!erreur && aide && <p className="m-0 max-w-[16rem] text-xs text-fh-ardoise/60">{aide}</p>}
    </div>
  );
}

/** Curseur + champ liés, valeurs rationnelles exactes arrondies au pas (le curseur ne produit jamais de flottant parasite). */
export function CurseurQ({ etiquette, valeur, min, max, pas = q(1, 2), onChange, unite }: { etiquette: ReactNode; valeur: Q; min: number; max: number; pas?: Q; onChange: (v: Q) => void; unite?: string }) {
  return (
    <Curseur etiquette={etiquette} valeur={num(valeur)} min={min} max={max} pas={num(pas)} decimales={2} unite={unite} onChange={(v) => onChange(depuisPas(v, pas))} />
  );
}

/** Deux champs (abscisse, ordonnée) pour saisir un point au clavier : alternative à la souris et au doigt. */
export function ChampPoint({ nom, valeur, onChange, min = -20, max = 20 }: { nom: string; valeur: Pt; onChange: (p: Pt) => void; min?: number; max?: number }) {
  const court = nom.replace(/^Coordonnées de /, "");
  return (
    <fieldset className="m-0 flex min-w-0 flex-wrap items-end gap-2 rounded-lg border border-fh-sable bg-white px-2 pb-2 pt-1">
      <legend className="px-1 text-xs font-bold text-fh-bleu">{nom}</legend>
      <ChampQ etiquette={`Abscisse de ${court}`} valeur={valeur.x} min={min} max={max} largeur="w-20" onChange={(x) => onChange({ x, y: valeur.y })} />
      <ChampQ etiquette={`Ordonnée de ${court}`} valeur={valeur.y} min={min} max={max} largeur="w-20" onChange={(y) => onChange({ x: valeur.x, y })} />
    </fieldset>
  );
}

export { MAX_CHIFFRES };

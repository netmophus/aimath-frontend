"use client";

import { useId, useState } from "react";

import { cx, type Cx } from "@/lib/complexes";

// --- Saisie précise d'un nombre (partie réelle ou imaginaire d'une affixe) -------------------------------------------

const fmt = (v: number) => String(Number(v.toFixed(3))).replace(".", ",");
const FORME_NOMBRE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

/**
 * Champ numérique : virgule ou point décimal acceptés, valeur bornée au repère. Une saisie vide ou illisible n'est jamais
 * appliquée : à la sortie du champ l'ancienne valeur est conservée et un message l'explique.
 */
function ChampNombre({ nom, partie, valeur, lim, onValider }: { nom: string; partie: "réelle" | "imaginaire"; valeur: number; lim: number; onValider: (v: number) => void }) {
  const id = useId();
  const [tampon, setTampon] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const affiche = tampon ?? fmt(valeur);
  const invalide = tampon !== null && tampon.trim() !== "" && !FORME_NOMBRE.test(tampon.trim());
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-semibold text-fh-ardoise/80">
        <span aria-hidden="true">{partie === "réelle" ? "Re" : "Im"}</span>
        <span className="sr-only">
          Point {nom}, partie {partie}
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={affiche}
          aria-invalid={invalide}
          onFocus={() => setNote(null)}
          onChange={(e) => {
            const t = e.target.value;
            setTampon(t);
            setNote(null);
            const s = t.trim();
            if (!FORME_NOMBRE.test(s)) return;
            const v = Number(s.replace(",", "."));
            if (!Number.isFinite(v)) return;
            const borne = Math.min(lim, Math.max(-lim, v));
            if (borne !== v) setNote(`Ramené à ${fmt(borne)} : le repère va de −${lim} à ${lim}.`);
            onValider(Number(borne.toFixed(6)));
          }}
          onBlur={() => {
            const s = (tampon ?? "").trim();
            if (tampon !== null && !FORME_NOMBRE.test(s)) setNote(`Valeur non valide : « ${tampon} ». L'ancienne valeur est conservée.`);
            setTampon(null);
          }}
          className={`min-h-11 w-[4.5rem] rounded-lg border bg-white px-2 text-center text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${invalide ? "border-red-400" : "border-fh-sable"}`}
        />
      </label>
      {note && (
        <span role="status" className="text-xs text-orange-700">
          {note}
        </span>
      )}
    </div>
  );
}

export default function SaisiePoint({ nom, z, couleur, lim, onChange }: { nom: string; z: Cx; couleur: string; lim: number; onChange: (z: Cx) => void }) {
  return (
    <div role="group" aria-label={`Affixe du point ${nom}`} className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1 rounded-lg border border-fh-sable bg-white px-3 py-2">
      <span className="mt-2.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: couleur }} aria-hidden="true">
        {nom}
      </span>
      <ChampNombre nom={nom} partie="réelle" valeur={z.re} lim={lim} onValider={(v) => onChange(cx(v, z.im))} />
      <ChampNombre nom={nom} partie="imaginaire" valeur={z.im} lim={lim} onValider={(v) => onChange(cx(z.re, v))} />
    </div>
  );
}

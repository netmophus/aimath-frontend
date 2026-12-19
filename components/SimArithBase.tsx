"use client";

import { useMemo } from "react";
import katex from "katex";

/** Briques communes des simulations d'arithmétique (multiples, division, classes, cycles, tables). */

export function Tex({ expr, className = "" }: { expr: string; className?: string }) {
  const html = useMemo(() => katex.renderToString(expr, { throwOnError: false, output: "html" }), [expr]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Entier TeX : un négatif est entre parenthèses quand il suit un opérateur ou un facteur. */
export function entierTex(x: number | bigint): string {
  return x < 0 ? `(${x})` : `${x}`;
}

/** Classe de congruence en TeX : \overline{r}. */
export function classeTex(r: number): string {
  return `\\overline{${r}}`;
}

interface ChampProps {
  id: string;
  etiquette: string;
  valeur: string;
  onChange: (v: string) => void;
  invalide: boolean;
  aide?: string;
}

export function ChampEntier({ id, etiquette, valeur, onChange, invalide, aide }: ChampProps) {
  return (
    <div className="flex min-w-[8rem] flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-fh-ardoise/80">
        {etiquette}
      </label>
      <input
        id={id}
        type="text"
        inputMode="text"
        autoComplete="off"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalide}
        aria-describedby={aide ? `${id}-aide` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${
          invalide ? "border-red-400" : "border-fh-sable"
        }`}
      />
      {aide && (
        <span id={`${id}-aide`} className="text-xs text-fh-ardoise/60">
          {aide}
        </span>
      )}
    </div>
  );
}

export function MessageEntree({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
      {children}
    </p>
  );
}

export function CadreSimulation({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="my-4 flex flex-col gap-4 rounded-2xl border border-fh-sable bg-white p-4">
      <h3 className="text-lg font-bold text-fh-bleu">{titre}</h3>
      {children}
    </div>
  );
}

/** Classe écrite en HTML (surlignage) : plus léger que KaTeX dans les grandes tables. */
export function ClasseTexte({ r }: { r: number }) {
  return <span className="underline-offset-0 [text-decoration:overline]">{r}</span>;
}

/** Encadré d'erreur de syntaxe affiché à la place d'une simulation mal formée (même style que HorlogeErreur). */
export function SimulationArithErreur({ titre, message }: { titre: string; message: string }) {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
      <p className="font-semibold text-amber-800">{titre} non affichable</p>
      <p className="mt-1 text-amber-700">{message}</p>
    </div>
  );
}

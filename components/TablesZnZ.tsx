"use client";

import { useId, useState } from "react";

import { TABLES_MODULO_MAX, TABLES_MODULO_MIN, type OperationTables, type TablesData } from "@/lib/tables";
import { diviseursDeZero, inversibles, lireEntierBorne } from "@/lib/simArith";
import { CadreSimulation, ChampEntier, ClasseTexte, MessageEntree, Tex, classeTex } from "./SimArithBase";

/**
 * Tables d'addition et de multiplication de ℤ/nℤ. Mise en évidence : éléments neutres, éléments inversibles (ligne qui
 * contient 1̄), diviseurs de zéro (a ≠ 0, b ≠ 0, ab = 0). Un clic sur une case détaille le calcul.
 */

interface Selection {
  op: "addition" | "multiplication";
  a: number;
  b: number;
}

function TableOperation({
  n,
  op,
  zeroDiv,
  selection,
  onChoix,
}: {
  n: number;
  op: "addition" | "multiplication";
  zeroDiv: Set<number>;
  selection: Selection | null;
  onChoix: (s: Selection) => void;
}) {
  const neutre = op === "addition" ? 0 : 1 % n;
  const resultat = (a: number, b: number) => (op === "addition" ? (a + b) % n : (a * b) % n);
  const classes = Array.from({ length: n }, (_, i) => i);
  const symbole = op === "addition" ? "+" : "×";
  return (
    <div>
      <div className="overflow-x-auto [contain:inline-size]">
      <table className="border-collapse text-center text-sm" aria-label={`Table ${op === "addition" ? "d'addition" : "de multiplication"} de Z/${n}Z`}>
        <thead>
          <tr>
            <th className="h-9 w-9 border border-fh-sable bg-fh-bleu text-white">{symbole}</th>
            {classes.map((b) => (
              <th key={b} scope="col" className={`h-9 w-9 border border-fh-sable bg-fh-bleu text-white ${b === neutre ? "outline outline-2 -outline-offset-2 outline-fh-orange" : ""}`}>
                <ClasseTexte r={b} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {classes.map((a) => (
            <tr key={a}>
              <th
                scope="row"
                className={`h-9 w-9 border border-fh-sable bg-fh-bleu text-white ${a === neutre ? "outline outline-2 -outline-offset-2 outline-fh-orange" : ""}`}
              >
                <ClasseTexte r={a} />
              </th>
              {classes.map((b) => {
                const r = resultat(a, b);
                const estNeutre = r === neutre;
                const diviseurZero = op === "multiplication" && a !== 0 && b !== 0 && r === 0;
                const actif = selection?.op === op && selection.a === a && selection.b === b;
                const fond = diviseurZero ? "bg-red-100 text-red-800" : estNeutre ? "bg-green-100 text-green-800" : r === 0 ? "bg-slate-100" : "bg-white";
                return (
                  <td key={b} className="p-0">
                    <button
                      type="button"
                      onClick={() => onChoix({ op, a, b })}
                      aria-label={`${a} ${symbole} ${b} égale ${r} modulo ${n}`}
                      aria-pressed={actif}
                      className={`h-9 w-9 border border-fh-sable font-semibold ${fond} ${actif ? "outline outline-2 -outline-offset-2 outline-fh-bleu" : ""}`}
                    >
                      <ClasseTexte r={r} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p className="mt-2 text-xs text-fh-ardoise/70">
        {op === "addition"
          ? "Contour orange : élément neutre 0̄ (a + 0̄ = a). Cases vertes : résultat 0̄, c'est-à-dire a et b opposés."
          : `Contour orange : élément neutre 1̄ (a × 1̄ = a). Cases vertes : résultat 1̄, c'est-à-dire a et b inverses l'un de l'autre. Cases rouges : produit nul de deux classes non nulles (diviseurs de zéro${zeroDiv.size ? "" : " : aucun ici"}).`}
      </p>
    </div>
  );
}

export default function TablesZnZ({ data }: { data: TablesData }) {
  const id = useId();
  const [saisieN, setSaisieN] = useState(String(data.modulo));
  const [operation, setOperation] = useState<OperationTables>(data.operation);
  const [selection, setSelection] = useState<Selection | null>(null);
  const nLu = lireEntierBorne(saisieN);
  const n = nLu !== null && nLu >= TABLES_MODULO_MIN && nLu <= TABLES_MODULO_MAX ? nLu : null;
  const unites = n !== null ? inversibles(n) : new Map<number, number>();
  const zeroDiv = new Set(n !== null ? diviseursDeZero(n) : []);
  const montrerAdd = operation !== "multiplication";
  const montrerMul = operation !== "addition";

  const detail = (() => {
    if (!selection || n === null || selection.a >= n || selection.b >= n) return null;
    const { op, a, b } = selection;
    if (op === "addition") {
      const brut = a + b;
      return `${classeTex(a)} + ${classeTex(b)} = ${classeTex(brut % n)}` + (brut >= n ? `\\quad(\\text{car } ${a}+${b}=${brut}=${n}\\times1+${brut % n})` : `\\quad(\\text{car } ${a}+${b}=${brut}<${n}\\text{, donc le reste est } ${brut})`);
    }
    const brut = a * b;
    const q = Math.floor(brut / n);
    return `${classeTex(a)} \\times ${classeTex(b)} = ${classeTex(brut % n)}` + `\\quad(\\text{car } ${a}\\times${b}=${brut}=${n}\\times${q}+${brut % n})`;
  })();

  return (
    <CadreSimulation titre="Tables de ℤ/nℤ">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Dans <Tex expr="\mathbb{Z}/n\mathbb{Z}" />, on additionne et on multiplie des <strong>classes</strong> : <Tex expr="\overline{a}+\overline{b}=\overline{a+b}" /> et{" "}
        <Tex expr="\overline{a}\times\overline{b}=\overline{a\times b}" />. On lit le résultat en ne gardant que le reste dans la division par <Tex expr="n" />. Clique
        sur une case pour voir le calcul.
      </aside>

      <div className="flex flex-wrap items-end gap-3">
        <ChampEntier id={`${id}-n`} etiquette={`Module n (de ${TABLES_MODULO_MIN} à ${TABLES_MODULO_MAX})`} valeur={saisieN} onChange={(v) => { setSaisieN(v); setSelection(null); }} invalide={n === null} />
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-op`} className="text-xs font-medium text-fh-ardoise/80">
            Opération
          </label>
          <select
            id={`${id}-op`}
            value={operation}
            onChange={(e) => setOperation(e.target.value as OperationTables)}
            className="min-h-11 rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu"
          >
            <option value="les deux">Addition et multiplication</option>
            <option value="addition">Addition</option>
            <option value="multiplication">Multiplication</option>
          </select>
        </div>
      </div>

      {n === null ? (
        <MessageEntree>Entre un module n entier compris entre {TABLES_MODULO_MIN} et {TABLES_MODULO_MAX}.</MessageEntree>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            {montrerAdd && <TableOperation n={n} op="addition" zeroDiv={zeroDiv} selection={selection} onChoix={setSelection} />}
            {montrerMul && <TableOperation n={n} op="multiplication" zeroDiv={zeroDiv} selection={selection} onChoix={setSelection} />}
          </div>

          {detail && (
            <p className="overflow-x-auto [contain:inline-size] rounded-lg bg-fh-creme px-3 py-2 text-fh-bleu" aria-live="polite">
              <Tex expr={detail} />
            </p>
          )}

          {montrerMul && (
            <div className="flex flex-col gap-1 text-sm text-fh-ardoise" aria-live="polite">
              <p>
                <strong>Éléments inversibles</strong> :{" "}
                <Tex expr={[...unites.entries()].map(([a, b]) => `${classeTex(a)}\\ (\\text{inverse } ${classeTex(b)})`).join(",\\ ") || "\\text{aucun}"} />.
              </p>
              <p>
                <strong>Diviseurs de zéro</strong> :{" "}
                {zeroDiv.size === 0 ? "aucun (tous les éléments non nuls sont inversibles)." : <Tex expr={[...zeroDiv].map(classeTex).join(",\\ ")} />}
              </p>
            </div>
          )}
          {montrerAdd && (
            <p className="text-sm text-fh-ardoise">
              <strong>Opposés</strong> : <Tex expr={Array.from({ length: n }, (_, a) => `-${classeTex(a)}=${classeTex((n - a) % n)}`).join(",\\ ")} />.
            </p>
          )}
        </>
      )}
    </CadreSimulation>
  );
}

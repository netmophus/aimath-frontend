"use client";

import { useId, useMemo, useState } from "react";

import { CESAR_MESSAGE_MAX, chiffrerCesar, decalageInverse, detailCesar, lecturesPossibles, type CesarData, type ModeCesar } from "@/lib/cesar";
import { CadreSimulation, Tex } from "./SimArithBase";

/**
 * Chiffrement de César : correspondance A=0…Z=25, formule C ≡ M + k (mod 26), détail des dix premières lettres,
 * déchiffrement par le décalage 26 − k et liste des 26 lectures possibles d'un texte chiffré.
 */

const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

function TableAlphabet() {
  return (
    <div className="overflow-x-auto [contain:inline-size]">
      <table className="w-full border-collapse text-center text-xs sm:text-sm">
        <caption className="pb-2 text-left text-xs text-fh-ardoise/70">Correspondance entre lettres et entiers : A = 0, B = 1, …, Z = 25</caption>
        {[0, 13].map((debut) => (
          <tbody key={debut}>
            <tr className="bg-fh-bleu text-white">
              <th scope="row" className="border border-fh-sable px-1 py-1">Lettre</th>
              {ALPHABET.slice(debut, debut + 13).map((l) => (
                <td key={l} className="border border-fh-sable px-0.5 py-1 font-bold">{l}</td>
              ))}
            </tr>
            <tr className="bg-fh-creme">
              <th scope="row" className="border border-fh-sable px-1 py-1">Nombre</th>
              {ALPHABET.slice(debut, debut + 13).map((l, i) => (
                <td key={l} className="border border-fh-sable px-0.5 py-1">{debut + i}</td>
              ))}
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  );
}

export default function CesarChiffrement({ data }: { data: CesarData }) {
  const id = useId();
  const [message, setMessage] = useState(data.message);
  const [decalage, setDecalage] = useState(data.decalage);
  const [mode, setMode] = useState<ModeCesar>(data.mode);
  const [toutes, setToutes] = useState(false);

  const k = decalage;
  const kEff = mode === "chiffrer" ? k : decalageInverse(k);
  const resultat = useMemo(() => chiffrerCesar(message, kEff), [message, kEff]);
  const detail = useMemo(() => detailCesar(message, kEff), [message, kEff]);
  const lectures = useMemo(() => (toutes ? lecturesPossibles(message) : []), [toutes, message]);

  const boutonMode = (m: ModeCesar, texte: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => setMode(m)}
      className={`min-h-11 flex-1 rounded-lg border px-3 text-sm font-semibold ${mode === m ? "border-fh-bleu bg-fh-bleu text-white" : "border-fh-sable bg-white text-fh-bleu"}`}
    >
      {texte}
    </button>
  );

  return (
    <CadreSimulation titre="Chiffrement de César">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Chaque lettre est remplacée par la lettre située <strong>k</strong> rangs plus loin dans l&apos;alphabet, en revenant au début après Z. Avec les nombres
        A = 0, …, Z = 25, cela revient à calculer dans <Tex expr="\mathbb{Z}/26\mathbb{Z}" /> : <Tex expr="C \equiv M + k \pmod{26}" />. Les espaces, chiffres et
        signes de ponctuation ne changent pas ; les lettres accentuées sont d&apos;abord ramenées à leur lettre de base (é devient e).
      </aside>

      <TableAlphabet />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-m`} className="text-xs font-medium text-fh-ardoise/80">
            {mode === "chiffrer" ? "Message à chiffrer" : "Texte chiffré à déchiffrer"} ({message.length}/{CESAR_MESSAGE_MAX} caractères)
          </label>
          <textarea
            id={`${id}-m`}
            rows={2}
            maxLength={CESAR_MESSAGE_MAX}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-fh-sable bg-white px-3 py-2 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-[10rem] flex-1 flex-col gap-1">
            <label htmlFor={`${id}-k`} className="text-xs font-medium text-fh-ardoise/80">
              Décalage k (de 0 à 25) : <strong className="text-fh-bleu">{k}</strong>
            </label>
            <input id={`${id}-k`} type="range" min={0} max={25} step={1} value={k} onChange={(e) => setDecalage(Number(e.target.value))} className="min-h-11 w-full accent-fh-orange" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-kn`} className="text-xs font-medium text-fh-ardoise/80">Valeur de k</label>
            <input
              id={`${id}-kn`}
              type="number"
              min={0}
              max={25}
              value={k}
              onChange={(e) => {
                const v = Math.round(Number(e.target.value));
                if (Number.isFinite(v)) setDecalage(Math.min(25, Math.max(0, v)));
              }}
              className="min-h-11 w-24 rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
            />
          </div>
        </div>
        <div className="flex gap-2" role="group" aria-label="Opération">
          {boutonMode("chiffrer", "Chiffrer")}
          {boutonMode("dechiffrer", "Déchiffrer")}
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-fh-creme px-4 py-3 text-sm text-fh-ardoise" aria-live="polite">
        <p className="text-xs font-medium text-fh-ardoise/70">{mode === "chiffrer" ? "Message chiffré" : "Message déchiffré"}</p>
        <p className="break-words font-mono text-lg font-bold text-fh-bleu">{resultat === "" ? "(vide)" : resultat}</p>
        {mode === "chiffrer" ? (
          <p>
            Formule appliquée : <Tex expr={`C \\equiv M + ${k} \\pmod{26}`} />.
          </p>
        ) : (
          <p>
            Déchiffrer, c&apos;est chiffrer avec le décalage <Tex expr={`26 - ${k} \\equiv ${kEff} \\pmod{26}`} /> : <Tex expr={`M \\equiv C - ${k} \\equiv C + ${kEff} \\pmod{26}`} />.
          </p>
        )}
      </div>

      {detail.length > 0 && (
        <div className="overflow-x-auto [contain:inline-size]">
          <table className="w-full min-w-[300px] border-collapse text-center text-sm">
            <caption className="pb-2 text-left text-xs text-fh-ardoise/70">
              Détail des {detail.length} première{detail.length > 1 ? "s" : ""} lettre{detail.length > 1 ? "s" : ""} (décalage utilisé : {kEff})
            </caption>
            <thead>
              <tr className="bg-fh-bleu text-white">
                <th scope="col" className="border border-fh-sable px-2 py-1">Lettre</th>
                <th scope="col" className="border border-fh-sable px-2 py-1">Nombre</th>
                <th scope="col" className="border border-fh-sable px-2 py-1">Nombre + {kEff} mod 26</th>
                <th scope="col" className="border border-fh-sable px-2 py-1">Lettre obtenue</th>
              </tr>
            </thead>
            <tbody>
              {detail.map((l, i) => (
                <tr key={i} className="bg-white">
                  <td className="border border-fh-sable px-2 py-1 font-semibold">{l.lettre}</td>
                  <td className="border border-fh-sable px-2 py-1">{l.nombre}</td>
                  <td className="border border-fh-sable px-2 py-1">{l.nombre + kEff >= 26 ? `${l.nombre + kEff} − 26 = ` : ""}{l.decale}</td>
                  <td className="border border-fh-sable px-2 py-1 font-bold text-fh-orange">{l.resultat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          aria-expanded={toutes}
          onClick={() => setToutes((v) => !v)}
          className="min-h-11 self-start rounded-lg border border-fh-bleu bg-white px-4 text-sm font-semibold text-fh-bleu"
        >
          {toutes ? "Masquer les 26 décalages" : "Tester les 26 décalages"}
        </button>
        {toutes && (
          <div className="flex flex-col gap-1 text-sm">
            <p className="text-xs text-fh-ardoise/70">
              Le champ ci-dessus est lu comme un texte chiffré : voici sa lecture pour chacun des 26 décalages possibles. Une seule est un texte qui a du sens, d&apos;où la faiblesse du procédé.
            </p>
            <ol className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">
              {lectures.map((l) => (
                <li key={l.decalage} className="break-words rounded-md bg-fh-creme px-2 py-1">
                  <span className="font-semibold text-fh-bleu">k = {l.decalage}</span> : <span className="font-mono">{l.texte}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </CadreSimulation>
  );
}

"use client";

import { useId, useMemo, useState } from "react";

import { analyserLargeur, ecrireEnBase, groupesDe4, lireValeurBase, type BaseSource, type BasesData, type Largeur } from "@/lib/bases";
import { CadreSimulation, ChampEntier, MessageEntree, Tex } from "./SimArithBase";

/**
 * Conversion entre les bases 2, 10 et 16 : binaire groupé par 4 bits (un groupe = un chiffre hexadécimal),
 * plage représentable sur 8, 16 ou 32 bits et dépassement de capacité (valeur mod 2^bits).
 */

function Groupes({ valeur, min = 4, legende }: { valeur: bigint; min?: number; legende: string }) {
  const groupes = groupesDe4(valeur, min);
  return (
    <div role="group" aria-label={legende} className="flex flex-wrap gap-x-2 gap-y-2">
      {groupes.map((g, i) => (
        <div key={i} className="flex flex-col items-center rounded-md border border-fh-sable bg-white px-1.5 py-1">
          <span className="font-mono text-sm text-fh-bleu">{g}</span>
          <span aria-hidden="true" className="text-xs text-fh-ardoise/50">↓</span>
          <span className="font-mono text-base font-bold text-fh-orange">{parseInt(g, 2).toString(16).toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
}

const classeSelect = "min-h-11 w-full rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20";

export default function ConvertisseurBases({ data }: { data: BasesData }) {
  const id = useId();
  const [saisie, setSaisie] = useState(data.valeur);
  const [base, setBase] = useState<BaseSource>(data.base);
  const [bits, setBits] = useState<Largeur>(data.bits);

  const lecture = useMemo(() => lireValeurBase(saisie, base), [saisie, base]);
  const analyse = useMemo(() => (lecture.ok ? analyserLargeur(lecture.valeur, bits) : null), [lecture, bits]);

  return (
    <CadreSimulation titre="Conversion entre les bases 2, 10 et 16">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Un ordinateur stocke un entier naturel sur un nombre fixé de <strong>bits</strong> (chiffres binaires). Sur <Tex expr="b" /> bits, on ne peut écrire que les
        entiers de <Tex expr="0" /> à <Tex expr="2^{b}-1" /> : au-delà, seul le reste modulo <Tex expr="2^{b}" /> est conservé, c&apos;est le dépassement de capacité.
        Quatre bits correspondent exactement à un chiffre hexadécimal.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier id={`${id}-v`} etiquette="Valeur (écrite dans la base choisie)" valeur={saisie} onChange={setSaisie} invalide={!lecture.ok} />
        <div className="flex min-w-[8rem] flex-1 flex-col gap-1">
          <label htmlFor={`${id}-b`} className="text-xs font-medium text-fh-ardoise/80">Base de la valeur saisie</label>
          <select id={`${id}-b`} value={base} onChange={(e) => setBase(Number(e.target.value) as BaseSource)} className={classeSelect}>
            <option value={2}>Base 2 (binaire)</option>
            <option value={10}>Base 10 (décimale)</option>
            <option value={16}>Base 16 (hexadécimale)</option>
          </select>
        </div>
        <div className="flex min-w-[8rem] flex-1 flex-col gap-1">
          <label htmlFor={`${id}-w`} className="text-xs font-medium text-fh-ardoise/80">Largeur de représentation</label>
          <select id={`${id}-w`} value={bits} onChange={(e) => setBits(Number(e.target.value) as Largeur)} className={classeSelect}>
            <option value={8}>8 bits (1 octet)</option>
            <option value={16}>16 bits</option>
            <option value={32}>32 bits</option>
          </select>
        </div>
      </div>

      {!lecture.ok || analyse === null ? (
        <MessageEntree>{lecture.ok ? "" : lecture.message}</MessageEntree>
      ) : (
        <>
          <div className="overflow-x-auto [contain:inline-size]">
            <table className="w-full min-w-[300px] border-collapse text-left text-sm">
              <caption className="pb-2 text-left text-xs text-fh-ardoise/70">Les trois écritures du même entier</caption>
              <tbody>
                {([2, 10, 16] as const).map((b) => (
                  <tr key={b} className="bg-white">
                    <th scope="row" className="border border-fh-sable bg-fh-bleu px-2 py-1 text-white">Base {b}</th>
                    <td className="break-all border border-fh-sable px-2 py-1 font-mono font-bold text-fh-bleu">
                      {ecrireEnBase(lecture.valeur, b)}
                      <span className="font-sans text-xs font-normal text-fh-ardoise/60"> ({b === 2 ? "chiffres 0, 1" : b === 10 ? "chiffres 0 à 9" : "chiffres 0 à 9, A à F"})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2" aria-live="polite">
            <p className="text-sm font-medium text-fh-bleu">Binaire groupé par 4 bits, chaque groupe correspondant à un chiffre hexadécimal</p>
            <Groupes valeur={lecture.valeur} legende="Groupes de 4 bits et chiffres hexadécimaux associés" />
          </div>

          <div className={`flex flex-col gap-2 rounded-xl px-4 py-3 text-sm text-fh-ardoise ${analyse.depasse ? "bg-red-50" : "bg-fh-creme"}`} aria-live="polite">
            <p>
              Sur <strong>{bits} bits</strong>, on peut représenter les entiers de <Tex expr="0" /> à <Tex expr={`2^{${bits}}-1 = ${analyse.max.toString()}`} />.
            </p>
            {analyse.depasse ? (
              <>
                <p className="font-semibold text-red-700">
                  Dépassement de capacité : {lecture.valeur.toString()} est supérieur à {analyse.max.toString()}.
                </p>
                <p>
                  La machine conserve <Tex expr={`${lecture.valeur.toString()} \\equiv ${analyse.stocke.toString()} \\pmod{2^{${bits}}}`} />, soit la valeur{" "}
                  <strong>{analyse.stocke.toString()}</strong> (hexadécimal {ecrireEnBase(analyse.stocke, 16)}).
                </p>
                <Groupes valeur={analyse.stocke} min={bits} legende={`Valeur conservée sur ${bits} bits`} />
              </>
            ) : (
              <p>
                La valeur tient sur {bits} bits, sans dépassement. Elle s&apos;écrit {bits} chiffres binaires :{" "}
                <span className="break-all font-mono">{lecture.valeur.toString(2).padStart(bits, "0")}</span>.
              </p>
            )}
          </div>
        </>
      )}
    </CadreSimulation>
  );
}

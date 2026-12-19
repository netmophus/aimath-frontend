"use client";

import { useId, useMemo, useState } from "react";

import { calculerExpmod, cycleExact, lireBase, lireExposant, lireModulo, puissanceDeDix, valeurExacte, EXPMOD_CYCLE_MAX, type ExpmodData } from "@/lib/expmod";
import { CadreSimulation, ChampEntier, MessageEntree, Tex, entierTex } from "./SimArithBase";

/** a^N mod n par carrés successifs (BigInt), avec pré-période et période de la suite des puissances. */

export default function ExpModulaire({ data }: { data: ExpmodData }) {
  const id = useId();
  const [sa, setSa] = useState(String(data.base));
  const [sn, setSn] = useState(data.exposant);
  const [sm, setSm] = useState(String(data.modulo));

  const a = lireBase(sa);
  const N = lireExposant(sn);
  const n = lireModulo(sm);

  const calcul = useMemo(() => (a.ok && N.ok && n.ok ? calculerExpmod(a.valeur, N.valeur, n.valeur) : null), [a, N, n]);
  const cycle = useMemo(() => (a.ok && n.ok ? cycleExact(a.valeur, n.valeur) : null), [a, n]);
  const exact = useMemo(() => (a.ok && N.ok ? valeurExacte(a.valeur, N.valeur) : null), [a, N]);
  const indiceCycle = (() => {
    if (!cycle || !N.ok) return 0;
    const pre = BigInt(cycle.prePeriode);
    return Number(N.valeur < pre ? N.valeur : pre + ((N.valeur - pre) % BigInt(cycle.periode)));
  })();
  const dix = n.ok ? puissanceDeDix(n.valeur) : null;
  const sym = (x: bigint | number) => String(x).replace("-", "−");

  return (
    <CadreSimulation titre="Exponentiation modulaire : a^N modulo n">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Pour trouver le reste de <Tex expr="a^N" /> modulo <Tex expr="n" />, on ne calcule jamais <Tex expr="a^N" /> lui-même (il aurait des millions de chiffres). On lit
        l&apos;écriture binaire de <Tex expr="N" /> de gauche à droite : à chaque bit, on <strong>élève au carré</strong> le reste courant (modulo <Tex expr="n" />), puis, si le
        bit vaut 1, on le <strong>multiplie par a</strong>. Les restes restent toujours plus petits que <Tex expr="n" />.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier id={`${id}-a`} etiquette="Base a (entier relatif)" valeur={sa} onChange={setSa} invalide={!a.ok} />
        <ChampEntier id={`${id}-n`} etiquette="Exposant N (entier naturel)" valeur={sn} onChange={setSn} invalide={!N.ok} />
        <ChampEntier id={`${id}-m`} etiquette="Module n (entier ⩾ 2)" valeur={sm} onChange={setSm} invalide={!n.ok} />
      </div>

      {[a, N, n].map((l, i) => (!l.ok ? <MessageEntree key={i}>{l.message}</MessageEntree> : null))}

      {calcul && a.ok && N.ok && n.ok && (
        <>
          <div className="flex flex-col gap-1 rounded-xl bg-fh-creme px-4 py-3 text-sm text-fh-ardoise" aria-live="polite">
            <p className="break-words text-base font-bold text-fh-bleu">
              <Tex expr={`${entierTex(a.valeur)}^{${N.valeur.toString()}} \\equiv ${calcul.resultat.toString()} \\pmod{${n.valeur}}`} />
            </p>
            <p>Le reste est compris entre 0 et {n.valeur - 1}{a.valeur < 0 ? " ; la base négative est d'abord ramenée à son reste " + calcul.baseReduite.toString() + " modulo " + n.valeur : ""}.</p>
            {dix !== null && (
              <p>
                Comme <Tex expr={`n = 10^{${dix}}`} />, ce reste donne les <strong>{dix} dernier{dix > 1 ? "s" : ""} chiffre{dix > 1 ? "s" : ""}</strong> de <Tex expr="a^N" /> :{" "}
                <span className="font-mono text-base font-bold text-fh-orange">{calcul.resultat.toString().padStart(dix, "0")}</span>.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <p className="break-all text-sm text-fh-ardoise">
              Écriture binaire de N = {N.valeur.toString()} : <span className="font-mono font-bold text-fh-bleu">{calcul.bits}</span>
              {calcul.lignes.length > 0 && <> ({calcul.lignes.length} bit{calcul.lignes.length > 1 ? "s" : ""}, donc {calcul.lignes.length} élévation{calcul.lignes.length > 1 ? "s" : ""} au carré)</>}
            </p>
            {calcul.lignes.length === 0 ? (
              <p className="text-sm text-fh-ardoise">N = 0 : par convention <Tex expr="a^0 = 1" />, donc le reste est 1.</p>
            ) : (
              <div className="max-h-[28rem] overflow-auto [contain:inline-size]">
                <table className="w-full min-w-[360px] border-collapse text-center text-sm">
                  <caption className="pb-2 text-left text-xs text-fh-ardoise/70">
                    Départ : r = 1. Pour chaque bit : r ← r² mod {n.valeur}, puis r ← r × {calcul.baseReduite.toString()} mod {n.valeur} si le bit vaut 1 (a ≡ {calcul.baseReduite.toString()}).
                  </caption>
                  <thead>
                    <tr className="bg-fh-bleu text-white">
                      <th scope="col" className="border border-fh-sable px-2 py-1">Bit</th>
                      <th scope="col" className="border border-fh-sable px-2 py-1">r avant</th>
                      <th scope="col" className="border border-fh-sable px-2 py-1">Carré mod n</th>
                      <th scope="col" className="border border-fh-sable px-2 py-1">Multiplication par a</th>
                      <th scope="col" className="border border-fh-sable px-2 py-1">r après</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calcul.lignes.map((l, i) => (
                      <tr key={i} className={l.bit ? "bg-orange-50" : "bg-white"}>
                        <td className="border border-fh-sable px-2 py-1 font-mono font-bold">{l.bit}</td>
                        <td className="border border-fh-sable px-2 py-1">{l.avant.toString()}</td>
                        <td className="border border-fh-sable px-2 py-1">{l.carre.toString()}</td>
                        <td className="border border-fh-sable px-2 py-1">{l.bit ? `${l.carre} × ${calcul.baseReduite} → ${l.apres}` : "aucune"}</td>
                        <td className="border border-fh-sable px-2 py-1 font-bold text-fh-bleu">{l.apres.toString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1 text-sm text-fh-ardoise" aria-live="polite">
            {cycle ? (
              <>
                <p className="font-medium text-fh-bleu">
                  Suite des restes de <Tex expr={`${entierTex(a.valeur)}^k`} /> modulo {n.valeur} : pré-période {cycle.prePeriode}, période {cycle.periode}.
                </p>
                <p>
                  Les {Math.min(cycle.orbite.length, 40)} premiers restes (k = 0, 1, …) : {cycle.orbite.slice(0, 40).join(", ")}
                  {cycle.orbite.length > 40 ? ", …" : ""}.
                </p>
                <p>
                  Contrôle par la période : l&apos;exposant {N.valeur.toString()} se ramène à {indiceCycle}, dont le reste est {cycle.orbite[indiceCycle]}.
                </p>
              </>
            ) : (
              <p>Le module dépasse {EXPMOD_CYCLE_MAX.toLocaleString("fr-FR")} : la période n&apos;est pas recherchée ici, seule l&apos;exponentiation par carrés successifs est utilisée.</p>
            )}
            {exact !== null ? (
              <p>
                Comparaison : pour un petit exposant, la valeur exacte est <Tex expr={`${entierTex(a.valeur)}^{${N.valeur.toString()}} = ${sym(exact)}`} />, dont le reste modulo {n.valeur} est bien {calcul.resultat.toString()}.
              </p>
            ) : (
              <p>On n&apos;a jamais calculé <Tex expr="a^N" /> lui-même : seuls des restes inférieurs à {n.valeur} sont apparus dans le tableau.</p>
            )}
          </div>
        </>
      )}
    </CadreSimulation>
  );
}

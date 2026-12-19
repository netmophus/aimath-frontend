"use client";

import { useId, useMemo, useState } from "react";

import { CYCLES_MODULO_MAX, CYCLES_N_MAX, type CyclesData } from "@/lib/cycles";
import { analyserCycle, exposantReduit, lireEntierBorne, puissanceModulaire, resteEuclidien } from "@/lib/simArith";
import { CadreSimulation, ChampEntier, MessageEntree, Tex, entierTex } from "./SimArithBase";

/**
 * Restes de base^k modulo n pour k = 0, 1, … : tableau, diagramme circulaire de l'orbite (pré-période en orange,
 * cycle en bleu) et reste de base^N pour un grand exposant N (exponentiation modulaire exacte en BigInt).
 */

const LIMITE_DIAGRAMME = 24;

function Diagramme({ orbite, pre }: { orbite: number[]; pre: number }) {
  const m = orbite.length;
  const c = 130;
  const R = m === 1 ? 0 : 92;
  const pos = (i: number) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / m;
    return { x: c + R * Math.cos(t), y: c + R * Math.sin(t) };
  };
  const rayon = m > 14 ? 13 : 18;
  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-full max-w-[300px]" role="img" aria-label={`Diagramme des ${m} restes distincts de l'orbite : ${orbite.join(", ")}, puis retour au reste d'indice ${pre}.`}>
      <defs>
        <marker id="fl-cyc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#475569" />
        </marker>
      </defs>
      {orbite.map((_, i) => {
        const suivant = i === m - 1 ? pre : i + 1;
        const p = pos(i);
        const q = pos(suivant);
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 1) {
          return <path key={i} d={`M${p.x + rayon * 0.5} ${p.y - rayon} c 18 -26 40 -4 ${rayon * 0.5} ${rayon * 0.9}`} fill="none" stroke="#475569" strokeWidth="2" markerEnd="url(#fl-cyc)" />;
        }
        const ux = dx / d;
        const uy = dy / d;
        return <line key={i} x1={p.x + ux * rayon} y1={p.y + uy * rayon} x2={q.x - ux * (rayon + 4)} y2={q.y - uy * (rayon + 4)} stroke="#475569" strokeWidth="2" markerEnd="url(#fl-cyc)" />;
      })}
      {orbite.map((r, i) => {
        const p = pos(i);
        const dansCycle = i >= pre;
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={rayon} fill={dansCycle ? "#1e2b6a" : "#d14205"} />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={m > 14 ? 11 : 14} fontWeight="700" fill="#fff">
              {r}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function CyclesPuissances({ data }: { data: CyclesData }) {
  const id = useId();
  const [saisieBase, setSaisieBase] = useState(String(data.base));
  const [saisieN, setSaisieN] = useState(String(data.modulo));
  const [saisieExp, setSaisieExp] = useState("2025");
  const base = lireEntierBorne(saisieBase);
  const modulo = lireEntierBorne(saisieN);
  const moduloOk = modulo !== null && modulo >= 2 && modulo <= CYCLES_MODULO_MAX;
  const ok = base !== null && moduloOk;
  const exp = lireEntierBorne(saisieExp);
  const expOk = exp !== null && exp >= 0 && exp <= CYCLES_N_MAX;

  const analyse = useMemo(() => (ok ? analyserCycle(base, modulo) : null), [ok, base, modulo]);
  const lignes = useMemo(() => {
    if (!ok) return [];
    const nb = BigInt(modulo);
    const bb = BigInt(base);
    let valeur = BigInt(1);
    return Array.from({ length: data.max + 1 }, (_, k) => {
      if (k > 0) valeur *= bb;
      return { k, puissance: valeur, reste: Number(resteEuclidien(valeur, nb)) };
    });
  }, [ok, base, modulo, data.max]);

  const resultatN = ok && expOk ? Number(puissanceModulaire(BigInt(base), BigInt(exp), BigInt(modulo))) : null;
  const periodique = analyse !== null && analyse.prePeriode === 0;

  return (
    <CadreSimulation titre="Cycles des puissances modulo n">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Les restes de <Tex expr="a^k" /> dans la division par <Tex expr="n" /> finissent toujours par se répéter, car il n&apos;y a que{" "}
        <Tex expr="n" /> restes possibles. Dès qu&apos;un reste déjà rencontré revient, la suite des restes recommence : on repère alors la{" "}
        <strong>période</strong> et on en déduit le reste de n&apos;importe quelle puissance, même énorme.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier id={`${id}-b`} etiquette="Base a (entier relatif)" valeur={saisieBase} onChange={setSaisieBase} invalide={base === null} />
        <ChampEntier id={`${id}-n`} etiquette={`Module n (de 2 à ${CYCLES_MODULO_MAX})`} valeur={saisieN} onChange={setSaisieN} invalide={!moduloOk} />
      </div>

      {!ok || analyse === null ? (
        <MessageEntree>Entre une base entière et un module n compris entre 2 et {CYCLES_MODULO_MAX}.</MessageEntree>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-[1fr_300px] md:items-center">
            <div className="overflow-x-auto [contain:inline-size]">
              <table className="w-full min-w-[320px] border-collapse text-center text-sm">
                <caption className="pb-2 text-left text-xs text-fh-ardoise/70">
                  Restes de <Tex expr={`${entierTex(base)}^k`} /> modulo {modulo}, pour k de 0 à {data.max}
                </caption>
                <thead>
                  <tr className="bg-fh-bleu text-white">
                    <th className="border border-fh-sable px-2 py-1">k</th>
                    <th className="border border-fh-sable px-2 py-1">
                      <Tex expr={`${entierTex(base)}^k`} />
                    </th>
                    <th className="border border-fh-sable px-2 py-1">Reste modulo {modulo}</th>
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((l) => {
                    const dansCycle = l.k >= analyse.prePeriode;
                    return (
                      <tr key={l.k} className={dansCycle ? "bg-blue-50" : "bg-orange-50"}>
                        <td className="border border-fh-sable px-2 py-1 font-semibold">{l.k}</td>
                        <td className="max-w-[12rem] overflow-hidden text-ellipsis border border-fh-sable px-2 py-1" title={l.puissance.toString()}>
                          {l.puissance.toString().length > 18 ? `${l.puissance.toString().slice(0, 15).replace("-", "−")}…` : l.puissance.toString().replace("-", "−")}
                        </td>
                        <td className="border border-fh-sable px-2 py-1 font-bold text-fh-bleu">{l.reste}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {analyse.orbite.length <= LIMITE_DIAGRAMME ? (
              <Diagramme orbite={analyse.orbite} pre={analyse.prePeriode} />
            ) : (
              <p className="text-xs text-fh-ardoise/70">Le diagramme circulaire est limité à {LIMITE_DIAGRAMME} restes distincts ; la période est donnée ci-dessous.</p>
            )}
          </div>

          <div className="flex flex-col gap-2 text-sm text-fh-ardoise" aria-live="polite">
            <p>
              Restes successifs : {analyse.orbite.slice(0, 40).join(", ")}
              {analyse.orbite.length > 40 ? ", …" : ""}, puis retour à {analyse.orbite[analyse.prePeriode]} (indice {analyse.prePeriode}).
            </p>
            <p className="font-medium text-fh-bleu">
              {periodique ? "Les restes sont purement périodiques" : `Pré-période de longueur ${analyse.prePeriode}, puis cycle`} ; période : {analyse.periode}.
              {" "}
              <Tex expr={`${entierTex(base)}^{k+${analyse.periode}} \\equiv ${entierTex(base)}^{k} \\pmod{${modulo}}`} /> pour tout <Tex expr={`k \\geqslant ${analyse.prePeriode}`} />.
            </p>
            {analyse.orbite.length > LIMITE_DIAGRAMME && <p>La période ({analyse.periode}) est trop grande pour être dessinée ici.</p>}
          </div>

          <div className="flex flex-col gap-2 rounded-xl bg-fh-creme px-4 py-3">
            <ChampEntier id={`${id}-e`} etiquette={`Exposant N (de 0 à ${CYCLES_N_MAX.toLocaleString("fr-FR")})`} valeur={saisieExp} onChange={setSaisieExp} invalide={!expOk} />
            {!expOk ? (
              <MessageEntree>Entre un exposant entier N compris entre 0 et {CYCLES_N_MAX.toLocaleString("fr-FR")}.</MessageEntree>
            ) : (
              <div className="flex flex-col gap-1 text-sm text-fh-ardoise" aria-live="polite">
                <p className="text-base font-bold text-fh-bleu">
                  <Tex expr={`${entierTex(base)}^{${exp}} \\equiv ${resultatN} \\pmod{${modulo}}`} />
                </p>
                {exp !== null && (
                  <p>
                    {exp < analyse.prePeriode
                      ? `N = ${exp} est inférieur à la pré-période : on lit directement le reste dans la liste.`
                      : `On ne garde que la position dans le cycle : l'exposant N = ${exp} se ramène à l'exposant ${exposantReduit(exp, analyse)} (car ${exp} − ${analyse.prePeriode} = ${analyse.periode} × ${Math.floor((exp - analyse.prePeriode) / analyse.periode)} + ${(exp - analyse.prePeriode) % analyse.periode}), dont le reste est ${analyse.orbite[exposantReduit(exp, analyse)]}.`}
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </CadreSimulation>
  );
}

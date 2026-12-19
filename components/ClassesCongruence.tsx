"use client";

import { useId, useState } from "react";

import { classeDe, elementsDeClasse, type ClassesData } from "@/lib/classesCongruence";
import { CLASSES_MODULO_MAX } from "@/lib/classesCongruence";
import { lireEntierBorne } from "@/lib/simArith";
import { CadreSimulation, ChampEntier, MessageEntree, Tex, classeTex } from "./SimArithBase";

/**
 * Classes de congruence modulo n : chaque entier de [min, max] est coloré selon son reste canonique dans {0, …, n−1}
 * (−1 ≡ n−1), sur une droite graduée et sur un cercle de n positions.
 */

function couleur(r: number, n: number, surligne: boolean): string {
  return `hsl(${Math.round((r * 360) / n)} ${surligne ? 75 : 60}% ${surligne ? 42 : 52}%)`;
}

function moins(v: number): string {
  return String(v).replace("-", "−");
}

function DroiteClasses({ n, min, max, selection }: { n: number; min: number; max: number; selection: number | null }) {
  const pas = 30;
  const largeur = (max - min) * pas + 70;
  const y = 52;
  const x = (k: number) => 35 + (k - min) * pas;
  const entiers = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div className="overflow-x-auto [contain:inline-size] rounded-xl border border-fh-sable bg-fh-creme/40">
      <svg viewBox={`0 0 ${largeur} 100`} width={largeur} height="100" className="block max-w-none" role="img" aria-label={`Entiers de ${min} à ${max} colorés selon leur classe modulo ${n}.`}>
        <line x1="12" y1={y} x2={largeur - 12} y2={y} stroke="#363032" strokeWidth="2.5" />
        {entiers.map((k) => {
          const r = classeDe(k, n);
          const actif = selection === null || selection === r;
          return (
            <g key={k} opacity={actif ? 1 : 0.22}>
              <circle cx={x(k)} cy={y} r={selection === r ? 13 : 11} fill={couleur(r, n, selection === r)} />
              <text x={x(k)} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">
                {r}
              </text>
              <text x={x(k)} y={y + 36} textAnchor="middle" fontSize="12" fill="#363032">
                {moins(k)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CercleClasses({ n, selection, entier }: { n: number; selection: number | null; entier: number | null }) {
  const R = 86;
  const c = 120;
  const pos = (r: number) => {
    const t = -Math.PI / 2 + (2 * Math.PI * r) / n;
    return { x: c + R * Math.cos(t), y: c + R * Math.sin(t) };
  };
  return (
    <svg viewBox="0 0 240 240" className="mx-auto w-full max-w-[260px]" role="img" aria-label={`Cercle de ${n} positions : les classes modulo ${n}.`}>
      <circle cx={c} cy={c} r={R} fill="none" stroke="#CBD5E1" strokeWidth="3" />
      {Array.from({ length: n }, (_, r) => {
        const p = pos(r);
        const actif = selection === null || selection === r;
        return (
          <g key={r} opacity={actif ? 1 : 0.25}>
            <circle cx={p.x} cy={p.y} r={n > 20 ? 9 : 15} fill={couleur(r, n, selection === r)} stroke={entier !== null && classeDe(entier, n) === r ? "#363032" : "none"} strokeWidth="3" />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={n > 20 ? 9 : 13} fontWeight="700" fill="#fff">
              {r}
            </text>
          </g>
        );
      })}
      <text x={c} y={c - 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1e2b6a">
        modulo {n}
      </text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="12" fill="#363032">
        {entier !== null ? `${moins(entier)} ≡ ${classeDe(entier, n)}` : `${n} classes`}
      </text>
    </svg>
  );
}

export default function ClassesCongruence({ data }: { data: ClassesData }) {
  const id = useId();
  const [saisieN, setSaisieN] = useState(String(data.modulo));
  const [saisieA, setSaisieA] = useState("");
  const [classe, setClasse] = useState<number | null>(null);
  const nLu = lireEntierBorne(saisieN);
  const nValide = nLu !== null && nLu >= 2 && nLu <= CLASSES_MODULO_MAX;
  const n = nValide ? nLu : null;
  const aLu = lireEntierBorne(saisieA);
  const selection = n !== null && classe !== null && classe < n ? classe : n !== null && aLu !== null ? classeDe(aLu, n) : null;
  const afficherDroite = data.vue !== "cercle";
  const afficherCercle = data.vue !== "droite";

  return (
    <CadreSimulation titre="Classes de congruence modulo n">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Deux entiers sont dans la même <strong>classe modulo <Tex expr="n" /></strong> lorsqu&apos;ils ont le même reste dans la division
        par <Tex expr="n" />. Il y a exactement <Tex expr="n" /> classes, notées <Tex expr="\overline{0}, \overline{1}, \ldots, \overline{n-1}" />, et
        chaque entier, positif ou négatif, appartient à une seule d&apos;entre elles.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier id={`${id}-n`} etiquette={`Module n (de 2 à ${CLASSES_MODULO_MAX})`} valeur={saisieN} onChange={(v) => { setSaisieN(v); setClasse(null); }} invalide={!nValide} />
        <ChampEntier id={`${id}-a`} etiquette="Entier a (facultatif) : trouver sa classe" valeur={saisieA} onChange={(v) => { setSaisieA(v); setClasse(null); }} invalide={saisieA.trim() !== "" && aLu === null} />
      </div>

      {n === null ? (
        <MessageEntree>Entre un module n entier compris entre 2 et {CLASSES_MODULO_MAX}.</MessageEntree>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir une classe à surligner">
            {Array.from({ length: n }, (_, r) => (
              <button
                key={r}
                type="button"
                onClick={() => setClasse(classe === r ? null : r)}
                aria-pressed={selection === r}
                className="min-h-11 min-w-11 rounded-lg border-2 px-3 text-base font-bold text-white"
                style={{ backgroundColor: couleur(r, n, true), borderColor: selection === r ? "#363032" : "transparent" }}
              >
                <span className="[text-decoration:overline]">{r}</span>
              </button>
            ))}
          </div>

          <div className={afficherDroite && afficherCercle ? "grid gap-4 md:grid-cols-[1fr_260px] md:items-center" : ""}>
            {afficherDroite && <DroiteClasses n={n} min={data.min} max={data.max} selection={selection} />}
            {afficherCercle && <CercleClasses n={n} selection={selection} entier={aLu} />}
          </div>

          <div className="flex flex-col gap-2 text-sm text-fh-ardoise" aria-live="polite">
            {aLu !== null && (
              <p>
                <Tex expr={`${aLu < 0 ? `(${aLu})` : aLu} \\equiv ${classeDe(aLu, n)} \\pmod{${n}}`} /> : l&apos;entier {aLu} appartient à la classe{" "}
                <Tex expr={classeTex(classeDe(aLu, n))} />.
                {aLu < 0 && " Le reste reste positif : on ajoute un multiple de n pour revenir entre 0 et n − 1."}
              </p>
            )}
            {selection !== null && (
              <p className="overflow-x-auto [contain:inline-size]">
                <Tex
                  expr={`${classeTex(selection)} = \\{\\ldots, ${selection - 2 * n}, ${selection - n}, ${selection}, ${selection + n}, ${selection + 2 * n}, \\ldots\\}`}
                />
                {" — "}dans l&apos;intervalle affiché : {elementsDeClasse(selection, n, data.min, data.max).map(moins).join(", ") || "aucun"}.
              </p>
            )}
            {selection === null && <p>Choisis une classe (boutons ci-dessus) ou saisis un entier a pour voir sa classe.</p>}
          </div>
        </>
      )}
    </CadreSimulation>
  );
}

"use client";

import { useState } from "react";

import { creerAlea } from "@/lib/laboArith/alea";
import { pgcdNb, versLectureEntier, lireBorne } from "@/lib/laboArith/bezout";
import { EXEMPLES_CHINOIS, M_MAX, ppcmNb, presetChinois, resoudrePaire, resoudreSysteme, solutionsJusquA, type Congruence } from "@/lib/laboArith/chinois";
import { ChampEntier, Defis, ExemplesPredefinis, ExperiencesGuidees, PanneauExperience, Palette, Resultats, Tex, Zone, type DefiGenere, type GuideDef } from "./commun";

const COULEURS = [Palette.bleu, Palette.orange, Palette.vert] as const;

function defiChinois(graine: number): DefiGenere {
  const al = creerAlea(graine);
  const paires: Array<[number, number]> = [[3, 5], [4, 7], [5, 7], [3, 8], [5, 9], [7, 8]];
  const [m1, m2] = al.parmi(paires);
  const r1 = al.entier(0, m1 - 1);
  const r2 = al.entier(0, m2 - 1);
  const sol = resoudrePaire({ m: m1, r: r1 }, { m: m2, r: r2 });
  return {
    enonce: `Quel est le plus petit entier naturel x tel que $x \\equiv ${r1} \\pmod{${m1}}$ et $x \\equiv ${r2} \\pmod{${m2}}$ ?`,
    type: "nombre",
    indice: `Écris les premiers entiers qui donnent le reste ${r2} dans la division par ${m2}, puis teste chacun modulo ${m1}.`,
    verifier: (rep) => {
      const t = rep.trim();
      if (!/^\d{1,5}$/.test(t)) return { ok: false, saisieInvalide: true, explication: "Entre un entier naturel." };
      return Number(t) === sol.x0
        ? { ok: true, explication: `Oui : ${sol.x0}, puis toutes les solutions sont ${sol.x0} + ${sol.ppcm}k.` }
        : { ok: false, explication: `La plus petite solution est ${sol.x0} (les autres : ${sol.x0} + ${sol.ppcm}k).` };
    },
  };
}

/** Droite graduée de 0 à borne−1 : une ligne par congruence, les solutions communes sont encerclées. */
function Droites({ cs, borne, communes }: { cs: Congruence[]; borne: number; communes: number[] }) {
  const u = Math.min(22, 600 / borne);
  const L = borne * u + 20;
  const H = 36 + cs.length * 34;
  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="block h-auto w-full" role="img" aria-label={`Entiers de 0 à ${borne - 1} vérifiant chaque congruence ; ${communes.length} solution(s) commune(s)`}>
      {cs.map((c, k) => (
        <g key={k}>
          <text x={4} y={26 + k * 34} fontSize={11} fontWeight={700} fill={COULEURS[k]}>mod {c.m}</text>
          {Array.from({ length: borne }, (_, x) => {
            const ok = ((x % c.m) + c.m) % c.m === ((c.r % c.m) + c.m) % c.m;
            return <circle key={x} cx={10 + x * u + u / 2} cy={34 + k * 34} r={ok ? 5.5 : 1.8} fill={ok ? COULEURS[k] : "#cbd5e1"} />;
          })}
        </g>
      ))}
      {communes.map((x) => (
        <g key={x}>
          <line x1={10 + x * u + u / 2} x2={10 + x * u + u / 2} y1={22} y2={H - 8} stroke={Palette.rose} strokeWidth={1.5} strokeDasharray="3 2" />
          <text x={10 + x * u + u / 2} y={14} textAnchor="middle" fontSize={11} fontWeight={800} fill={Palette.rose}>{x}</text>
        </g>
      ))}
    </svg>
  );
}

export default function ExpChinois({ exemple }: { exemple?: string }) {
  const init = presetChinois(exemple);
  const [cs, setCs] = useState<Array<{ m: string; r: string }>>(init.congruences.map((c) => ({ m: String(c.m), r: String(c.r) })));
  const [actif, setActif] = useState<string | null>(exemple && EXEMPLES_CHINOIS.some((e) => e.id === exemple) ? exemple : null);

  const lectures = cs.map((c) => ({ m: lireBorne(c.m, M_MAX), r: lireBorne(c.r, 9999) }));
  const valide = lectures.every((l) => l.m.ok && l.m.valeur >= 2 && l.r.ok);
  const congs: Congruence[] = valide ? lectures.map((l) => ({ m: (l.m as { valeur: number }).valeur, r: (l.r as { valeur: number }).valeur })) : [];
  const res = valide ? resoudreSysteme(congs) : null;
  const ppcmTotal = valide ? congs.reduce((p, c) => ppcmNb(p, c.m), 1) : 0;
  const borne = valide ? Math.min(Math.max(ppcmTotal * 2, 30), 120) : 30;
  const communes = valide ? solutionsJusquA(congs, borne) : [];

  const appliquer = (id: string) => {
    setCs(presetChinois(id).congruences.map((c) => ({ m: String(c.m), r: String(c.r) })));
    setActif(id);
  };
  const maj = (i: number, champ: "m" | "r", v: string) => {
    setCs((l) => l.map((c, k) => (k === i ? { ...c, [champ]: v } : c)));
    setActif(null);
  };
  const ajouter = () => {
    if (cs.length < 3) setCs([...cs, { m: "7", r: "1" }]);
    setActif(null);
  };
  const retirer = () => {
    if (cs.length > 2) setCs(cs.slice(0, -1));
    setActif(null);
  };

  const guides: GuideDef[] = [
    {
      id: "classique",
      titre: "Deux modules premiers entre eux",
      consigne: <>Choisis l&apos;exemple « mod 3 et mod 5 ».</>,
      essayer: () => appliquer("classique"),
      question: <>Quelle est la plus petite solution, et de quelle forme sont les autres ?</>,
      reponse: <>8 : puis 8 + 15k. Comme PGCD(3 ; 5) = 1, la solution est unique modulo 3 × 5 = 15.</>,
    },
    {
      id: "compatible",
      titre: "Modules 12 et 18",
      consigne: <>Choisis « mod 12 et 18 : compatible ».</>,
      essayer: () => appliquer("compatible"),
      question: <>Modulo quel nombre la solution est-elle unique ? Est-ce 12 × 18 ?</>,
      reponse: <>Modulo PPCM(12 ; 18) = 36, pas modulo 216. PGCD(12 ; 18) = 6 divise 5 − 11 = −6 : le système est compatible.</>,
    },
    {
      id: "impossible",
      titre: "Un système sans solution",
      consigne: <>Choisis « mod 12 et 18 : impossible ».</>,
      essayer: () => appliquer("incompatible"),
      question: <>Pourquoi aucun entier ne convient-il ?</>,
      reponse: <>PGCD(12 ; 18) = 6 ne divise pas 5 − 10 = −5. Un entier x qui laisse 5 modulo 12 et 10 modulo 18 aurait x − 5 et x − 10 multiples de 6 : leur différence 5 le serait aussi, ce qui est faux.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Restes chinois"
      observe="Chaque congruence x ≡ r (mod m) retient un entier sur m. Quand les modules sont premiers entre eux, une seule classe modulo leur produit convient ; sinon la condition PGCD | r₁ − r₂ décide, et la solution est modulo le PPCM."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CHINOIS} actif={actif} onChoisir={appliquer} />}
      resultats={
        <Resultats>
          {!valide || !res ? (
            <p role="alert" className="m-0 text-red-700">Chaque module doit être un entier de 2 à {M_MAX}, chaque reste un entier.</p>
          ) : res.compatible && res.x0 !== null ? (
            <>
              <p className="m-0">
                Solutions : <Tex expr={`x\\equiv ${res.x0}\\pmod{${res.module}}`} />, c&apos;est-à-dire <Tex expr={`x=${res.x0}+${res.module}k`} />, <Tex expr={"k\\in\\mathbb{Z}"} />.
              </p>
              <p className="m-0">
                {congs.length === 2 && pgcdNb(congs[0].m, congs[1].m) === 1
                  ? `Les modules sont premiers entre eux : le module ${res.module} est leur produit.`
                  : `Le module ${res.module} est le PPCM des modules.`}
              </p>
            </>
          ) : (
            <p role="status" className="m-0 font-semibold text-red-700">
              Aucune solution : deux congruences se contredisent (PGCD des modules ne divise pas la différence des restes).
            </p>
          )}
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiChinois} />}
    >
      <Zone titre="Paramètres">
        <div className="flex min-w-0 flex-col gap-3">
          {cs.map((c, i) => (
            <div key={i} className="flex min-w-0 flex-wrap items-end gap-2">
              <span className="pb-2 text-sm font-extrabold" style={{ color: COULEURS[i] }}>x ≡</span>
              <ChampEntier etiquette={`Reste r${i + 1}`} valeur={c.r} onChange={(v) => maj(i, "r", v)} lecture={versLectureEntier(lectures[i].r)} />
              <span className="pb-2 text-sm font-semibold">modulo</span>
              <ChampEntier etiquette={`Module m${i + 1}`} valeur={c.m} onChange={(v) => maj(i, "m", v)} lecture={versLectureEntier(lectures[i].m.ok && lectures[i].m.valeur < 2 ? { ok: false, erreur: "Le module doit être au moins 2." } : lectures[i].m)} />
            </div>
          ))}
          <div className="flex gap-2">
            <button type="button" onClick={ajouter} disabled={cs.length >= 3} className="min-h-11 rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-fh-bleu-vif disabled:opacity-50">Ajouter une congruence</button>
            <button type="button" onClick={retirer} disabled={cs.length <= 2} className="min-h-11 rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-fh-bleu-vif disabled:opacity-50">Retirer</button>
          </div>
        </div>
      </Zone>
      {valide && <Droites cs={congs} borne={borne} communes={communes} />}
    </PanneauExperience>
  );
}

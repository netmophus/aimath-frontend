"use client";

import { useState, type ReactNode } from "react";

import {
  A_MAX_DIV,
  A_MIN_DIV,
  B_MAX_DIV,
  B_MIN_DIV,
  EXEMPLES_DIVISION,
  expliquerNegatif,
  fausseDivision,
  fenetreDivision,
  genererDefiDivision,
  par,
  planDivision,
  presetDivision,
  sautsDivision,
  txt,
  verifierDefiDivision,
  type PlanDivision,
  type PresetDivision,
} from "@/lib/laboArith/division";
import { pasEtiquettes } from "@/lib/laboArith/droite";
import {
  BarreOutils,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  ZoneEtapes,
  useLecture,
  useValeurAnimee,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { ParametreEntier } from "./briquesCongruences";

const LARGEUR = 460;
const MARGE = 26;
const AXE = 128;
const HAUT = 214;

function defiDivision(graine: number): DefiGenere {
  const d = genererDefiDivision(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiDivision(d, rep) };
}

function Figure({ plan, courante, position }: { plan: PlanDivision; courante: number; position: number }) {
  const { a, b, q, r } = plan;
  const { lo, hi } = fenetreDivision(a, b);
  const u = (LARGEUR - 2 * MARGE) / (hi - lo);
  const X = (v: number) => MARGE + (v - lo) * u;
  const e = plan.etapes[courante];
  const ordre = ["depart", "saut", "encadre", "reste", "bilan"] as const;
  const niveau = ordre.indexOf(e.phase);
  const qb = q * b;
  const sauts = sautsDivision(plan, courante);

  // multiples de b dans la fenêtre
  const multiples: number[] = [];
  for (let k = Math.ceil(lo / b); k * b <= hi; k++) multiples.push(k * b);
  const pasMult = pasEtiquettes(u * b, 30);
  const pasEntier = u >= 7 ? 1 : 0;
  const xj = X(position);

  return (
    <div className="max-w-full overflow-hidden rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg viewBox={`0 0 ${LARGEUR} ${HAUT}`} className="block h-auto w-full" role="group" aria-label={`Droite graduée : les multiples de ${b} sont des jalons verts ; a = ${txt(a)} est entre ${txt(qb)} et ${txt(qb + b)}.`}>
        {niveau >= 2 && <rect x={X(qb)} y={50} width={b * u} height={AXE + 42 - 50} rx={5} fill="#fef3c7" opacity={0.75} />}
        <line x1={MARGE - 10} y1={AXE} x2={LARGEUR - MARGE + 10} y2={AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        {pasEntier === 1 &&
          Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((v) => <line key={v} x1={X(v)} y1={AXE - 3} x2={X(v)} y2={AXE + 3} stroke="#94a3b8" strokeWidth={1} />)}
        {multiples.map((m) => {
          const k = m / b;
          const zero = m === 0;
          const etiquette = k % pasMult === 0 || zero;
          return (
            <g key={m}>
              <line x1={X(m)} y1={AXE - 15} x2={X(m)} y2={AXE + 15} stroke={zero ? "#1e2b6a" : Palette.vert} strokeWidth={zero ? 3 : 2.5} />
              {etiquette && (
                <text x={X(m)} y={AXE + 32} textAnchor="middle" fontSize={14} fontWeight={700} fill={zero ? "#1e2b6a" : Palette.vert}>
                  {txt(m)}
                </text>
              )}
            </g>
          );
        })}

        {sauts.map((s, i) => {
          const x1 = X(s.de);
          const x2 = X(s.vers);
          const xc = (x1 + x2) / 2;
          const y0 = AXE - 16;
          const h = 15;
          const sens = Math.atan2(y0 - (y0 - 2 * h), x2 - xc) * (180 / Math.PI);
          return (
            <g key={i} opacity={i === sauts.length - 1 ? 1 : 0.6}>
              <path d={`M ${x1} ${y0} Q ${xc} ${y0 - 2 * h} ${x2} ${y0}`} fill="none" stroke={Palette.ambre} strokeWidth={2.4} strokeLinecap="round" />
              <polygon points="0,0 -8,-4 -8,4" fill={Palette.ambre} transform={`translate(${x2} ${y0}) rotate(${sens})`} />
            </g>
          );
        })}

        {niveau >= 2 && (
          <g>
            <text x={X(qb)} y={AXE + 58} textAnchor="middle" fontSize={13} fontWeight={800} fill={Palette.vert}>
              {`qb = ${txt(qb)}`}
            </text>
            <text x={X(qb + b)} y={AXE + 74} textAnchor="middle" fontSize={13} fontWeight={800} fill={Palette.vert}>
              {`(q+1)b = ${txt(qb + b)}`}
            </text>
            <line x1={X(qb)} y1={AXE + 36} x2={X(qb)} y2={AXE + 44} stroke={Palette.vert} strokeWidth={1.5} />
          </g>
        )}

        {niveau >= 3 && r > 0 && (
          <g>
            <path d={`M ${X(qb)} ${AXE - 16} Q ${(X(qb) + X(a)) / 2} ${AXE - 16 - 2 * 28} ${X(a)} ${AXE - 16}`} fill="none" stroke={Palette.orange} strokeWidth={3.2} strokeLinecap="round" />
            <polygon points="0,0 -9,-4.5 -9,4.5" fill={Palette.orange} transform={`translate(${X(a)} ${AXE - 16}) rotate(${Math.atan2(28 * 2, X(a) - (X(qb) + X(a)) / 2) * (180 / Math.PI)})`} />
            <text x={(X(qb) + X(a)) / 2} y={AXE - 16 - 28 - 5} textAnchor="middle" fontSize={15} fontWeight={800} fill={Palette.orange} stroke="#fff" strokeWidth={3} paintOrder="stroke">
              {`r = ${r}`}
            </text>
          </g>
        )}
        {niveau >= 3 && r === 0 && (
          <text x={X(a)} y={AXE - 36} textAnchor="middle" fontSize={14} fontWeight={800} fill={Palette.orange} stroke="#fff" strokeWidth={3} paintOrder="stroke">
            r = 0 : a tombe pile
          </text>
        )}

        {/* a : point fixe bleu (rond) */}
        <line x1={X(a)} y1={AXE - 14} x2={X(a)} y2={36} stroke={Palette.bleu} strokeWidth={1.5} strokeDasharray="3 3" />
        <text x={X(a)} y={28} textAnchor="middle" fontSize={15} fontWeight={800} fill={Palette.bleu} stroke="#fff" strokeWidth={3} paintOrder="stroke">
          {`a = ${txt(a)}`}
        </text>
        <circle cx={X(a)} cy={AXE} r={7} fill={Palette.bleu} stroke="#fff" strokeWidth={2} />

        {/* jeton qui saute (losange cyan) */}
        <rect x={xj - 8} y={AXE - 8} width={16} height={16} rx={2} fill="#fff" stroke={Palette.cyan} strokeWidth={3.5} transform={`rotate(45 ${xj} ${AXE})`} />
      </svg>
    </div>
  );
}

function Pastille({ couleur, children }: { couleur: string; children: ReactNode }) {
  return (
    <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-3 py-1 font-bold" style={{ borderColor: couleur, color: couleur }}>
      {children}
    </span>
  );
}

export default function ExpDivision({ exemple }: { exemple?: string }) {
  const initial = presetDivision(exemple);
  const [a, setA] = useState(initial.a);
  const [b, setB] = useState(initial.b);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DIVISION.some((e) => e.id === exemple) ? exemple : null);

  const plan = planDivision(a, b);
  const etapes = plan.etapes;
  const n = etapes.length;
  const courante = Math.min(Math.max(etape ?? n - 1, 0), n - 1);
  const position = useValeurAnimee(etapes[courante].position, 650);
  const lecture = useLecture(n, courante, (k) => setEtape(k), vitesse);
  const { q, r } = plan;
  const f = fausseDivision(a, b);

  const appliquer = (p: Pick<PresetDivision, "a" | "b">, id: string | null) => {
    lecture.arreter();
    setA(p.a);
    setB(p.b);
    setEtape(null);
    setExempleActif(id);
  };
  const changer = (fn: () => void) => {
    lecture.arreter();
    fn();
    setEtape(null);
    setExempleActif(null);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetDivision(exempleActif) : initial, exempleActif);

  const guides: GuideDef[] = [
    {
      id: "encadrement",
      titre: "Encadrer a entre deux multiples de b",
      consigne: <>Règle a = 47 et b = 6, puis avance étape par étape jusqu&apos;à l&apos;encadrement.</>,
      essayer: () => appliquer({ a: 47, b: 6 }, null),
      question: <>Combien de sauts de 6 faut-il pour approcher 47 sans le dépasser ? Quels sont les deux multiples qui encadrent 47 ?</>,
      reponse: <>7 sauts : 42 = 6 × 7 ⩽ 47 &lt; 48 = 6 × 8. Le quotient est le nombre de sauts (q = 7) et le reste est la distance restante, r = 47 − 42 = 5.</>,
    },
    {
      id: "negatif",
      titre: "Pourquoi le reste reste positif",
      consigne: <>Règle a = −17 et b = 5 et observe dans quel sens partent les sauts.</>,
      essayer: () => appliquer({ a: -17, b: 5 }, null),
      question: <>Les sauts partent vers la gauche : on s&apos;arrête en −20 et non en −15. Pourquoi ? Quel est le reste ?</>,
      reponse: <>On doit s&apos;arrêter à gauche de a (ou sur a) pour que r = a − qb soit positif : −20 ⩽ −17 &lt; −15, donc q = −4 et r = −17 − (−20) = 3. Avec −15 on trouverait r = −2, interdit.</>,
    },
    {
      id: "nul",
      titre: "Un reste nul",
      consigne: <>Règle a = 42 et b = 7, puis change a de 1 en 1 avec les boutons + et −.</>,
      essayer: () => appliquer({ a: 42, b: 7 }, null),
      question: <>Que signifie r = 0 sur la droite ? Que se passe-t-il pour a = 43 ?</>,
      reponse: <>r = 0 veut dire que a tombe exactement sur un jalon : b divise a. Pour a = 43, le reste redevient 1 : le point a est à 1 unité après le jalon 42.</>,
    },
    {
      id: "petit",
      titre: "Quand a est plus petit que b",
      consigne: <>Règle a = 3 et b = 8, puis essaie a = −3.</>,
      essayer: () => appliquer({ a: 3, b: 8 }, null),
      question: <>Combien de sauts pour a = 3 ? Et pour a = −3 ? Quel est alors le quotient ?</>,
      reponse: <>Pour a = 3 : aucun saut, q = 0 et r = 3. Pour a = −3 : un seul saut vers la gauche (jusqu&apos;à −8), q = −1 et r = −3 − (−8) = 5.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Division euclidienne"
      observe="Les multiples de b sont des jalons verts sur la droite. Un jeton saute de b en b depuis 0 pour encadrer a ; la distance restante est le reste r. Tu vois a = bq + r s'écrire, et pourquoi le reste reste positif même quand a est négatif."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DIVISION} actif={exempleActif} onChoisir={(id) => appliquer(presetDivision(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: n, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <Tex expr={`${a}=${b}\\times ${par(q)}+${r}\\qquad 0\\leqslant ${r}<${b}`} bloc className="text-lg" />
            <div className="flex flex-wrap gap-2">
              <Pastille couleur={Palette.bleu}>a = {txt(a)}</Pastille>
              <Pastille couleur={Palette.violet}>b = {b}</Pastille>
              <Pastille couleur={Palette.vert}>quotient q = {txt(q)}</Pastille>
              <Pastille couleur={Palette.orange}>reste r = {r}</Pastille>
            </div>
            <p className="m-0 leading-relaxed">
              <strong>Vérification :</strong> <Tex expr={`${b}\\times ${par(q)}+${r}=${txt(b * q)}+${r}=${txt(b * q + r)}`} /> et <Tex expr={`0\\leqslant ${r}<${b}`} /> : {b * q + r === a && r >= 0 && r < b ? "✓ c'est bien la division euclidienne." : "✗ erreur."}
            </p>
          </Resultats>
          <ZoneEtapes etapes={etapes.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />
          <div className="grid min-w-0 gap-3 min-[1400px]:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-sm leading-relaxed text-fh-ardoise">
              <h5 className="m-0 mb-1 text-sm font-extrabold text-fh-bleu">Pourquoi le reste est positif</h5>
              <p className="m-0">{expliquerNegatif(a, b)}</p>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-fh-ardoise">
              <h5 className="m-0 mb-1 text-sm font-extrabold text-fh-bleu">Division « à reste négatif » ou euclidienne ?</h5>
              {f.interdite ? (
                <div className="flex flex-col gap-1.5">
                  <div className="rounded-lg border border-rose-300 bg-rose-50 px-2 py-1.5">
                    <span className="font-bold text-rose-800">✗ Calculatrice : reste négatif, interdit</span>
                    <Tex expr={`${a}=${b}\\times ${par(f.q)}+${par(f.r)}`} bloc />
                    <span className="text-xs">Ici r = {txt(f.r)} &lt; 0 : l&apos;égalité est vraie mais ce n&apos;est pas la division euclidienne.</span>
                  </div>
                  <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1.5">
                    <span className="font-bold text-emerald-800">✓ Euclidienne : reste dans [0, b−1]</span>
                    <Tex expr={`${a}=${b}\\times ${par(f.q2)}+${f.r2}`} bloc />
                    <span className="text-xs">On a baissé le quotient de 1 et ajouté b = {b} au reste : {txt(f.r)} + {b} = {f.r2}.</span>
                  </div>
                </div>
              ) : (
                <p className="m-0">
                  {a >= 0 ? "Pour un nombre a positif" : "Ici, le reste est nul"} : la division « de calculatrice » et la division euclidienne coïncident (q = {txt(q)}, r = {r}). Essaie un a négatif non multiple de b, par exemple −17 et 5.
                </p>
              )}
            </div>
          </div>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDivision} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ParametreEntier etiquette="Nombre a" valeur={a} min={A_MIN_DIV} max={A_MAX_DIV} couleur={Palette.bleu} onChange={(v) => changer(() => setA(v))} />
        <ParametreEntier etiquette="Diviseur b" valeur={b} min={B_MIN_DIV} max={B_MAX_DIV} couleur={Palette.violet} onChange={(v) => changer(() => setB(v))} />
      </div>
      <Figure plan={plan} courante={courante} position={position} />
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "a (rond bleu)", forme: "rond" },
          { couleur: Palette.vert, libelle: "multiples de b (jalons)", forme: "carre" },
          { couleur: Palette.cyan, libelle: "jeton qui saute (losange)", forme: "losange" },
          { couleur: Palette.orange, libelle: "reste r (flèche)" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">
        Le quotient est le nombre de sauts (négatif si on part vers la gauche) ; le reste est la distance de qb à a.
      </p>
    </PanneauExperience>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

import {
  A_MAX,
  A_MIN,
  EXEMPLES_MULTIPLES,
  N_MAX,
  N_MIN,
  construireEtapes,
  evenements,
  genererDefiMultiples,
  lectureCommuns,
  multiplesJusque,
  pasGraduations,
  presetMultiples,
  verifierDefiMultiples,
  type PresetMultiples,
} from "@/lib/laboArith/multiples";
import {
  BarreOutils,
  Curseur,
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
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

const HAUT = 210;
const Y_A = 62;
const Y_AXE = 110;
const Y_B = 158;
const MARGE = 22;

function defiMultiples(graine: number): DefiGenere {
  const d = genererDefiMultiples(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiMultiples(d, rep) };
}

function Figure({ a, b, N, nb, plusPetit }: { a: number; b: number; N: number; nb: number; plusPetit: number }) {
  const reduit = useMouvementReduit();
  const u = Math.max(7, 400 / N);
  const largeur = Math.max(440, Math.round(N * u + 2 * MARGE));
  const X = (v: number) => MARGE + v * u;
  const pas = pasGraduations(u, 24);
  const ev = evenements(a, b, N);
  const montres = ev.slice(0, nb);
  const courant = nb > 0 ? montres[nb - 1] : null;
  const conteneur = useRef<HTMLDivElement>(null);
  const xc = courant ? X(courant.valeur) : 0;

  useEffect(() => {
    const c = conteneur.current;
    if (!c || c.scrollWidth <= c.clientWidth + 1) return;
    c.scrollLeft = (xc / largeur) * c.scrollWidth - c.clientWidth / 2;
  }, [xc, largeur]);

  const etiqA = a * u >= 24;
  const etiqB = b * u >= 24;
  const graduations: number[] = [];
  for (let v = 0; v <= N; v += pas) graduations.push(v);

  return (
    <div ref={conteneur} className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg
        viewBox={`0 0 ${largeur} ${HAUT}`}
        style={{ width: `${largeur}px`, minWidth: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label={`Droite graduée de 0 à ${N}. Les multiples de ${a} sont en bleu au-dessus, ceux de ${b} en violet en dessous, les multiples communs en orange sur la droite.`}
      >
        <text x={MARGE} y={22} fontSize={13} fontWeight={800} fill={Palette.bleu}>
          ● multiples de {a}
        </text>
        <text x={MARGE} y={HAUT - 8} fontSize={13} fontWeight={800} fill={Palette.violet}>
          ■ multiples de {b}
        </text>
        <line x1={MARGE - 8} y1={Y_AXE} x2={X(N) + 10} y2={Y_AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        {graduations.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={Y_AXE - 6} x2={X(v)} y2={Y_AXE + 6} stroke="#475569" strokeWidth={v === 0 ? 3 : 1.5} />
            <text x={X(v)} y={Y_AXE + 22} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">
              {v}
            </text>
          </g>
        ))}
        {montres.map((e, i) => {
          const x = X(e.valeur);
          const actuel = i === nb - 1;
          const commun = e.deA && e.deB;
          const anim = (cible: number) => (reduit ? null : <animate attributeName="r" from="0" to={cible} dur="0.35s" fill="freeze" />);
          return (
            <g key={e.valeur}>
              {commun && <line x1={x} y1={Y_A} x2={x} y2={Y_B} stroke={Palette.orange} strokeWidth={3} strokeLinecap="round" opacity={0.85} />}
              {e.deA && (
                <g>
                  {!commun && <line x1={x} y1={Y_A} x2={x} y2={Y_AXE - 7} stroke={Palette.bleu} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.6} />}
                  <circle cx={x} cy={Y_A} r={actuel ? 9 : 7} fill={Palette.bleu} stroke="#fff" strokeWidth={1.5}>
                    {anim(actuel ? 9 : 7)}
                  </circle>
                  {(etiqA || commun) && (
                    <text x={x} y={Y_A - 13} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.bleu} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                      {e.valeur}
                    </text>
                  )}
                </g>
              )}
              {e.deB && (
                <g>
                  {!commun && <line x1={x} y1={Y_B} x2={x} y2={Y_AXE + 7} stroke={Palette.violet} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.6} />}
                  <rect x={x - (actuel ? 8 : 6)} y={Y_B - (actuel ? 8 : 6)} width={actuel ? 16 : 12} height={actuel ? 16 : 12} rx={2} fill={Palette.violet} stroke="#fff" strokeWidth={1.5} />
                  {(etiqB || commun) && (
                    <text x={x} y={Y_B + 24} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.violet} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                      {e.valeur}
                    </text>
                  )}
                </g>
              )}
              {commun && (
                <g>
                  <rect x={x - 8} y={Y_AXE - 8} width={16} height={16} rx={2} fill={Palette.orange} stroke="#fff" strokeWidth={1.5} transform={`rotate(45 ${x} ${Y_AXE})`} />
                  {e.valeur === plusPetit && (
                    <g>
                      <circle cx={x} cy={Y_AXE} r={17} fill="none" stroke={Palette.orange} strokeWidth={3} strokeDasharray="4 3" />
                      <text x={x} y={Y_AXE - 22} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.orange} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                        plus petit
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ExpMultiples({ exemple }: { exemple?: string }) {
  const initial = presetMultiples(exemple);
  const [a, setA] = useState(initial.a);
  const [b, setB] = useState(initial.b);
  const [N, setN] = useState(initial.N);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_MULTIPLES.some((e) => e.id === exemple) ? exemple : null);

  const etapes = construireEtapes(a, b, N);
  const n = etapes.length;
  const courante = Math.min(Math.max(etape ?? n - 1, 0), n - 1);
  const lec = lectureCommuns(a, b, N);
  const lecture = useLecture(n, courante, (k) => setEtape(k), vitesse);

  const appliquer = (p: Pick<PresetMultiples, "a" | "b" | "N">, id: string | null) => {
    lecture.arreter();
    setA(p.a);
    setB(p.b);
    setN(p.N);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetMultiples(exempleActif) : initial, exempleActif);
  const regler = (f: () => void) => {
    lecture.arreter();
    f();
    setEtape(null);
    setExempleActif(null);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(n - 1, k)));
  };

  const debut = Math.max(0, Math.min(courante - 2, n - 5));
  const fenetre = etapes.slice(debut, debut + 5);
  const liste = (v: number[]) => (v.length > 24 ? `${v.slice(0, 24).join(", ")}, …` : v.join(", "));

  const guides: GuideDef[] = [
    {
      id: "communs",
      titre: "Que sont les multiples communs ?",
      consigne: <>Règle a = 4, b = 6 et N = 48, puis lance la lecture ou avance étape par étape.</>,
      essayer: () => appliquer({ a: 4, b: 6, N: 48 }, null),
      question: <>Quels nombres sont à la fois bleus et violets ? Que remarques-tu quand tu les compares entre eux ?</>,
      reponse: <>Ce sont 12, 24, 36 et 48 (losanges orange). Ils vont de 12 en 12 : ce sont exactement les multiples de 12, le plus petit multiple commun.</>,
    },
    {
      id: "premier",
      titre: "Le premier multiple commun peut être loin",
      consigne: <>Règle a = 7, b = 8 et N = 120. Regarde où apparaît le premier losange orange, puis diminue N à 40.</>,
      essayer: () => appliquer({ a: 7, b: 8, N: 120 }, null),
      question: <>Pourquoi n&apos;y a-t-il aucun multiple commun avec N = 40 ? Quel est le premier ?</>,
      reponse: <>Le premier multiple commun est 56 = 7 × 8. Il dépasse 40, donc on n&apos;en voit aucun : il faut agrandir la borne N.</>,
    },
    {
      id: "inclus",
      titre: "Quand un nombre est multiple de l'autre",
      consigne: <>Règle a = 5, b = 10 et N = 50, et compare les nombres bleus et les nombres violets.</>,
      essayer: () => appliquer({ a: 5, b: 10, N: 50 }, null),
      question: <>Quels sont les multiples communs ? Que dire de chaque multiple de 10 ?</>,
      reponse: <>Les multiples communs sont 10, 20, 30, 40, 50 : tous les multiples de 10 sont aussi des multiples de 5, car 10 = 5 × 2.</>,
    },
    {
      id: "borne",
      titre: "Effet de la borne N",
      consigne: <>Règle a = 3, b = 5, puis fais glisser le curseur de N de 10 jusqu&apos;à 90.</>,
      essayer: () => appliquer({ a: 3, b: 5, N: 90 }, null),
      question: <>À partir de quelle valeur de N voit-on le premier multiple commun ? Le suivant apparaît-il régulièrement ?</>,
      reponse: <>Dès N = 15. Les suivants apparaissent à 30, 45, 60… : toutes les 15 unités, car les multiples communs sont les multiples de 15.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Multiples et intersections"
      observe="Les multiples de a (bleu) et de b (violet) apparaissent un par un sur la droite ; quand les deux couleurs tombent au même point, c'est un multiple commun (orange) : on regarde où il se trouve et ce qu'ils ont de commun."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_MULTIPLES} actif={exempleActif} onChoisir={(id) => appliquer(presetMultiples(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: n, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          <button
            type="button"
            onClick={() => aller(n - 1)}
            className="inline-flex min-h-11 items-center rounded-full border border-sky-200 bg-white px-3.5 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
          >
            Tout afficher
          </button>
        </BarreOutils>
      }
      resultats={
        <>
          <Resultats>
            <p className="m-0 leading-relaxed">
              <span className="font-bold" style={{ color: Palette.bleu }}>● Multiples de {a} ({multiplesJusque(a, N).length}) : </span>
              {liste(multiplesJusque(a, N))}
            </p>
            <p className="m-0 leading-relaxed">
              <span className="font-bold" style={{ color: Palette.violet }}>■ Multiples de {b} ({multiplesJusque(b, N).length}) : </span>
              {liste(multiplesJusque(b, N))}
            </p>
            <p className="m-0 leading-relaxed">
              <span className="font-bold" style={{ color: Palette.orange }}>◆ Multiples communs ≤ {N} ({lec.communs.length}) : </span>
              {lec.communs.length > 0 ? liste(lec.communs) : "aucun"}
            </p>
            <div className="min-w-0 rounded-lg border border-orange-200 bg-white px-3 py-2">
              {lec.communs.length > 0 ? (
                <>
                  <Tex expr={`\\{${lec.communs.slice(0, 5).join(",")}${lec.communs.length > 5 ? ",\\dots" : ""}\\}=${lec.plusPetit}\\times\\{1,2,3,\\dots\\}`} bloc />
                  <p className="m-0 text-sm leading-relaxed">
                    Le plus petit multiple commun est <strong>{lec.plusPetit}</strong> = {a} × {lec.plusPetit / a} = {b} × {lec.plusPetit / b}. Tous les autres sont ses multiples : {lec.communs.slice(0, 5).map((v) => `${lec.plusPetit} × ${v / lec.plusPetit}`).join(", ")}
                    {lec.communs.length > 5 ? ", …" : ""}.
                  </p>
                </>
              ) : (
                <p className="m-0 text-sm leading-relaxed">Aucun multiple commun jusqu&apos;à {N} : le premier est {lec.plusPetit}. Augmente N pour le voir apparaître.</p>
              )}
            </div>
          </Resultats>
          <ZoneEtapes
            titre={`Étapes du calcul (${courante + 1} sur ${n})`}
            etapes={fenetre.map((s) => ({ tex: s.tex, texte: s.explication }))}
            courante={courante - debut}
            onChoisir={(i) => aller(i + debut)}
          />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiMultiples} />}
    >
      <div className="flex flex-wrap gap-3">
        <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <Curseur etiquette={`Nombre a (de ${A_MIN} à ${A_MAX})`} valeur={a} min={A_MIN} max={A_MAX} pas={1} decimales={0} onChange={(v) => regler(() => setA(Math.round(v)))} />
        </div>
        <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <Curseur etiquette={`Nombre b (de ${A_MIN} à ${A_MAX})`} valeur={b} min={A_MIN} max={A_MAX} pas={1} decimales={0} onChange={(v) => regler(() => setB(Math.round(v)))} />
        </div>
        <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.gris }}>
          <Curseur etiquette={`Borne N (de ${N_MIN} à ${N_MAX})`} valeur={N} min={N_MIN} max={N_MAX} pas={1} decimales={0} onChange={(v) => regler(() => setN(Math.round(v)))} />
        </div>
      </div>
      <Figure a={a} b={b} N={N} nb={etapes[courante].nb} plusPetit={lec.plusPetit} />
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: `multiples de ${a} (rond)`, forme: "rond" },
          { couleur: Palette.violet, libelle: `multiples de ${b} (carré)`, forme: "carre" },
          { couleur: Palette.orange, libelle: "multiple commun (losange)", forme: "losange" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">La droite défile dans son cadre quand N est grand. Le dernier multiple apparu est agrandi.</p>
    </PanneauExperience>
  );
}

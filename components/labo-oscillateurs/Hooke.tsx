"use client";

import { useState } from "react";
import { IconRuler } from "@tabler/icons-react";

import { HOOKE_DEFAUT, type ParamsHooke } from "@/lib/laboOscillateurs";
import { bornerDeformation, deformationAdmissible, energieElastique, forceRappel, intensiteForce, longueurRessort, regressionHooke } from "@/lib/oscillateurs";
import { questionsHooke } from "@/lib/oscillateursQuestions";
import { Curseur, Legende, Tex, Valeur, Vecteur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CourbeParametrique, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, Ressort, Support } from "./commun";

const COLONNES: ColonneReleve[] = [
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "l", etiquette: "ℓ", unite: "m", decimales: 3 },
  { id: "F", etiquette: "F_x", unite: "N", decimales: 2 },
  { id: "Fa", etiquette: "|F|", unite: "N", decimales: 2 },
  { id: "Ep", etiquette: "E_p", unite: "J", decimales: 4 },
];

const DUREE_BALAYAGE = 8;

function Scene({ W, p, x }: { W: number; p: ParamsHooke; x: number }) {
  const H = 210;
  const { max } = deformationAdmissible(p.l0);
  const marge = 22;
  const s = (W - 2 * marge - 14) / (p.l0 + max + 0.02); // px par mètre : le ressort le plus long tient dans la scène
  const xm = marge;
  const yc = 100;
  const L = (p.l0 + x) * s;
  const xe = xm + L;
  const xRepos = xm + p.l0 * s;
  const kF = 80 / Math.max(p.k * p.l0, 1);
  const F = forceRappel(p.k, x);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Ressort de raideur ${fmt(p.k, 0)} N/m, longueur à vide ${fmt(p.l0, 2)} m, déformé de x = ${fmt(x, 3)} m : longueur ${fmt(p.l0 + x, 3)} m, force ${fmt(F, 2)} N`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <Support x={xm} y={yc - 36} longueur={72} orientation="mur-gauche" />
      <Ressort x1={xm} y1={yc} x2={xe} y2={yc} />
      <rect x={xe} y={yc - 18} width={26} height={36} rx={4} fill={CO.solide} stroke="#334155" strokeWidth={2} />
      {/* longueur à vide : repère pointillé ; déformation x : cote */}
      <line x1={xRepos} y1={yc - 44} x2={xRepos} y2={yc + 52} stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 3" />
      <text x={xRepos} y={yc + 68} textAnchor="middle" fontSize={13} fontWeight={700} fill="#475569">
        longueur à vide ℓ₀
      </text>
      <line x1={xm} y1={yc + 32} x2={xe} y2={yc + 32} stroke={CO.position} strokeWidth={1.6} />
      <line x1={xm} y1={yc + 27} x2={xm} y2={yc + 37} stroke={CO.position} strokeWidth={1.6} />
      <line x1={xe} y1={yc + 27} x2={xe} y2={yc + 37} stroke={CO.position} strokeWidth={1.6} />
      <text x={(xm + xe) / 2} y={yc + 50} textAnchor="middle" fontSize={13} fontWeight={700} fill={CO.position}>
        ℓ = {fmt(p.l0 + x, 3)} m
      </text>
      {Math.abs(x) > 1e-9 && (
        <g>
          <line x1={xRepos} y1={yc - 50} x2={xe} y2={yc - 50} stroke={CO.profond} strokeWidth={2} />
          <text x={(xRepos + xe) / 2} y={yc - 55} textAnchor="middle" fontSize={13} fontWeight={700} fill={CO.profond}>
            x = {fmt(x, 3)} m
          </text>
        </g>
      )}
      {/* force exercée par le ressort sur le solide : de la face du solide, orientée selon F_x */}
      <Vecteur x={xe + 13} y={yc - 30} dx={F * kF} dy={0} couleur={CO.force} symbole="F" />
      <text x={W - 10} y={20} textAnchor="end" fontSize={13} fontWeight={700} fill={CO.profond}>
        {x > 1e-9 ? "ressort étiré (x > 0)" : x < -1e-9 ? "ressort comprimé (x < 0)" : "ressort à vide (x = 0)"}
      </text>
      <text x={10} y={H - 8} fontSize={13} fill="#475569">
        Axe x orienté ; x = 0 à ℓ₀
      </text>
    </svg>
  );
}

export default function Hooke({ initial = HOOKE_DEFAUT }: { initial?: ParamsHooke }) {
  const [p, setP] = useState<ParamsHooke>(initial);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const h = useHorloge(DUREE_BALAYAGE);
  const { min, max } = deformationAdmissible(p.l0);
  const balaye = h.t > 0;
  // Balayage automatique : x décrit [min ; max] de façon sinusoïdale en partant de la compression maximale ; le curseur reprend la main.
  const xBalayage = (max + min) / 2 + ((max - min) / 2) * Math.sin((h.t / DUREE_BALAYAGE) * 2 * Math.PI - Math.PI / 2);
  const x = bornerDeformation(p.l0, balaye ? xBalayage : p.x);
  const F = forceRappel(p.k, x);
  const maj = (m: Partial<ParamsHooke>) => {
    h.arreter();
    setP((q) => {
      const n = { ...q, ...m };
      n.x = bornerDeformation(n.l0, n.x);
      return n;
    });
  };
  const reprendre = () => {
    h.arreter();
    setP(initial);
  };
  const regression = regressionHooke(lignes.map((l) => ({ x: l.x, F: l.F })));
  const pointsGraph = [{ x }];
  const etapes = [
    { titre: "Hypothèses", contenu: <p>Ressort idéal, de masse négligeable, qui travaille dans son domaine d&apos;élasticité. On repère la déformation par l&apos;abscisse x de son extrémité libre, sur un axe orienté, avec x = 0 à la longueur à vide ℓ₀.</p> },
    { titre: "Longueur et déformation", contenu: <Tex bloc expr={String.raw`\ell = \ell_0 + x \quad\Rightarrow\quad x = \ell - \ell_0 = ${fmt(p.l0 + x, 3)} - ${fmt(p.l0, 3)} = ${fmt(x, 3)}\ \text{m}`} /> },
    { titre: "Loi de Hooke (force algébrique)", contenu: <><Tex bloc expr={String.raw`F_x = -\,k\,x`} /><p>Le signe « − » traduit que la force est une force de rappel : elle est de sens opposé à la déformation. La valeur absolue |F| = k |x| est toujours positive.</p></> },
    { titre: "Application numérique", contenu: <Tex bloc expr={String.raw`F_x = -${fmt(p.k, 1)}\times(${fmt(x, 3)}) = ${fmt(F, 2)}\ \text{N}\qquad |F| = ${fmt(intensiteForce(p.k, x), 2)}\ \text{N}`} /> },
    { titre: "Énergie potentielle élastique", contenu: <Tex bloc expr={String.raw`E_p = \tfrac12\,k\,x^2 = \tfrac12\times${fmt(p.k, 1)}\times(${fmt(x, 3)})^2 = ${fmt(energieElastique(p.k, x), 4)}\ \text{J}`} /> },
    { titre: "Détermination de k", contenu: <p>Le graphique F_x en fonction de x est une droite passant par l&apos;origine, de coefficient directeur −k. En relevant plusieurs mesures, on retrouve k = −(coefficient directeur).</p> },
  ];
  return (
    <CadreOsc
      titre="Ressort : loi de Hooke"
      icone={<IconRuler size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          La force exercée par un ressort est proportionnelle à sa déformation : <b>F_x = −k x</b>. Elle s&apos;oppose toujours à la déformation.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} x={x} />}</ZoneScene>
          <Legende elements={[{ symbole: "F", libelle: "force exercée par le ressort sur le solide", couleur: CO.force }]} />
          <Echelles items={[{ k: 80 / Math.max(p.k * p.l0, 1), unite: "N", couleur: CO.force, libelle: "Force" }]} />
        </>
      }
      commandes={
        <>
          <p className="text-xs text-fh-ardoise/80">Lecture : le ressort est comprimé puis étiré automatiquement. Le curseur « Déformation » reprend la main.</p>
          <CommandesLecture h={h} duree={DUREE_BALAYAGE} onReinitialiser={reprendre} pas={0.5} />
        </>
      }
      alerte={x <= min + 1e-9 ? <Alerte>Compression maximale : les spires sont jointives, le ressort ne peut pas être davantage comprimé.</Alerte> : x >= max - 1e-9 ? <Alerte>Allongement maximal du modèle : au-delà, le ressort sortirait de son domaine d&apos;élasticité.</Alerte> : undefined}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Raideur k" valeur={p.k} min={5} max={100} pas={1} onChange={(v) => maj({ k: v })} unite="N/m" decimales={0} />
          <Curseur etiquette="Longueur à vide ℓ₀" valeur={p.l0} min={0.1} max={0.6} pas={0.01} onChange={(v) => maj({ l0: v })} unite="m" decimales={2} />
          <Curseur etiquette="Déformation x (négative : compression)" valeur={x} min={Number(min.toFixed(3))} max={Number(max.toFixed(3))} pas={0.005} onChange={(v) => maj({ x: v })} unite="m" decimales={3} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Longueur instantanée ℓ = ℓ₀ + x">{fmt(longueurRessort(p.l0, x), 3)} m</Valeur>
          <Valeur etiquette="Force algébrique F_x = −k x">{fmt(F, 2)} N</Valeur>
          <Valeur etiquette="Valeur absolue |F| = k |x|">{fmt(intensiteForce(p.k, x), 2)} N</Valeur>
          <Valeur etiquette="Énergie potentielle élastique ½ k x²">{fmt(energieElastique(p.k, x), 4)} J</Valeur>
          <Valeur etiquette="Sens de la force">{Math.abs(x) < 1e-9 ? "nulle" : F > 0 ? "vers +x" : "vers −x"}</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <CourbeParametrique
            titre="Force en fonction de la déformation"
            abscisse="x (m)"
            unite="force (N)"
            min={min}
            max={max}
            series={[
              { f: (u) => forceRappel(p.k, u), couleur: CO.force, libelle: "F_x = −k x (algébrique)" },
              { f: (u) => intensiteForce(p.k, u), couleur: CO.gris, libelle: "|F| = k |x|", pointille: true },
            ]}
            points={pointsGraph}
            constantes={`k = ${fmt(p.k, 0)} N/m ; ℓ₀ = ${fmt(p.l0, 2)} m`}
          />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { x, l: longueurRessort(p.l0, x), F, Fa: intensiteForce(p.k, x), Ep: energieElastique(p.k, x) }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={
            <>
              Relève plusieurs mesures en changeant la déformation, puis déduis k du coefficient directeur de la droite F_x(x).
              {regression ? (
                <>
                  {" "}
                  <b>
                    Coefficient directeur = {fmt(regression.pente, 2)} N/m, donc k mesuré = {fmt(regression.k, 2)} N/m
                  </b>{" "}
                  (qualité de l&apos;alignement R² = {fmt(regression.r2, 4)}).
                </>
              ) : (
                <> Il faut au moins deux mesures avec des déformations différentes pour calculer le coefficient directeur.</>
              )}
            </>
          }
        />
      }
      etapes={etapes}
      questions={questionsHooke({ ...p, x })}
    />
  );
}

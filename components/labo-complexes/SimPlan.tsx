"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { argument, conj, cx, enDegres, modC, mul, oppose, presqueEgal, type Cx } from "@/lib/complexes";
import { brut, quadrant, texCalculModule } from "@/lib/complexesAffichage";
import { lireComplexe, lireReel, reponseEgale, texAngle, texComplexe, texModule, texNombre, texReel } from "@/lib/complexesTex";
import { Arc, Bouton, COULEURS, Conclusion, Curseur, DefiBloc, Fleche, Intro, Message, Pastille, PlanSvg, Question, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "./ui";

const BORNES = { xmin: -6, xmax: 6, ymin: -6, ymax: 6 };
const CIBLES: Cx[] = [cx(-3, 4), cx(2, -5), cx(-4, -3)];

/** Exemples prédéfinis (ids = EXEMPLES_COMPLEXES.plan dans lib/laboComplexes.ts). */
const EXEMPLES_PLAN: Array<{ id: string; libelle: string; z: Cx }> = [
  { id: "3+2i", libelle: "3 + 2i", z: cx(3, 2) },
  { id: "1+i", libelle: "1 + i", z: cx(1, 1) },
  { id: "-2+3i", libelle: "−2 + 3i", z: cx(-2, 3) },
  { id: "-3-2i", libelle: "−3 − 2i", z: cx(-3, -2) },
  { id: "4", libelle: "4", z: cx(4, 0) },
  { id: "3i", libelle: "3i", z: cx(0, 3) },
  { id: "0", libelle: "0", z: cx(0, 0) },
];

/** État initial : exemple demandé par le bloc, sinon z = 2 + 3i (comportement historique). */
function departPlan(exemple?: string): Cx {
  return EXEMPLES_PLAN.find((e) => e.id === exemple)?.z ?? cx(2, 3);
}

/** Formes trigonométrique et exponentielle (TeX) d'un nombre non nul. */
function formesTrigExp(z: Cx, theta: number): { trig: string; exp: string } {
  const rTex = texModule(z);
  const coef = rTex === "1" ? "" : rTex;
  const t = texAngle(theta);
  return {
    trig: `${coef}\\left(\\cos ${t} + i\\sin ${t}\\right)`,
    exp: `${coef}\\,e^{i${t.startsWith("-") ? `(${t})` : t}}`,
  };
}

function Teinte({ couleur, children }: { couleur: string; children: React.ReactNode }) {
  return <span style={{ color: couleur }}>{children}</span>;
}

function Legende() {
  const items: Array<[string, string]> = [
    [COULEURS.reel, "partie réelle a (abscisse)"],
    [COULEURS.imaginaire, "partie imaginaire b (ordonnée)"],
    [COULEURS.z, "module |z| = OM"],
    [COULEURS.resultat, "argument θ"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fh-ardoise" aria-label="Légende des couleurs">
      {items.map(([c, t]) => (
        <li key={t} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-1 w-5 rounded-full" style={{ background: c }} />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Placement du point : l'élève déplace M puis valide ; le retour dit LAQUELLE des deux coordonnées est fausse. */
function QuestionPlacement({ cible }: { cible: Cx }) {
  const [m, setM] = useState<Cx>(cx(0, 0));
  const reOk = presqueEgal(m.re, cible.re, 1e-6);
  const imOk = presqueEgal(m.im, cible.im, 1e-6);
  const pts: PointPlan[] = [{ id: "m", z: m, couleur: COULEURS.resultat, etiquette: "M", deplacable: true }];
  return (
    <Question
      numero={1}
      enonce={
        <>
          Place le point M d&apos;affixe <Tex expr={`z = ${texComplexe(cible)}`} /> (déplace-le avec la souris, le doigt ou les flèches du clavier).
        </>
      }
      indices={[
        <>
          La partie réelle <Tex expr={`a = ${texReel(cible.re)}`} /> est l&apos;<strong>abscisse</strong> : elle se lit sur l&apos;axe horizontal.
        </>,
        <>
          La partie imaginaire <Tex expr={`b = ${texReel(cible.im)}`} /> est l&apos;<strong>ordonnée</strong> : elle se lit sur l&apos;axe vertical.
        </>,
        <>
          Le point cherché a pour coordonnées <Tex expr={`(${texReel(cible.re)}\\,;\\,${texReel(cible.im)})`} />, dans le {quadrant(cible)}.
        </>,
      ]}
      correction={
        <>
          <Tex expr={`z = ${texComplexe(cible)}`} /> : <Tex expr={`a = ${texReel(cible.re)}`} /> (abscisse) et <Tex expr={`b = ${texReel(cible.im)}`} /> (ordonnée). Le point M se trouve donc en{" "}
          <Tex expr={`(${texReel(cible.re)}\\,;\\,${texReel(cible.im)})`} />, {quadrant(cible)}.
        </>
      }
      onVerifier={() => {
        if (reOk && imOk) return { ok: true, message: <>Bien placé : M({brut(m.re, 1)} ; {brut(m.im, 1)}) a pour affixe z.</> };
        const echange = presqueEgal(m.re, cible.im, 1e-6) && presqueEgal(m.im, cible.re, 1e-6);
        return {
          ok: false,
          message: (
            <>
              Ton point a pour affixe <Tex expr={texComplexe(m)} />.{" "}
              {echange
                ? "Tu as échangé les deux coordonnées : la partie réelle se lit sur l'axe horizontal, la partie imaginaire sur l'axe vertical."
                : reOk
                  ? "La partie réelle est bonne, mais la partie imaginaire (hauteur) ne convient pas."
                  : imOk
                    ? "La partie imaginaire est bonne, mais la partie réelle (position horizontale) ne convient pas."
                    : "Ni la partie réelle ni la partie imaginaire ne conviennent : relis l'affixe demandée."}
            </>
          ),
        };
      }}
      corps={<PlanSvg bornes={BORNES} points={pts} onDeplacer={(_, z) => setM(z)} etiquette="Plan pour placer le point M" aimant={1} />}
    />
  );
}

export default function SimPlan({ exemple }: { exemple?: string } = {}) {
  const depart = departPlan(exemple);
  const [a, setA] = useState(depart.re);
  const [b, setB] = useState(depart.im);
  const [avecConj, setAvecConj] = useState(false);
  const [avecOppose, setAvecOppose] = useState(false);
  const [avecCercle, setAvecCercle] = useState(false);
  // Activité guidée : positions de M déjà testées (clé « a;b ») et dernier bilan.
  const [testees, setTestees] = useState<string[]>([]);
  const [bilan, setBilan] = useState<{ ok: boolean; message: React.ReactNode } | null>(null);

  const z = cx(a, b);
  const r = modC(z);
  const theta = argument(z);
  const zb = conj(z);
  const zo = oppose(z);
  const produit = mul(z, zb);
  const pts: PointPlan[] = [{ id: "m", z, couleur: COULEURS.z, etiquette: "M", deplacable: true }];
  if (avecConj) pts.push({ id: "mc", z: zb, couleur: COULEURS.conjugue, etiquette: "M′" });
  if (avecOppose) pts.push({ id: "mo", z: zo, couleur: COULEURS.oppose, etiquette: "M″" });
  const formes = theta === null ? null : formesTrigExp(z, theta);

  function reinit() {
    const d = departPlan(exemple);
    setA(d.re);
    setB(d.im);
    setAvecConj(false);
    setAvecOppose(false);
    setAvecCercle(false);
    setTestees([]);
    setBilan(null);
  }
  function choisir(p: Cx) {
    setA(p.re);
    setB(p.im);
    setBilan(null);
  }

  function verifierDistance() {
    if (r === 0) {
      setBilan({ ok: false, message: <>M est confondu avec l&apos;origine O : OM = OM′ = 0. Déplace M vers un autre point pour que la comparaison ait un sens.</> });
      return;
    }
    const cle = `${a};${b}`;
    const liste = testees.includes(cle) ? testees : [...testees, cle];
    setTestees(liste);
    const rc = modC(zb);
    setBilan({
      ok: true,
      message: (
        <>
          Position <Tex expr={`M\\,(${texNombre(a)}\\,;\\,${texNombre(b)})`} /> : <Tex expr={`OM = |z| = ${texModule(z)}`} /> et <Tex expr={`OM' = |\\bar z| = ${texModule(zb)}`} />. Les deux distances sont égales ({presqueEgal(r, rc) ? "oui" : "non"}).{" "}
          {liste.length < 3
            ? `Tu as testé ${liste.length} position${liste.length > 1 ? "s" : ""} : essaie-en d'autres, dans des quadrants différents.`
            : `Tu as testé ${liste.length} positions : M et M′ restent toujours à la même distance de O, car M′ est le symétrique de M par rapport à l'axe des réels.`}
        </>
      ),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Intro couleur="border-sky-500 bg-sky-50">
        Le nombre complexe <strong>z = a + ib</strong> est représenté par le point M de coordonnées (a ; b). Déplace M, ou change a et b : tout se met à jour. Tu vas relier la partie réelle, la partie imaginaire, le module et l&apos;argument à ce que tu vois.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="grid min-w-0 gap-4">
          <PlanSvg
            bornes={BORNES}
            points={pts}
            aimant={0.1}
            etiquette="Plan complexe : le point M d'affixe z est déplaçable"
            onDeplacer={(_, p) => choisir(p)}
            dessous={(o) => (
              <g>
                {/* cercle de centre O passant par M (et donc par M′ et M″) */}
                {avecCercle && r > 0 && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(r)} fill="none" stroke={COULEURS.gris} strokeOpacity={0.55} strokeWidth={1.8} strokeDasharray="6 4" />}
                {/* triangle rectangle de référence : O, A(a ; 0), M */}
                <polygon points={`${o.P(cx(0, 0))} ${o.P(cx(a, 0))} ${o.P(z)}`} fill={COULEURS.z} fillOpacity={0.07} />
                {/* a : segment de O à (a ; 0) sur l'axe réel, projection verticale de M */}
                <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(a)} y2={o.Y(0)} stroke={COULEURS.reel} strokeWidth={3.5} strokeLinecap="round" />
                <line x1={o.X(a)} y1={o.Y(0)} x2={o.X(a)} y2={o.Y(b)} stroke={COULEURS.reel} strokeWidth={1.8} strokeDasharray="5 4" />
                {/* b : segment de O à (0 ; b) sur l'axe imaginaire, projection horizontale de M */}
                <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(0)} y2={o.Y(b)} stroke={COULEURS.imaginaire} strokeWidth={3.5} strokeLinecap="round" />
                <line x1={o.X(0)} y1={o.Y(b)} x2={o.X(a)} y2={o.Y(b)} stroke={COULEURS.imaginaire} strokeWidth={1.8} strokeDasharray="5 4" />
                <circle cx={o.X(a)} cy={o.Y(0)} r={4.5} fill={COULEURS.reel} />
                <circle cx={o.X(0)} cy={o.Y(b)} r={4.5} fill={COULEURS.imaginaire} />
                <text x={o.X(a)} y={o.Y(0) + (b >= 0 ? 26 : -14)} textAnchor="middle" fontSize={13} fontWeight={700} fill={COULEURS.reel} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  a = {brut(a, 1)}
                </text>
                <text x={o.X(0) + (a >= 0 ? -9 : 9)} y={o.Y(b) - 7} textAnchor={a >= 0 ? "end" : "start"} fontSize={13} fontWeight={700} fill={COULEURS.imaginaire} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  b = {brut(b, 1)}
                </text>
                {/* module : le vecteur OM */}
                <Fleche o={o} de={cx(0, 0)} vers={z} couleur={COULEURS.z} epaisseur={3} />
                {r > 0 && (() => {
                  // Étiquette |z| : décalée perpendiculairement à OM, du côté opposé au triangle rectangle (donc loin de a, de b et des graduations).
                  const s = a * b !== 0 ? (a * b > 0 ? 1 : -1) : b === 0 ? (a > 0 ? 1 : -1) : b > 0 ? -1 : 1;
                  const nx = (s * -b) / r;
                  const ny = (s * a) / r;
                  return (
                  <text
                    x={o.X(a / 2) + nx * 24}
                    y={o.Y(b / 2) - ny * 24}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={12}
                    fontWeight={700}
                    fill={COULEURS.z}
                    stroke="#fff"
                    strokeWidth={3}
                    paintOrder="stroke"
                  >
                    |z| = {brut(r, 2)}
                  </text>
                  );
                })()}
                {/* argument : l'arc orienté de l'axe réel vers OM */}
                {theta !== null && r > 0 && <Arc o={o} centre={cx(0, 0)} rayon={Math.min(0.9, r * 0.4)} a1={0} a2={theta} couleur={COULEURS.resultat} epaisseur={2.5} />}
                {theta !== null && r > 0 && (
                  <text
                    x={o.X(Math.min(1.25, r * 0.55) * Math.cos(theta / 2))}
                    y={o.Y(Math.min(1.25, r * 0.55) * Math.sin(theta / 2))}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={13}
                    fontWeight={700}
                    fill={COULEURS.resultat}
                    stroke="#fff"
                    strokeWidth={3}
                    paintOrder="stroke"
                  >
                    θ
                  </text>
                )}
                {avecConj && (
                  <g>
                    <line x1={o.X(a)} y1={o.Y(b)} x2={o.X(a)} y2={o.Y(-b)} stroke={COULEURS.conjugue} strokeWidth={1.8} strokeDasharray="2 4" />
                    <Fleche o={o} de={cx(0, 0)} vers={zb} couleur={COULEURS.conjugue} pointille />
                  </g>
                )}
                {avecOppose && (
                  <g>
                    <line x1={o.X(a)} y1={o.Y(b)} x2={o.X(-a)} y2={o.Y(-b)} stroke={COULEURS.oppose} strokeWidth={1.6} strokeDasharray="2 4" />
                    <Fleche o={o} de={cx(0, 0)} vers={zo} couleur={COULEURS.oppose} pointille />
                  </g>
                )}
              </g>
            )}
          />
          <Legende />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:items-start sm:[&>p]:col-span-2">
            <Curseur etiquette={<>Partie réelle <Tex expr="a" /></>} valeur={a} min={-6} max={6} pas={0.1} onChange={(v) => { setA(v); setBilan(null); }} decimales={1} />
            <Curseur etiquette={<>Partie imaginaire <Tex expr="b" /></>} valeur={b} min={-6} max={6} pas={0.1} onChange={(v) => { setB(v); setBilan(null); }} decimales={1} />
            <p className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Exemples</p>
            <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Exemples prédéfinis">
              {EXEMPLES_PLAN.map((e) => (
                <Pastille key={e.id} actif={presqueEgal(a, e.z.re) && presqueEgal(b, e.z.im)} onClick={() => choisir(e.z)}>
                  {e.libelle}
                </Pastille>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Affichages et réinitialisation">
              <Bouton variante={avecConj ? "plein" : "contour"} onClick={() => setAvecConj((v) => !v)}>
                {avecConj ? "Masquer le conjugué" : "Afficher le conjugué"}
              </Bouton>
              <Bouton variante={avecOppose ? "plein" : "contour"} onClick={() => setAvecOppose((v) => !v)}>
                {avecOppose ? "Masquer −z" : "Afficher −z"}
              </Bouton>
              <Bouton variante={avecCercle ? "plein" : "contour"} onClick={() => setAvecCercle((v) => !v)}>
                {avecCercle ? "Masquer le cercle de centre O" : "Afficher le cercle de centre O"}
              </Bouton>
              <Bouton onClick={reinit}>
                <IconRefresh size={18} aria-hidden="true" />
                Réinitialiser
              </Bouton>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-live="polite">
          <Valeur etiquette="Forme algébrique">
            <Tex expr={`z = ${texComplexe(z)}`} />
          </Valeur>
          <Valeur etiquette="Coordonnées de M">
            <Tex expr={`M\\,(${texNombre(a)}\\,;\\,${texNombre(b)})`} />
          </Valeur>
          <Valeur etiquette="Partie réelle · imaginaire">
            <Teinte couleur={COULEURS.reel}>
              <Tex expr={`a = ${texNombre(a)}`} />
            </Teinte>
            {"  "}
            <Teinte couleur={COULEURS.imaginaire}>
              <Tex expr={`b = ${texNombre(b)}`} />
            </Teinte>
          </Valeur>
          <Valeur etiquette="Position">{quadrant(z)}</Valeur>
          <Valeur etiquette="Module">
            <Teinte couleur={COULEURS.z}>
              <Tex expr={`|z| = ${texModule(z)}`} />
            </Teinte>
          </Valeur>
          <Valeur etiquette="Argument">
            {theta === null ? (
              <span className="text-orange-700">Argument indéfini (z = 0)</span>
            ) : (
              <Teinte couleur={COULEURS.resultat}>
                <Tex expr={`\\theta = ${texAngle(theta)} \\;(\\approx ${texNombre(theta)}\\text{ rad} \\approx ${texNombre(enDegres(theta), 1)}^\\circ)`} />
              </Teinte>
            )}
          </Valeur>
          {formes === null ? (
            <div className="sm:col-span-2">
              <Message type="info">
                Pour <strong>z = 0</strong> : forme algébrique <strong>0</strong>, module 0 et <strong>argument indéfini</strong>. Il n&apos;y a donc ni forme trigonométrique ni forme exponentielle.
              </Message>
            </div>
          ) : (
            <>
              <Valeur etiquette="Forme trigonométrique">
                <Tex expr={`z = ${formes.trig}`} />
              </Valeur>
              <Valeur etiquette="Forme exponentielle">
                <Tex expr={`z = ${formes.exp}`} />
              </Valeur>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-sky-800">Activité guidée</p>
          <p className="text-sm text-fh-ardoise">
            Affiche le conjugué et le cercle de centre O, puis place M à différentes positions (déplace-le ou choisis un exemple). Clique sur « Vérifier » à chaque fois : M et M′ restent-ils à la même distance de l&apos;origine ?
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Bouton variante="plein" onClick={verifierDistance}>
              Vérifier la distance à l&apos;origine
            </Bouton>
            {testees.length > 0 && <span className="text-xs text-fh-ardoise/70">Positions testées : {testees.length}</span>}
          </div>
          {bilan && (
            <div aria-live="polite">
              <Message type={bilan.ok ? "ok" : "info"}>{bilan.message}</Message>
            </div>
          )}
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <div className="flex flex-col gap-2 text-sm leading-relaxed text-fh-ardoise">
          <p>
            Le point M a pour <strong>abscisse</strong> la partie réelle <Tex expr={`a = ${texNombre(a)}`} /> et pour <strong>ordonnée</strong> la partie imaginaire <Tex expr={`b = ${texNombre(b)}`} />. Le nombre{" "}
            <Tex expr={`z = ${texComplexe(z)}`} /> est l&apos;<strong>affixe</strong> de M.
          </p>
          <p>Dans le triangle rectangle formé par O, la projection de M sur l&apos;axe réel et M, le théorème de Pythagore donne la longueur OM, c&apos;est-à-dire le module :</p>
          <Tex bloc expr={texCalculModule(z)} />
          {theta === null ? (
            <p>
              Pour <Tex expr="z = 0" />, le point M est confondu avec O : le module est 0 et il n&apos;existe <strong>aucun argument</strong> (aucune direction).
            </p>
          ) : (
            <p>
              Un argument de z est l&apos;angle orienté <Tex expr="(\overrightarrow{u}\,;\overrightarrow{OM})" />. On le choisit ici dans <Tex expr="]-\pi\,;\pi]" /> ; les autres arguments s&apos;obtiennent en ajoutant <Tex expr="2k\pi" />.
            </p>
          )}
          {avecCercle && r > 0 && (
            <p>
              Le cercle de centre O et de rayon <Tex expr={`|z| = ${texModule(z)}`} /> passe par M{avecConj ? ", M′" : ""}
              {avecOppose ? " et M″" : ""} : tous ces points sont à la même distance de l&apos;origine.
            </p>
          )}
          {avecConj && (
            <div className="flex flex-col gap-1 rounded-lg border border-emerald-300 bg-emerald-50 p-3">
              <p>
                Le conjugué <Tex expr={`\\bar z = ${texComplexe(zb)}`} /> est représenté par M′, le <strong>symétrique de M par rapport à l&apos;axe des réels</strong> : même abscisse, ordonnée opposée.
              </p>
              <Tex bloc expr={`|z| = ${texNombre(r)} = |\\bar z| = ${texNombre(modC(zb))}`} />
              <Tex bloc expr={`z\\times\\bar z = a^2 + b^2 = ${texNombre(produit.re)} = |z|^2`} />
            </div>
          )}
          {avecOppose && (
            <div className="flex flex-col gap-1 rounded-lg border border-amber-300 bg-amber-50 p-3">
              <p>
                L&apos;opposé <Tex expr={`-z = ${texComplexe(zo)}`} /> est représenté par M″, le <strong>symétrique de M par rapport à l&apos;origine O</strong> : O est le milieu de [MM″]. On change le signe de la partie réelle et de la partie imaginaire.
              </p>
              <Tex bloc expr={`|-z| = ${texNombre(modC(zo))} = |z| = ${texNombre(r)}`} />
            </div>
          )}
        </div>
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={CIBLES.length}
          rendu={(i) => {
            const c = CIBLES[i];
            return (
              <>
                <QuestionPlacement cible={c} />
                <QuestionTexte
                  numero={2}
                  enonce={
                    <>
                      Quel est le module de <Tex expr={`z = ${texComplexe(c)}`} /> ?
                    </>
                  }
                  placeholder="ex. 5, √29 ou 5,385"
                  verifier={(t) => {
                    const l = lireReel(t);
                    if (!l.ok) return { ok: false, message: l.erreur };
                    return reponseEgale(l.valeur, modC(c))
                      ? { ok: true, message: <>Exact : <Tex expr={`|z| = ${texModule(c)}`} />.</> }
                      : { ok: false, message: <>Ce n&apos;est pas ça. Le module est la longueur OM : <Tex expr="|z| = \sqrt{a^2+b^2}" />.</> };
                  }}
                  indices={[
                    <>
                      Utilise <Tex expr="|z| = \sqrt{a^2 + b^2}" /> avec <Tex expr={`a = ${texReel(c.re)}`} /> et <Tex expr={`b = ${texReel(c.im)}`} />.
                    </>,
                    <>
                      Calcule <Tex expr={`a^2 + b^2 = ${c.re * c.re} + ${c.im * c.im}`} />.
                    </>,
                  ]}
                  correction={<Tex bloc expr={texCalculModule(c)} />}
                />
                <QuestionTexte
                  numero={3}
                  enonce={
                    <>
                      Donne le conjugué <Tex expr="\bar z" /> de <Tex expr={`z = ${texComplexe(c)}`} />.
                    </>
                  }
                  placeholder="ex. 3 - 4i"
                  verifier={(t) => {
                    const l = lireComplexe(t);
                    if (!l.ok) return { ok: false, message: l.erreur };
                    const attendu = conj(c);
                    if (reponseEgale(l.valeur.re, attendu.re) && reponseEgale(l.valeur.im, attendu.im)) {
                      return { ok: true, message: <>Exact : <Tex expr={`\\bar z = ${texComplexe(attendu)}`} /> est le symétrique de M par rapport à l&apos;axe réel.</> };
                    }
                    return { ok: false, message: <>Le conjugué garde la partie réelle et <strong>change le signe</strong> de la partie imaginaire.</> };
                  }}
                  indices={[
                    <>
                      Le conjugué de <Tex expr="a + ib" /> est <Tex expr="a - ib" />.
                    </>,
                  ]}
                  correction={
                    <>
                      <Tex expr={`\\bar z = ${texComplexe(conj(c))}`} /> : on garde <Tex expr={`a = ${texReel(c.re)}`} /> et on change le signe de <Tex expr={`b = ${texReel(c.im)}`} />.
                    </>
                  }
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        z = a + ib se lit sur le plan : a est l&apos;abscisse, b l&apos;ordonnée, |z| = √(a²+b²) la distance OM. Le conjugué est le symétrique par rapport à l&apos;axe réel, l&apos;opposé −z le symétrique par rapport à O, et z × z̄ = |z|². Le nombre 0 n&apos;a pas d&apos;argument.
      </Conclusion>
    </div>
  );
}

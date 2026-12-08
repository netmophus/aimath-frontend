"use client";

import { useMemo, useState } from "react";

import { fr, norme, type Vec } from "@/lib/cinematique";
import { EXEMPLES_POLY, equationTrajectoire, etatPoly, natureTrajectoire, type CoefPoly } from "@/lib/cinematiqueTc";
import QuizCin from "./QuizCin";
import { BarreLecture, CI, Curseur, DeuxColonnes, Etiquette, FlechePx, Graphique, Interrupteur, Mobile, Panneau, Pastille, PlanPhysique, Tex, Trace, Valeur, cadreOrthonorme, useHorloge } from "./ui";

interface Etat {
  coef: CoefPoly;
  duree: number;
}

const D0 = EXEMPLES_POLY[2];
const DEPART: Etat = { coef: { ...D0.coef }, duree: D0.duree };
const NATURES = { point: "un point (mobile immobile)", droite: "un segment de droite (trajectoire rectiligne)", parabole: "un arc de parabole" } as const;
const sgn = (x: number) => (x < 0 ? "-" : "+");

/** Terme polynomial en LaTeX : « 3t^2 + 2t - 1 » à partir de (A, B, C). */
function polyTex(nom: string, A: number, B: number, C: number): string {
  const parts: string[] = [];
  if (A !== 0) parts.push(`${fr(A, 2)}t^2`);
  if (B !== 0) parts.push(`${parts.length ? sgn(B) + " " + fr(Math.abs(B), 2) : fr(B, 2)}t`);
  if (C !== 0 || parts.length === 0) parts.push(`${parts.length ? sgn(C) + " " + fr(Math.abs(C), 2) : fr(C, 2)}`);
  return `${nom}(t) = ${parts.join(" ")}`;
}

/** Équations horaires polynomiales : position, vitesse (dérivée), accélération (dérivée seconde), sans eval. */
export default function Vecteurs() {
  const [p, setP] = useState<Etat>(DEPART);
  const [exemple, setExemple] = useState<string | null>(D0.id);
  const [vecteurs, setVecteurs] = useState(true);
  const [projections, setProjections] = useState(true);
  const [calculs, setCalculs] = useState(true);
  const h = useHorloge(p.duree);
  const t = h.t;
  const modifier = (m: Partial<CoefPoly>) => {
    setP((q) => ({ ...q, coef: { ...q.coef, ...m } }));
    setExemple(null);
  };
  const choisir = (id: string) => {
    const e = EXEMPLES_POLY.find((x) => x.id === id);
    if (!e) return;
    setP({ coef: { ...e.coef }, duree: e.duree });
    setExemple(id);
    h.arreter();
  };
  const reinit = () => {
    setP(DEPART);
    setExemple(D0.id);
    h.arreter();
  };

  const c = p.coef;
  const e = etatPoly(c, t);
  const nature = natureTrajectoire(c);
  const traj = useMemo(() => Array.from({ length: 161 }, (_, i) => etatPoly(c, (p.duree * i) / 160).position), [c, p.duree]);
  const eq = equationTrajectoire(c);
  const bornes = cadreOrthonorme([{ x: 0, y: 0 }, ...traj], { marge: 0.2, minimum: 3 });
  const taille = Math.min(bornes.xmax - bornes.xmin, (bornes.ymax - bornes.ymin) * 1.15);
  let vmax = 0;
  for (let i = 0; i <= 40; i++) vmax = Math.max(vmax, norme(etatPoly(c, (p.duree * i) / 40).vitesse));
  const amax = norme(etatPoly(c, 0).acceleration);
  const kv = vmax > 1e-9 ? (0.25 * taille) / vmax : 1;
  const ka = amax > 1e-9 ? (0.25 * taille) / amax : 1;
  const M = e.position;
  const fleche = (v: Vec, k: number) => ({ x: M.x + k * v.x, y: M.y + k * v.y });
  const tv = fleche(e.vitesse, kv);
  const ta = fleche(e.acceleration, ka);
  const sync = (s: number) => {
    h.pause();
    h.setT(s);
  };
  const tendance = e.dvdt === null ? "Vitesse nulle : la direction du vecteur vitesse n'est pas définie." : Math.abs(e.dvdt) < 1e-9 ? "La norme de la vitesse est (localement) constante." : e.dvdt > 0 ? "La norme de la vitesse augmente (mouvement accéléré)." : "La norme de la vitesse diminue (mouvement retardé).";

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DeuxColonnes
        gauche={
          <>
            <Panneau titre="Équations horaires">
              <div role="group" aria-label="Exemples" className="flex flex-wrap gap-2">
                {EXEMPLES_POLY.map((x) => (
                  <Pastille key={x.id} actif={exemple === x.id} onClick={() => choisir(x.id)}>
                    {x.libelle}
                  </Pastille>
                ))}
              </div>
              <Tex bloc expr={`${polyTex("x", c.Ax, c.Bx, c.Cx)}\\qquad ${polyTex("y", c.Ay, c.By, c.Cy)}`} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Curseur etiquette="Aₓ" valeur={c.Ax} min={-3} max={3} pas={0.25} onChange={(v) => modifier({ Ax: v })} unite="m/s²" />
                  <Curseur etiquette="Bₓ" valeur={c.Bx} min={-10} max={10} pas={0.5} onChange={(v) => modifier({ Bx: v })} unite="m/s" />
                  <Curseur etiquette="Cₓ" valeur={c.Cx} min={-10} max={10} pas={0.5} onChange={(v) => modifier({ Cx: v })} unite="m" />
                </div>
                <div className="flex flex-col gap-2">
                  <Curseur etiquette="Aᵧ" valeur={c.Ay} min={-3} max={3} pas={0.25} onChange={(v) => modifier({ Ay: v })} unite="m/s²" />
                  <Curseur etiquette="Bᵧ" valeur={c.By} min={-10} max={10} pas={0.5} onChange={(v) => modifier({ By: v })} unite="m/s" />
                  <Curseur etiquette="Cᵧ" valeur={c.Cy} min={-10} max={10} pas={0.5} onChange={(v) => modifier({ Cy: v })} unite="m" />
                </div>
              </div>
              <Curseur etiquette="Durée de la simulation" valeur={p.duree} min={1} max={12} pas={0.5} onChange={(d) => { setP((q) => ({ ...q, duree: d })); setExemple(null); }} unite="s" />
              <div className="flex flex-wrap gap-x-5">
                <Interrupteur etiquette="Afficher les vecteurs" coche={vecteurs} onChange={setVecteurs} />
                <Interrupteur etiquette="Afficher les projections" coche={projections} onChange={setProjections} />
                <Interrupteur etiquette="Afficher les calculs" coche={calculs} onChange={setCalculs} />
              </div>
            </Panneau>
            <Panneau titre="Commandes">
              <BarreLecture h={h} duree={p.duree} onReinitialiser={reinit} />
            </Panneau>
          </>
        }
        droite={
          <>
            <Panneau titre="Simulation">
              <PlanPhysique bornes={bornes} etiquette={`Mobile en (${fr(M.x)} ; ${fr(M.y)}) m à t = ${fr(t)} s, vitesse (${fr(e.vitesse.x)} ; ${fr(e.vitesse.y)}) m/s`}>
                {(o) => (
                  <g>
                    <Trace o={o} pts={traj} couleur="#bfdbfe" epaisseur={2.4} pointille />
                    {projections && (
                      <g stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 4">
                        <line x1={o.X(M.x)} y1={o.Y(M.y)} x2={o.X(M.x)} y2={o.Y(0)} />
                        <line x1={o.X(M.x)} y1={o.Y(M.y)} x2={o.X(0)} y2={o.Y(M.y)} />
                      </g>
                    )}
                    {vecteurs && (
                      <g>
                        <FlechePx x1={o.X(0)} y1={o.Y(0)} x2={o.X(M.x)} y2={o.Y(M.y)} couleur={CI.normale} epaisseur={2.4} />
                        <Etiquette x={o.X(M.x / 2) + 6} y={o.Y(M.y / 2) + 14} couleur={CI.normale}>OM</Etiquette>
                        {e.v > 1e-9 && (
                          <g>
                            <FlechePx x1={o.X(M.x)} y1={o.Y(M.y)} x2={o.X(tv.x)} y2={o.Y(tv.y)} couleur={CI.vitesse} epaisseur={3.4} />
                            <Etiquette x={o.X(tv.x) + 6} y={o.Y(tv.y) + 16} couleur={CI.vitesse}>v</Etiquette>
                          </g>
                        )}
                        {e.a > 1e-9 && (
                          <g>
                            <FlechePx x1={o.X(M.x)} y1={o.Y(M.y)} x2={o.X(ta.x)} y2={o.Y(ta.y)} couleur={CI.acceleration} epaisseur={3.4} />
                            <Etiquette x={o.X(ta.x) + 6} y={o.Y(ta.y) - 6} couleur={CI.acceleration}>a</Etiquette>
                          </g>
                        )}
                      </g>
                    )}
                    <Mobile o={o} p={M} />
                  </g>
                )}
              </PlanPhysique>
              <p className="text-xs text-fh-ardoise/70">OM (violet, en m), v (vert, en m/s) et a (orange, en m/s²) ont des unités différentes : leurs longueurs de dessin suivent des échelles distinctes et ne se comparent pas.</p>
            </Panneau>
            <Panneau titre="Valeurs à l'instant t" ton="resultat">
              <div className="grid grid-cols-2 gap-2">
                <Valeur etiquette="Temps t">{fr(t)} s</Valeur>
                <Valeur etiquette="Position (x ; y)">({fr(M.x, 3)} ; {fr(M.y, 3)}) m</Valeur>
                <Valeur etiquette="Vitesse (vₓ ; vᵧ)">({fr(e.vitesse.x, 3)} ; {fr(e.vitesse.y, 3)}) m/s</Valeur>
                <Valeur etiquette="Norme v">{fr(e.v, 3)} m/s</Valeur>
                <Valeur etiquette="Accélération (aₓ ; aᵧ)">({fr(e.acceleration.x, 3)} ; {fr(e.acceleration.y, 3)}) m/s²</Valeur>
                <Valeur etiquette="Norme a">{fr(e.a, 3)} m/s²</Valeur>
              </div>
              <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">{tendance} {e.dvdt !== null && <>dv/dt = v⃗·a⃗ / v = {fr(e.dvdt, 3)} m/s².</>}</p>
              <p className="text-sm text-fh-ardoise">
                Trajectoire : {NATURES[nature]}
                {eq && nature !== "point" ? (
                  <>
                    {" "}: <Tex expr={`y = ${fr(eq.alpha, 4)}\\,x^2 ${sgn(eq.beta)} ${fr(Math.abs(eq.beta), 4)}\\,x ${sgn(eq.gamma)} ${fr(Math.abs(eq.gamma), 4)}`} />
                  </>
                ) : ""}
                .
              </p>
            </Panneau>
          </>
        }
      />
      <Panneau titre="Graphiques synchronisés">
        <div className="grid min-w-0 gap-3 lg:grid-cols-3">
          <Graphique titre="Position" unite="x, y (m)" series={[{ f: (s) => etatPoly(c, s).position.x, couleur: CI.position, libelle: "x(t)" }, { f: (s) => etatPoly(c, s).position.y, couleur: CI.normale, libelle: "y(t)", pointille: true }]} duree={p.duree} t={t} onT={sync} />
          <Graphique titre="Vitesse" unite="v (m/s)" series={[{ f: (s) => etatPoly(c, s).vitesse.x, couleur: CI.position, libelle: "vₓ(t)" }, { f: (s) => etatPoly(c, s).vitesse.y, couleur: CI.normale, libelle: "vᵧ(t)", pointille: true }, { f: (s) => etatPoly(c, s).v, couleur: CI.vitesse, libelle: "v(t)" }]} duree={p.duree} t={t} onT={sync} />
          <Graphique titre="Accélération" unite="a (m/s²)" series={[{ f: (s) => etatPoly(c, s).acceleration.x, couleur: CI.position, libelle: "aₓ(t)" }, { f: (s) => etatPoly(c, s).acceleration.y, couleur: CI.normale, libelle: "aᵧ(t)", pointille: true }, { f: (s) => etatPoly(c, s).a, couleur: CI.acceleration, libelle: "a(t)" }]} duree={p.duree} t={t} onT={sync} />
        </div>
      </Panneau>
      {calculs && (
        <Panneau titre="Formules utilisées" ton="explication">
          <div className="flex min-w-0 flex-col gap-2">
            <Tex bloc expr={`\\overrightarrow{OM} = x(t)\\,\\vec i + y(t)\\,\\vec j = (${fr(M.x, 3)}\\ ;\\ ${fr(M.y, 3)})\\ \\text{m}`} />
            <Tex bloc expr={`\\vec v = \\dfrac{\\mathrm{d}\\overrightarrow{OM}}{\\mathrm{d}t} = (2A_x t + B_x)\\,\\vec i + (2A_y t + B_y)\\,\\vec j = (${fr(e.vitesse.x, 3)}\\ ;\\ ${fr(e.vitesse.y, 3)})\\ \\text{m/s}`} />
            <Tex bloc expr={`\\vec a = \\dfrac{\\mathrm{d}\\vec v}{\\mathrm{d}t} = 2A_x\\,\\vec i + 2A_y\\,\\vec j = (${fr(e.acceleration.x, 3)}\\ ;\\ ${fr(e.acceleration.y, 3)})\\ \\text{m/s}^2`} />
            <Tex bloc expr={`v = \\sqrt{v_x^2+v_y^2} = ${fr(e.v, 3)}\\ \\text{m/s}\\qquad a = \\sqrt{a_x^2+a_y^2} = ${fr(e.a, 3)}\\ \\text{m/s}^2`} />
            <p className="text-sm text-fh-ardoise">Exemple de référence : x = 3t, y = t² ; à t = 2 s, position (6 ; 4) m, vitesse (3 ; 4) m/s de norme 5 m/s, accélération (0 ; 2) m/s², trajectoire y = x²/9. Le calcul est fait directement à partir des six coefficients (aucune expression saisie n&apos;est interprétée).</p>
          </div>
        </Panneau>
      )}
      <QuizCin id="vecteurs" />
    </div>
  );
}

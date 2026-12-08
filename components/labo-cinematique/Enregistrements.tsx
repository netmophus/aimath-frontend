"use client";

import { useId, useMemo, useState } from "react";

import { accelerationTroisPoints, accelerationVitessesCentrees, ecartVecteurs, fr, norme, positionsChrono, vitesseCentree, type Vec } from "@/lib/cinematique";
import { EXEMPLES_ENREG, genererDefi, mouvementEnreg, type DefiEnreg, type ParamsEnreg } from "@/lib/cinematiqueTc";
import Chronophoto from "./Chronophoto";
import QuizCin from "./QuizCin";
import { Bouton, CI, Curseur, Etiquette, FlechePx, Panneau, Pastille, PlanPhysique, Tex, cadreOrthonorme } from "./ui";

type Section = "explorer" | "exemples" | "entrainement";
const vec = (v: Vec, d = 3) => `(${fr(v.x, d)} ; ${fr(v.y, d)})`;
const AVERTISSEMENT = "Les enregistrements sont des données simulées à partir d'équations horaires exactes, et non des mesures expérimentales réelles.";

function TableauPositions({ P, tau, i }: { P: Vec[]; tau: number; i?: number }) {
  return (
    <div className="w-0 min-w-full overflow-x-auto">
      <table className="min-w-[22rem] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs font-bold text-[#102A66]"><th className="py-1 pr-3">Position</th><th className="py-1 pr-3">Date (s)</th><th className="py-1 pr-3">x (m)</th><th className="py-1">y (m)</th></tr>
        </thead>
        <tbody>
          {P.map((q, k) => (
            <tr key={k} className={`border-t border-[#dbe7ff] ${k === i ? "bg-sky-50 font-semibold" : ""}`}>
              <td className="py-1 pr-3">M{k}</td><td className="py-1 pr-3">{fr(k * tau, 3)}</td><td className="py-1 pr-3">{fr(q.x, 3)}</td><td className="py-1">{fr(q.y, 3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PlanEnreg({ P, i, v, aff, k }: { P: Vec[]; i: number; v: Vec | null; aff: string; k: number }) {
  const bornes = cadreOrthonorme([...P, ...(v ? [{ x: P[i].x + k * v.x, y: P[i].y + k * v.y }] : [])], { marge: 0.2, minimum: 2 });
  return (
    <PlanPhysique bornes={bornes} etiquette={aff}>
      {(o) => (
        <g>
          {P.map((q, j) => (
            <g key={j}>
              <circle cx={o.X(q.x)} cy={o.Y(q.y)} r={j === i ? 6 : 4} fill={j === i ? CI.alerte : CI.position} />
              <Etiquette x={o.X(q.x) + 7} y={o.Y(q.y) - 7} couleur="#334155" taille={11}>M{j}</Etiquette>
            </g>
          ))}
          {v && (
            <g>
              <FlechePx x1={o.X(P[i].x)} y1={o.Y(P[i].y)} x2={o.X(P[i].x + k * v.x)} y2={o.Y(P[i].y + k * v.y)} couleur={CI.vitesse} epaisseur={3.4} />
              <Etiquette x={o.X(P[i].x + k * v.x) + 6} y={o.Y(P[i].y + k * v.y) + 16} couleur={CI.vitesse}>v estimée</Etiquette>
            </g>
          )}
        </g>
      )}
    </PlanPhysique>
  );
}

/** Exemples de la consigne : rectiligne (τ = 0,5 s) et circulaire (R = 2 m, τ = 0,25 s), trois estimations comparées aux valeurs exactes. */
function Exemples() {
  const [cas, setCas] = useState<"rectiligne" | "circulaire">("circulaire");
  const ex = EXEMPLES_ENREG[cas];
  const [tau, setTau] = useState(ex.tau);
  const choisir = (c: "rectiligne" | "circulaire") => {
    setCas(c);
    setTau(EXEMPLES_ENREG[c].tau);
  };
  const m = mouvementEnreg(ex.params);
  // Le circulaire garde les angles −90°…90° quand τ change : ω τ varie ; M0 est la position centrale (indice 2) pour cet exemple.
  const P = positionsChrono(m, tau, ex.n);
  const i = ex.i;
  const ti = i * tau;
  const vEst = vitesseCentree(P, i, tau);
  const aV = accelerationVitessesCentrees(P, i, tau);
  const a3 = accelerationTroisPoints(P, i, tau);
  const vEx = m.vitesse(ti);
  const aEx = m.acceleration(ti);
  const lignes: Array<{ nom: string; est: Vec | null; ex: Vec; u: string }> = [
    { nom: "Vitesse en Mᵢ : Mᵢ₋₁Mᵢ₊₁ / 2τ", est: vEst, ex: vEx, u: "m/s" },
    { nom: "Accélération à partir des vitesses voisines : (vᵢ₊₁ − vᵢ₋₁)/2τ", est: aV, ex: aEx, u: "m/s²" },
    { nom: "Accélération par différence seconde : (rᵢ₊₁ − 2rᵢ + rᵢ₋₁)/τ²", est: a3, ex: aEx, u: "m/s²" },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Panneau titre="Exemple traité">
        <div role="radiogroup" aria-label="Exemple" className="flex flex-wrap gap-2">
          <Pastille actif={cas === "rectiligne"} onClick={() => choisir("rectiligne")}>Rectiligne (x = 2t + 2t²)</Pastille>
          <Pastille actif={cas === "circulaire"} onClick={() => choisir("circulaire")}>Circulaire (R = 2 m)</Pastille>
        </div>
        <Curseur etiquette="Intervalle de temps τ" valeur={tau} min={0.05} max={cas === "rectiligne" ? 1 : 0.5} pas={0.05} onChange={setTau} unite="s" />
        <p className="text-xs text-fh-ardoise/80">{AVERTISSEMENT} Positions étudiées : M₀ à M₄ ; point étudié : M{i} (t = {fr(ti, 3)} s).{cas === "circulaire" ? " Ici ω = π rad/s : en changeant τ, les angles ne sont plus −90°, −45°, 0°, 45°, 90°." : ""}</p>
        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <TableauPositions P={P} tau={tau} i={i} />
          <PlanEnreg P={P} i={i} v={vEst} aff={`Positions enregistrées du mobile et vitesse estimée en M${i}`} k={0.12 * (tau > 0 ? 1 : 1)} />
        </div>
        <p className="text-xs text-fh-ardoise/70">Échelle : les graduations du repère sont en mètres ; la flèche verte (vitesse estimée, en m/s) a son échelle propre.</p>
      </Panneau>
      <Panneau titre="Valeurs estimées et valeurs exactes du modèle" ton="resultat">
        <div className="w-0 min-w-full overflow-x-auto">
          <table className="min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs font-bold text-[#102A66]"><th className="py-1 pr-3">Grandeur</th><th className="py-1 pr-3">Estimée</th><th className="py-1 pr-3">Exacte</th><th className="py-1 pr-3">Écart absolu</th><th className="py-1">Écart relatif</th></tr>
            </thead>
            <tbody>
              {lignes.map((l) => {
                const e = l.est ? ecartVecteurs(l.est, l.ex) : null;
                return (
                  <tr key={l.nom} className="border-t border-[#dbe7ff] align-top">
                    <th scope="row" className="py-1.5 pr-3 text-left font-semibold text-[#102A66]">{l.nom}</th>
                    <td className="py-1.5 pr-3">{l.est ? `${vec(l.est)} ${l.u}` : "indisponible"}</td>
                    <td className="py-1.5 pr-3">{vec(l.ex)} {l.u}</td>
                    <td className="py-1.5 pr-3">{e ? fr(e.absolu, 4) : "—"}</td>
                    <td className="py-1.5">{e ? (e.relatif === null ? "non défini" : `${fr(e.relatif * 100, 3)} %`) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {vEst && aV && a3 && (
          <p className="text-sm text-fh-ardoise">
            Normes estimées : v ≈ {fr(norme(vEst), 3)} m/s ; a ≈ {fr(norme(aV), 3)} m/s² (vitesses voisines) et {fr(norme(a3), 3)} m/s² (différence seconde). Les deux méthodes ne donnent pas toujours le même résultat ; ce sont des estimations, à ne pas confondre avec les valeurs exactes du modèle.
          </p>
        )}
        {cas === "circulaire" && Math.abs(tau - 0.25) < 1e-9 && (
          <Tex bloc expr={`\\vec v_0 \\approx 4\\sqrt2\\,\\vec j,\\quad \\vec a_0 \\approx -16\\,\\vec i,\\quad \\vec a_0^{\\,(2)} \\approx 32(\\sqrt2-2)\\,\\vec i\\ (18{,}745\\ \\text{m/s}^2)\\qquad v = 2\\pi,\\ a_N = 2\\pi^2`} />
        )}
        {cas === "rectiligne" && Math.abs(tau - 0.5) < 1e-9 && <Tex bloc expr={`v_1 = 4,\\ v_2 = 6,\\ v_3 = 8\\ \\text{m/s}\\qquad a_2 = \\dfrac{x_3-2x_2+x_1}{\\tau^2} = 4\\ \\text{m/s}^2`} />}
        <p className="text-xs text-fh-ardoise/80">Diminue τ : dans ce modèle sans erreur de mesure, les estimations se rapprochent des valeurs exactes.</p>
      </Panneau>
    </div>
  );
}

function Ligne({ visible, bon, children }: { visible: boolean; bon: boolean; children: string }) {
  if (!visible) return null;
  return (
    <span role="status" className={`text-sm font-semibold ${bon ? "text-emerald-700" : "text-amber-800"}`}>
      {bon ? "✓ " : "✗ "}
      {children}
    </span>
  );
}

function ChampNum({ etiquette, valeur, onChange, unite }: { etiquette: string; valeur: string; onChange: (v: string) => void; unite?: string }) {
  const id = useId();
  return (
    <div className="flex min-w-[8rem] flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-fh-ardoise/80">{etiquette}{unite ? ` (${unite})` : ""}</label>
      <input id={id} inputMode="decimal" value={valeur} onChange={(e) => onChange(e.target.value)} className="min-h-11 rounded-lg border border-[#c9d8f5] bg-white px-3 text-sm" />
    </div>
  );
}
const num = (s: string) => Number(s.replace(",", ".").trim());
const TYPES: Array<[ParamsEnreg["type"], string]> = [["mru", "MRU"], ["accelere", "MRUV accéléré"], ["retarde", "MRUV retardé"], ["mcu", "MCU"]];

/** Mode entraînement : nouvel enregistrement simulé, quatre questions, vérification, indice, correction. */
function Entrainement() {
  const [graine, setGraine] = useState(11);
  const defi: DefiEnreg = useMemo(() => genererDefi(graine), [graine]);
  const m = useMemo(() => mouvementEnreg(defi.params), [defi]);
  const P = useMemo(() => positionsChrono(m, defi.tau, defi.n), [m, defi]);
  const i = defi.i;
  const vRef = vitesseCentree(P, i, defi.tau)!;
  const aRef = accelerationVitessesCentrees(P, i, defi.tau)!;
  const tendance: "augmente" | "diminue" | "constante" = defi.vraiType === "accelere" ? "augmente" : defi.vraiType === "retarde" ? "diminue" : "constante";
  const [type, setType] = useState<string | null>(null);
  const [vx, setVx] = useState("");
  const [vy, setVy] = useState("");
  const [an, setAn] = useState("");
  const [interp, setInterp] = useState<string | null>(null);
  const [verifie, setVerifie] = useState(false);
  const [indice, setIndice] = useState(false);
  const [correction, setCorrection] = useState(false);
  const nouveau = () => {
    setGraine((g) => g + 1);
    setType(null); setVx(""); setVy(""); setAn(""); setInterp(null); setVerifie(false); setIndice(false); setCorrection(false);
  };
  const proche = (saisi: string, ref: number) => saisi.trim() !== "" && Number.isFinite(num(saisi)) && Math.abs(num(saisi) - ref) <= 0.05 * Math.max(Math.abs(ref), 1);
  const ok = {
    type: type === defi.vraiType,
    v: proche(vx, vRef.x) && proche(vy, vRef.y),
    a: proche(an, norme(aRef)),
    interp: interp === tendance,
  };
  const score = Object.values(ok).filter(Boolean).length;
  return (
    <Panneau titre="Entraînement : analyse un nouvel enregistrement">
      <p className="text-xs text-fh-ardoise/80">{AVERTISSEMENT} Intervalle de temps τ = {fr(defi.tau, 2)} s ; point étudié M{i} (t = {fr(i * defi.tau, 2)} s).</p>
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <TableauPositions P={P} tau={defi.tau} i={i} />
        <PlanEnreg P={P} i={i} v={correction ? vRef : null} aff="Positions enregistrées à analyser" k={0.5 * defi.tau / 1} />
      </div>
      <fieldset className="flex flex-col gap-2 border-0 p-0">
        <legend className="text-sm font-bold text-[#102A66]">1. Quel mouvement est compatible avec ces observations ?</legend>
        <div className="flex flex-wrap gap-2">{TYPES.map(([id, lib]) => <Pastille key={id} actif={type === id} onClick={() => setType(id)}>{lib}</Pastille>)}</div>
        <Ligne visible={verifie} bon={ok.type}>{ok.type ? "Bonne identification." : "Ce n'est pas le mouvement attendu."}</Ligne>
      </fieldset>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-sm font-bold text-[#102A66]">2. Estime la vitesse en M{i} : v ≈ M{i - 1}M{i + 1} / (2τ).</p>
        <div className="flex flex-wrap gap-3"><ChampNum etiquette="vₓ" unite="m/s" valeur={vx} onChange={setVx} /><ChampNum etiquette="vᵧ" unite="m/s" valeur={vy} onChange={setVy} /></div>
        <Ligne visible={verifie} bon={ok.v}>{ok.v ? "Vitesse correcte (à 5 % près)." : "Vitesse à revoir : vérifie la durée 2τ et le vecteur déplacement."}</Ligne>
      </div>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-sm font-bold text-[#102A66]">3. Détermine la norme de l&apos;accélération en M{i} : a ≈ (v{i + 1} − v{i - 1}) / (2τ), avec les vitesses voisines estimées de la même façon.</p>
        <div className="flex flex-wrap gap-3"><ChampNum etiquette="a" unite="m/s²" valeur={an} onChange={setAn} /></div>
        <Ligne visible={verifie} bon={ok.a}>{ok.a ? "Accélération correcte (à 5 % près)." : "Accélération à revoir : construis Δv⃗ = v⃗₍ᵢ₊₁₎ − v⃗₍ᵢ₋₁₎."}</Ligne>
      </div>
      <fieldset className="flex flex-col gap-2 border-0 p-0">
        <legend className="text-sm font-bold text-[#102A66]">4. Interprète : que devient la norme de la vitesse ?</legend>
        <div className="flex flex-wrap gap-2">{(["augmente", "diminue", "constante"] as const).map((x) => <Pastille key={x} actif={interp === x} onClick={() => setInterp(x)}>{x === "augmente" ? "Elle augmente" : x === "diminue" ? "Elle diminue" : "Elle reste constante"}</Pastille>)}</div>
        <Ligne visible={verifie} bon={ok.interp}>{ok.interp ? "Interprétation correcte." : "Regarde l'évolution des distances entre positions successives."}</Ligne>
      </fieldset>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton variante="plein" onClick={() => setVerifie(true)}>Vérifier</Bouton>
        <Bouton onClick={() => setIndice((x) => !x)}>Indice</Bouton>
        <Bouton onClick={() => { setCorrection(true); setVerifie(true); }}>Voir la correction</Bouton>
        <Bouton onClick={nouveau}>Nouveau défi</Bouton>
      </div>
      {verifie && <p role="status" className="m-0 text-sm font-bold text-[#102A66]">{score} réponse{score > 1 ? "s" : ""} correcte{score > 1 ? "s" : ""} sur 4.</p>}
      {indice && <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">Indice : compare les distances entre positions successives (égales : MRU ; qui augmentent ou diminuent : MRUV ; trajectoire en arc de cercle : MCU), puis utilise 2τ pour la vitesse et l&apos;écart entre deux vitesses voisines pour l&apos;accélération.</p>}
      {correction && (
        <div className="flex flex-col gap-1 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm text-fh-ardoise">
          <p className="m-0 font-bold text-[#102A66]">Correction</p>
          <p className="m-0">Mouvement : {TYPES.find((x) => x[0] === defi.vraiType)![1]}. v⃗{i} ≈ {vec(vRef)} m/s (durée 2τ = {fr(2 * defi.tau, 2)} s). a ≈ {fr(norme(aRef), 3)} m/s² ; a⃗ ≈ {vec(aRef)} m/s². La norme de la vitesse {tendance === "constante" ? "reste constante (mais sa direction change : accélération normale non nulle)" : tendance}. Ce sont des estimations d&apos;un enregistrement simulé.</p>
        </div>
      )}
    </Panneau>
  );
}

/** Laboratoire de chronophotographie : explorer, exemples chiffrés, entraînement. */
export default function Enregistrements() {
  const [section, setSection] = useState<Section>("explorer");
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div role="radiogroup" aria-label="Activité" className="flex flex-wrap gap-2">
        <Pastille actif={section === "explorer"} onClick={() => setSection("explorer")}>Explorer</Pastille>
        <Pastille actif={section === "exemples"} onClick={() => setSection("exemples")}>Exemples chiffrés</Pastille>
        <Pastille actif={section === "entrainement"} onClick={() => setSection("entrainement")}>Entraînement</Pastille>
      </div>
      {section === "explorer" && (
        <>
          <p className="m-0 text-xs text-fh-ardoise/80">{AVERTISSEMENT}</p>
          <Chronophoto />
        </>
      )}
      {section === "exemples" && <Exemples />}
      {section === "entrainement" && <Entrainement />}
      <QuizCin id="enregistrements" />
    </div>
  );
}

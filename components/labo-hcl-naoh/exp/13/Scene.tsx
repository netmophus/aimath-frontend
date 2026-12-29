"use client";

import { fr, sci, SOLUTES_INFO } from "@/lib/hclNaoh/moteur";
import { Avertissement, Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { EchellePH } from "../../commun";
import { FACTEURS, FIOLES, LIBELLE_NIVEAU, PIPETTES, calcul13, pct, DEFAUT, type E13 } from "./calcul";

export { DEFAUT };
export type { E13 };

/** Contour du liquide de la fiole jusqu'à l'ordonnée y (schéma). */
const liquide = (y: number): string => {
  const xl = y <= 180 ? 375 : 375 - (y - 180) * (37 / 96);
  const xr = y <= 180 ? 405 : 405 + (y - 180) * (39 / 96);
  const bas = y < 276 ? "L444 276 " : "";
  return `M${xl} ${y} H${xr} ${bas}Q450 296 430 296 H352 Q332 296 338 276 Z`;
};

const FOND = "#EFF6FF";
const ENCRE = "#102A66";

/** Scène : bécher de solution mère, pipette jaugée, fiole jaugée, pissette et lecture agrandie du trait de jauge (schéma non à l'échelle). */
export function Scene({ e }: { e: E13 }) {
  const c = calcul13(e);
  const nom = SOLUTES_INFO[e.sol].texte;
  const fiole = e.fiole;
  const BAS = 296, TRAIT = 100, HAUT = 70;
  const f = fiole > 0 && c.Vfinal > 0 ? c.Vfinal / fiole : 0;
  const yNiv = f <= 0 ? BAS : Math.max(HAUT, BAS - f * (BAS - TRAIT));
  const decal = fiole > 0 && c.Vfinal > 0 ? Math.max(-36, Math.min(36, ((c.Vfinal - fiole) / fiole) * 600)) : 0;
  const pipPleine = e.pip > 0 && !e.transfere;
  const titreC1 = c.erreur ? "concentration non valide" : `${sci(c.C1, 2)} mol·L⁻¹`;
  const desc = c.erreur
    ? `Données à corriger : ${c.erreur}`
    : `Solution mère de ${nom} à ${titreC1}. Pipette : ${e.pip > 0 ? `${fr(e.pip, 1)} mL` : "non choisie"}. Fiole : ${fiole > 0 ? `${fiole} mL` : "non choisie"}. ${e.transfere ? "Solution mère transférée dans la fiole." : "Rien n'est encore transféré."} Eau ajoutée : ${fr(e.eau, 1)} mL ; volume dans la fiole : ${fr(c.Vfinal, 1)} mL, ${LIBELLE_NIVEAU[c.niveau]}.${c.C2reel !== null ? ` Concentration obtenue : ${sci(c.C2reel, 2)} mol·L⁻¹.` : ""}`;
  return (
    <svg viewBox="0 0 600 390" width="100%" role="img" style={{ height: "auto", background: FOND, borderRadius: 12 }}>
      <title>Laboratoire virtuel de dilution</title>
      <desc>{desc}</desc>
      <defs>
        <pattern id="e13-hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#E0F2FE" /><line x1="0" y1="0" x2="0" y2="8" stroke="#0369A1" strokeWidth="2" /></pattern>
      </defs>
      {/* Bécher de solution mère */}
      <path d="M30 150 V300 H140 V150" fill="none" stroke={ENCRE} strokeWidth={2.5} />
      <rect x={32} y={185} width={106} height={113} fill="url(#e13-hach)" />
      <rect x={42} y={222} width={86} height={34} fill="#fff" stroke={ENCRE} />
      <text x={85} y={236} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{nom}</text>
      <text x={85} y={251} textAnchor="middle" fontSize={11} fill={ENCRE}>{titreC1}</text>
      <text x={85} y={322} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>1. Solution mère</text>
      <text x={85} y={338} textAnchor="middle" fontSize={11} fill={ENCRE}>(bécher étiqueté)</text>
      {/* Pipette jaugée + propipette */}
      {e.pip > 0 ? (
        <g>
          <rect x={206} y={46} width={20} height={20} rx={8} fill="#fff" stroke={ENCRE} strokeWidth={2} />
          <text x={216} y={60} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>P</text>
          <path d="M210 66 V104 Q202 116 202 136 Q202 156 210 168 V250 L216 266 L222 250 V168 Q230 156 230 136 Q230 116 222 104 V66" fill="#fff" stroke={ENCRE} strokeWidth={2} />
          {pipPleine && <path d="M212 128 Q206 140 206 148 Q206 160 212 170 V248 L216 260 L220 248 V170 Q226 160 226 148 Q226 140 220 128 Z" fill="url(#e13-hach)" />}
          <line x1={207} x2={225} y1={104} y2={104} stroke={ENCRE} strokeWidth={2} />
          <text x={216} y={286} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>{`Pipette ${fr(e.pip, 1)} mL`}</text>
          <text x={216} y={302} textAnchor="middle" fontSize={11} fill={ENCRE}>{e.transfere ? "(vidée)" : "(trait de jauge)"}</text>
        </g>
      ) : (
        <g>
          <path d="M210 66 V250 L216 266 L222 250 V66" fill="none" stroke="#64748B" strokeWidth={2} strokeDasharray="5 4" />
          <text x={216} y={286} textAnchor="middle" fontSize={11} fill={ENCRE}>pipette à choisir</text>
        </g>
      )}
      {/* Fiole jaugée */}
      <path d="M375 70 V180 L338 276 Q332 296 352 296 H430 Q450 296 444 276 L405 180 V70" fill="#fff" fillOpacity={0.6} stroke={ENCRE} strokeWidth={2.5} />
      {c.Vfinal > 0 && fiole > 0 && <path d={liquide(yNiv)} fill="url(#e13-hach)" stroke="none" />}
      {fiole > 0 && (
        <g>
          <line x1={368} x2={412} y1={TRAIT} y2={TRAIT} stroke="#B91C1C" strokeWidth={3} />
          <text x={420} y={TRAIT + 4} fontSize={11} fontWeight={700} fill={ENCRE}>trait de jauge</text>
        </g>
      )}
      <text x={390} y={322} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>{fiole > 0 ? `Fiole jaugée ${fiole} mL` : "Fiole à choisir"}</text>
      <text x={390} y={338} textAnchor="middle" fontSize={11} fill={ENCRE}>{`volume : ${fr(c.Vfinal, 1)} mL`}</text>
      {/* Pissette */}
      <path d="M520 62 Q520 50 532 50 H548 Q560 50 560 62 V150 Q560 160 548 160 H532 Q520 160 520 150 Z" fill="#fff" stroke={ENCRE} strokeWidth={2} />
      <rect x={522} y={90} width={36} height={68} fill="url(#e13-hach)" />
      <path d="M520 72 H500 Q486 72 478 58 L470 44" fill="none" stroke={ENCRE} strokeWidth={3} />
      <text x={540} y={182} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>Pissette</text>
      <text x={540} y={196} textAnchor="middle" fontSize={11} fill={ENCRE}>eau distillée</text>
      {/* Lecture du trait */}
      <rect x={470} y={216} width={122} height={122} fill="#fff" stroke={ENCRE} />
      <text x={531} y={232} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>Lecture du trait</text>
      <line x1={480} x2={582} y1={277} y2={277} stroke="#B91C1C" strokeWidth={3} />
      {c.Vfinal > 0 && fiole > 0 && (
        <g>
          <rect x={480} y={277 - decal} width={102} height={Math.max(0, 336 - (277 - decal))} fill="url(#e13-hach)" />
          <path d={`M480 ${277 - decal - 3} Q531 ${277 - decal + 7} 582 ${277 - decal - 3}`} fill="none" stroke={ENCRE} strokeWidth={2} />
        </g>
      )}
      <text x={531} y={252} textAnchor="middle" fontSize={11} fill={ENCRE}>{c.niveau === "trait" ? "sur le trait" : c.niveau === "dessus" ? "au-dessus" : c.niveau === "sous" ? "en dessous" : "vide"}</text>
      {/* Étiquettes de la fille */}
      <rect x={300} y={346} width={180} height={34} rx={4} fill="#fff" stroke={ENCRE} />
      <text x={390} y={361} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{`Étiquette : ${nom}`}</text>
      <text x={390} y={375} textAnchor="middle" fontSize={11} fill={ENCRE}>{c.C2reel !== null ? `${sci(c.C2reel, 2)} mol·L⁻¹` : `visée : ${c.erreur ? "—" : sci(c.C2vise, 2) + " mol·L⁻¹"}`}</text>
    </svg>
  );
}

const ETAPES = [
  "Identifier les données",
  "Calculer le volume à prélever",
  "Choisir la verrerie",
  "Manipulation virtuelle",
  "Lire le trait de jauge",
  "Valider le volume final",
  "Calculer la concentration obtenue",
  "Analyser les erreurs",
];

/** Avancement des huit étapes de la mission (case cochée = condition remplie). */
export function avancement13(e: E13): boolean[] {
  const c = calcul13(e);
  return [
    !c.erreur,
    !c.erreur && c.pipetteExiste,
    c.pipetteOk && c.fioleOk,
    e.transfere && e.eau > 0,
    c.niveau !== "vide",
    c.niveau === "trait",
    c.C2reel !== null,
    c.ecart !== null && Math.abs(c.ecart) < 0.005,
  ];
}

export function Controles({ e, set, interactif }: { e: E13; set: (p: Partial<E13>) => void; interactif: boolean }) {
  const c = calcul13(e);
  const av = avancement13(e);
  const pasEau = e.fiole >= 500 ? 1 : 0.5;
  const maxEau = e.fiole > 0 ? e.fiole * 1.1 : 100;
  const bouton = (v: number, cle: "pip" | "fiole", unite = "mL") => (
    <Btn key={v} pressed={e[cle] === v} disabled={!interactif} onClick={() => set(cle === "pip" ? { pip: e.pip === v ? 0 : v, transfere: false } : { fiole: e.fiole === v ? 0 : v })}>
      {`${v} ${unite}`}
    </Btn>
  );
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm text-fh-ardoise">Laboratoire virtuel : toute manipulation réelle d&apos;acide ou de base est réservée à l&apos;enseignant, avec les procédures de sécurité du laboratoire.</p>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" disabled={!interactif}>
        <legend className="text-sm font-semibold text-[#102A66]">1. Données de la mission</legend>
        <div className="flex flex-wrap gap-2">
          <Btn pressed={e.sol === "HCl"} disabled={!interactif} onClick={() => set({ sol: "HCl" })}>HCl</Btn>
          <Btn pressed={e.sol === "NaOH"} disabled={!interactif} onClick={() => set({ sol: "NaOH" })}>NaOH</Btn>
        </div>
        <ChampNombre etiquette="Concentration de la solution mère" valeur={e.C1txt} onChange={(b) => set({ C1txt: b })} unite="mol·L⁻¹" strictementPositif disabled={!interactif} invite="Ex. 0,1 ou 5e-2" />
        <label className="flex flex-col gap-1 text-sm font-semibold text-[#102A66]">
          Facteur de dilution F
          <select value={e.F} disabled={!interactif} onChange={(ev) => set({ F: Number(ev.target.value), transfere: false, eau: 0 })} className="min-h-12 rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]">
            {FACTEURS.map((x) => <option key={x} value={x}>{`F = ${x}`}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-[#102A66]">
          Volume de solution fille souhaité
          <select value={e.V2} disabled={!interactif} onChange={(ev) => set({ V2: Number(ev.target.value), transfere: false, eau: 0 })} className="min-h-12 rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]">
            {FIOLES.map((x) => <option key={x} value={x}>{`${x} mL`}</option>)}
          </select>
        </label>
      </fieldset>
      {c.erreur && <p role="alert" className="m-0 text-sm font-medium text-rose-700">{c.erreur}</p>}
      {!c.erreur && (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[#102A66]">3. Pipette jaugée (prélèvement)</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la pipette jaugée">{PIPETTES.map((v) => bouton(v, "pip"))}</div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[#102A66]">3. Fiole jaugée (solution fille)</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la fiole jaugée">{FIOLES.map((v) => bouton(v, "fiole"))}</div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[#102A66]">4. Manipulation virtuelle</span>
            <div className="flex flex-wrap gap-2">
              <Btn disabled={!interactif || e.pip === 0 || e.fiole === 0} pressed={e.transfere} onClick={() => set({ transfere: !e.transfere })}>
                {e.transfere ? "Annuler le transfert" : "Transférer la solution mère"}
              </Btn>
              <Btn disabled={!interactif || e.fiole === 0} onClick={() => set({ eau: Math.max(0, Number((e.fiole - (e.transfere ? e.pip : 0)).toFixed(3))) })}>Compléter jusqu&apos;au trait</Btn>
              <Btn disabled={!interactif || e.fiole === 0} onClick={() => set({ eau: 0, transfere: false })}>Vider la fiole</Btn>
            </div>
            <CurseurNombre etiquette="Eau distillée ajoutée (pissette)" valeur={e.eau} onChange={(v) => set({ eau: v })} min={0} max={maxEau} pas={pasEau} unite="mL" decimales={1} disabled={!interactif || e.fiole === 0} />
            <div className="flex flex-wrap gap-2">
              <Btn disabled={!interactif || e.fiole === 0} onClick={() => set({ eau: Math.min(maxEau, Number((e.eau + 0.5).toFixed(3))) })}>+ 0,5 mL</Btn>
              <Btn disabled={!interactif || e.fiole === 0} onClick={() => set({ eau: Math.max(0, Number((e.eau - 0.5).toFixed(3))) })}>− 0,5 mL</Btn>
            </div>
          </div>
          <ol aria-label="Avancement de la mission" className="m-0 grid list-none gap-1 p-0 text-sm text-[#102A66]">
            {ETAPES.map((t, i) => (
              <li key={t} className="flex items-start gap-2">
                <span aria-hidden="true" className="font-bold">{av[i] ? "✔" : "○"}</span>
                <span>{`${i + 1}. ${t}`}<span className="sr-only">{av[i] ? " : fait" : " : à faire"}</span></span>
              </li>
            ))}
          </ol>
          <ResultatsTable
            titre="Calculs de la mission"
            lignes={[
              { grandeur: "$V_1=\\dfrac{V_2}{F}$", valeur: `${fr(c.V1, 2)}`, unite: "mL" },
              { grandeur: "$C_2$ visée $=\\dfrac{C_1}{F}$", valeur: `$${texte(c.C2vise)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
              { grandeur: "$\\mathrm{pH}$ de la mère → visé", valeur: `${fr(c.pH1, 2)} → ${fr(c.pH2vise, 2)}` },
              { grandeur: "Volume dans la fiole", valeur: fr(c.Vfinal, 1), unite: "mL" },
              { grandeur: "Lecture", valeur: LIBELLE_NIVEAU[c.niveau] },
              { grandeur: "$C_2$ obtenue", valeur: c.C2reel === null ? "à calculer" : `$${texte(c.C2reel)}$`, unite: c.C2reel === null ? undefined : "$\\mathrm{mol\\cdot L^{-1}}$" },
              { grandeur: "Écart avec la valeur visée", valeur: c.ecart === null ? "—" : pct(c.ecart) },
            ]}
          />
          <p aria-live="polite" className="m-0 text-sm text-[#102A66]">
            <Riche texte={diagnostic13(e)} />
          </p>
          {c.horsDomaine && <Avertissement texte="Une des concentrations sort du domaine du programme ($10^{-6}$ à $10^{-1}\ \mathrm{mol\cdot L^{-1}}$) : la relation du pH n'est plus garantie." />}
          {c.pH2reel !== null && <EchellePH pH={c.pH2reel} neutre={7} etiquette="pH de la solution fille" />}
          <p className="m-0 text-xs text-fh-ardoise">Schéma non à l&apos;échelle ; les volumes sont supposés additifs (eau + solution mère). Simulation à l&apos;état idéal.</p>
        </>
      )}
    </div>
  );
}

const texte = (x: number): string => {
  if (!Number.isFinite(x) || x <= 0) return "—";
  const [m, ex] = x.toExponential(2).split("e");
  return `${m.replace(".", "{,}")}\\times10^{${Number(ex)}}`;
};

/** Message d'analyse des erreurs affiché sous le tableau (texte avec formules). */
export function diagnostic13(e: E13): string {
  const c = calcul13(e);
  if (c.erreur) return c.erreur;
  if (e.pip === 0 || e.fiole === 0) return "Choisis la pipette jaugée et la fiole jaugée.";
  if (!c.pipetteExiste) return `Le volume à prélever vaut ${fr(c.V1, 2)} mL : aucune pipette jaugée du laboratoire n'a ce volume. Change F ou le volume souhaité.`;
  const msgs: string[] = [];
  if (!c.pipetteOk) msgs.push(`La pipette de ${fr(e.pip, 1)} mL ne correspond pas au volume à prélever (${fr(c.V1, 2)} mL).`);
  if (!c.fioleOk) msgs.push(`La fiole de ${e.fiole} mL ne donne pas ${e.V2} mL de solution fille.`);
  if (!e.transfere) msgs.push("Transfère la solution mère dans la fiole, puis ajoute l'eau.");
  else if (c.niveau === "sous") msgs.push("Le trait de jauge n'est pas atteint : la solution est trop concentrée.");
  else if (c.niveau === "dessus") msgs.push("Le trait de jauge est dépassé : la solution est trop diluée et la préparation est à refaire.");
  else if (c.niveau === "trait" && c.pipetteOk && c.fioleOk) msgs.push("Dilution réussie : le volume final est celui du trait de jauge.");
  return msgs.join(" ");
}

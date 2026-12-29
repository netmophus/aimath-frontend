"use client";

import { fr, sci } from "@/lib/hclNaoh/moteur";
import { Avertissement, Btn, ChampNombre, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { EchellePH } from "../../commun";
import { DEFAUT, FIOLES14, calcul14, pct14, texteMasse, type E14 } from "./calcul";

export { DEFAUT };
export type { E14 };

/** Contour du liquide de la fiole jusqu'à l'ordonnée y (schéma). */
const liquide = (y: number): string => {
  const xl = y <= 150 ? 505 : 505 - (y - 150) * 0.357;
  const xr = y <= 150 ? 535 : 535 + (y - 150) * 0.357;
  return `M${xl} ${y} H${xr} L585 290 Q592 318 562 318 H478 Q448 318 455 290 Z`;
};

const ENCRE = "#102A66";

/** Positions fixes des ions dispersés dans la fiole (schéma symbolique : le nombre de particules dessinées n'est pas le nombre réel). */
const DISPERSES: Array<[number, number, "Na" | "OH"]> = [
  [478, 250, "Na"], [512, 228, "OH"], [545, 262, "Na"], [498, 276, "OH"], [530, 245, "Na"], [466, 270, "OH"],
  [548, 232, "OH"], [492, 212, "Na"], [520, 270, "OH"], [470, 236, "Na"],
];

export function Scene({ e }: { e: E14 }) {
  const c = calcul14(e);
  const lm = lireNombre(e.mtxt, { min: 0 });
  const masse = lm.ok ? c.mLue : 0;
  const pastilles = Math.min(6, Math.ceil(masse / 0.1));
  const nbIons = e.dissous && c.CReel !== null ? "oui" : "non";
  const desc = c.erreur
    ? `Données à corriger : ${c.erreur}`
    : `Balance virtuelle : ${texteMasse(masse)} g lus ; masse théorique ${texteMasse(c.mTheo)} g pour ${sci(c.C, 2)} mol·L⁻¹ dans ${e.V} mL. ${e.dissous ? `Solide dissous et volume complété au trait : ions Na⁺ et OH⁻ dispersés${c.CReel !== null ? `, concentration obtenue ${sci(c.CReel, 2)} mol·L⁻¹` : ""}.` : "Le solide n'est pas encore dissous."} Ions libérés dessinés : ${nbIons}.`;
  const niveau = e.dissous ? 200 : 255;
  return (
    <svg viewBox="0 0 600 350" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Préparation d&apos;une solution de soude par pesée</title>
      <desc>{desc}</desc>
      <defs>
        <pattern id="e14-hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#E0F2FE" /><line x1="0" y1="0" x2="0" y2="8" stroke="#0369A1" strokeWidth="2" /></pattern>
      </defs>
      {/* Balance */}
      <rect x={20} y={262} width={200} height={50} rx={6} fill="#fff" stroke={ENCRE} strokeWidth={2.5} />
      <rect x={50} y={272} width={140} height={28} fill="#0F172A" />
      <text x={120} y={293} textAnchor="middle" fontSize={20} fontWeight={700} fill="#F8FAFC" fontFamily="monospace">{`${texteMasse(masse)} g`}</text>
      <rect x={60} y={246} width={120} height={8} fill="#CBD5E1" stroke={ENCRE} />
      <path d="M72 246 Q120 222 168 246" fill="#fff" stroke={ENCRE} strokeWidth={2} />
      {Array.from({ length: pastilles }, (_, k) => <ellipse key={k} cx={92 + k * 15} cy={236} rx={6} ry={4} fill="#fff" stroke={ENCRE} strokeWidth={1.5} />)}
      <text x={120} y={332} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Balance (résolution 0,01 g)</text>
      <text x={120} y={346} textAnchor="middle" fontSize={11} fill={ENCRE}>verre de montre : NaOH(s)</text>
      {/* Réseau ionique */}
      <rect x={240} y={14} width={190} height={196} rx={8} fill="#fff" stroke={ENCRE} />
      <text x={335} y={32} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Réseau ionique de NaOH(s)</text>
      {Array.from({ length: 16 }, (_, k) => {
        const i = k % 4, j = Math.floor(k / 4);
        const na = (i + j) % 2 === 0;
        const x = 275 + i * 40, y = 62 + j * 40;
        return na ? (
          <g key={k}><circle cx={x} cy={y} r={14} fill="#E0F2FE" stroke={ENCRE} strokeWidth={2} /><text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>Na⁺</text></g>
        ) : (
          <g key={k}><rect x={x - 15} y={y - 15} width={30} height={30} rx={6} fill="#FFEDD5" stroke={ENCRE} strokeWidth={2} strokeDasharray="4 2" /><text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>OH⁻</text></g>
        );
      })}
      <text x={335} y={204} textAnchor="middle" fontSize={11} fill={ENCRE}>alternance Na⁺ / OH⁻ : pas de molécule NaOH</text>
      {/* Fiole */}
      <path d="M505 40 V150 L455 290 Q448 318 478 318 H562 Q592 318 585 290 L535 150 V40" fill="#fff" fillOpacity={0.6} stroke={ENCRE} strokeWidth={2.5} />
      <path d={liquide(niveau)} fill="url(#e14-hach)" />
      <line x1={498} x2={542} y1={64} y2={64} stroke="#B91C1C" strokeWidth={3} />
      <text x={548} y={68} fontSize={11} fontWeight={700} fill={ENCRE}>trait</text>
      {e.dissous && DISPERSES.map(([x, y, t], k) => (
        <g key={k}>
          {t === "Na" ? <circle cx={x} cy={y + 20} r={9} fill="#E0F2FE" stroke={ENCRE} strokeWidth={1.5} /> : <rect x={x - 9} y={y + 11} width={18} height={18} rx={4} fill="#FFEDD5" stroke={ENCRE} strokeWidth={1.5} strokeDasharray="3 2" />}
          <text x={x} y={y + 24} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{t === "Na" ? "+" : "−"}</text>
        </g>
      ))}
      <text x={520} y={338} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>{`Fiole jaugée ${e.V} mL`}</text>
      <text x={520} y={350} textAnchor="middle" fontSize={11} fill={ENCRE}>{e.dissous ? "ions dispersés (schéma)" : "eau distillée"}</text>
      <path d="M432 112 H500" stroke={ENCRE} strokeWidth={2} markerEnd="url(#e14-fl)" />
      <defs><marker id="e14-fl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={ENCRE} /></marker></defs>
      <text x={466} y={104} textAnchor="middle" fontSize={11} fill={ENCRE}>versement</text>
    </svg>
  );
}

const tex = (x: number): string => {
  if (!Number.isFinite(x) || x <= 0) return "—";
  const [m, ex] = x.toExponential(3).split("e");
  return `${m.replace(/\.?0+$/, "").replace(".", "{,}")}\\times10^{${Number(ex)}}`;
};
const texM = (x: number): string => (Number.isFinite(x) ? fr(x, 3).replace(",", "{,}") : "—");

export function diagnostic14(e: E14): string {
  const c = calcul14(e);
  if (c.erreur) return c.erreur;
  if (c.erreurMasse) return c.erreurMasse;
  if (c.pesee === "vide") return `La masse théorique à peser est ${texteMasse(c.mTheo)} g ; la balance indique ${texteMasse(c.mLue)} g.`;
  const lire = `La balance indique ${texteMasse(c.mLue)} g pour une masse théorique de ${texteMasse(c.mTheo)} g.`;
  if (c.pesee === "conforme") return `${lire} La pesée est conforme (à la résolution de la balance près).`;
  if (c.pesee === "insuffisante") return `${lire} Il manque de la masse : la solution sera moins concentrée que prévu.`;
  return `${lire} La masse est trop grande : la solution sera plus concentrée que prévu.`;
}

export function Controles({ e, set, interactif }: { e: E14; set: (p: Partial<E14>) => void; interactif: boolean }) {
  const c = calcul14(e);
  const lm = lireNombre(e.mtxt, { min: 0 });
  const mCourante = lm.ok ? lm.valeur : 0;
  const ajoute = (d: number) => set({ mtxt: String(Math.max(0, Number((mCourante + d).toFixed(2)))).replace(".", ","), dissous: false });
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm text-fh-ardoise">Laboratoire virtuel : la manipulation réelle d&apos;hydroxyde de sodium (corrosif) est réservée à l&apos;enseignant, avec les procédures de sécurité du laboratoire. Aucune expérience à domicile.</p>
      <ChampNombre etiquette="Concentration souhaitée" valeur={e.Ctxt} onChange={(b) => set({ Ctxt: b, dissous: false })} unite="mol·L⁻¹" strictementPositif disabled={!interactif} invite="Ex. 0,1 ou 5e-2" />
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">Volume final (fiole jaugée)</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la fiole jaugée">
          {FIOLES14.map((v) => <Btn key={v} pressed={e.V === v} disabled={!interactif} onClick={() => set({ V: v, dissous: false })}>{`${v} mL`}</Btn>)}
        </div>
      </div>
      {c.erreur && <p role="alert" className="m-0 text-sm font-medium text-rose-700">{c.erreur}</p>}
      {!c.erreur && (
        <>
          <ChampNombre etiquette="Masse lue sur la balance" valeur={e.mtxt} onChange={(b) => set({ mtxt: b, dissous: false })} unite="g" min={0} disabled={!interactif} invite="Ex. 1,00" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ajuster la masse pesée">
            <Btn disabled={!interactif} onClick={() => set({ mtxt: "0", dissous: false })}>Tarer (0)</Btn>
            <Btn disabled={!interactif} onClick={() => ajoute(1)}>+ 1 g</Btn>
            <Btn disabled={!interactif} onClick={() => ajoute(0.1)}>+ 0,1 g</Btn>
            <Btn disabled={!interactif} onClick={() => ajoute(0.01)}>+ 0,01 g</Btn>
            <Btn disabled={!interactif} onClick={() => ajoute(-0.01)}>− 0,01 g</Btn>
            <Btn disabled={!interactif} onClick={() => ajoute(-0.1)}>− 0,1 g</Btn>
          </div>
          {c.erreurMasse && <p role="alert" className="m-0 text-sm font-medium text-rose-700">{c.erreurMasse}</p>}
          <Btn plein pressed={e.dissous} disabled={!interactif || c.CReel === null} onClick={() => set({ dissous: !e.dissous })}>
            {e.dissous ? "Remettre le solide sur la balance" : "Dissoudre et compléter jusqu'au trait"}
          </Btn>
          <ResultatsTable
            titre="Tableau de calcul"
            lignes={[
              { grandeur: "Volume $V$", valeur: `$${e.V}\\ \\mathrm{mL}=${texM(c.VL)}\\ \\mathrm{L}$` },
              { grandeur: "$n=C\\,V$", valeur: `$${tex(c.n)}$`, unite: "$\\mathrm{mol}$" },
              { grandeur: "$m=n\\,M$ avec $M=40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$", valeur: `$${texM(c.mTheo)}$`, unite: "$\\mathrm{g}$" },
              { grandeur: "Masse lue", valeur: texteMasse(c.mLue), unite: "g" },
              { grandeur: "$C$ obtenue $=\\dfrac{m}{M\\,V}$", valeur: c.CReel === null ? "à calculer" : `$${tex(c.CReel)}$`, unite: c.CReel === null ? undefined : "$\\mathrm{mol\\cdot L^{-1}}$" },
              { grandeur: "Écart avec la valeur souhaitée", valeur: c.ecart === null ? "—" : pct14(c.ecart) },
              { grandeur: "$\\mathrm{pH}\\approx14+\\log C$ (théorique)", valeur: fr(c.pHTheo, 2) },
              { grandeur: "$\\mathrm{pH}$ de la solution préparée", valeur: c.pHReel === null ? "—" : fr(c.pHReel, 2) },
            ]}
          />
          <p aria-live="polite" className="m-0 text-sm text-[#102A66]">{diagnostic14(e)}</p>
          {c.horsDomaine && <Avertissement texte="La concentration sort du domaine du programme ($10^{-6}$ à $10^{-1}\ \mathrm{mol\cdot L^{-1}}$) : la relation du pH n'est plus garantie." />}
          {c.CReel !== null && e.dissous && <EchellePH pH={c.pHReel ?? c.pHTheo} neutre={7} etiquette="pH de la solution préparée" />}
          <p className="m-0 text-sm text-fh-ardoise">
            <Riche texte="NaOH solide est hygroscopique : il absorbe l'eau de l'air, donc sa masse lue dérive et la pesée doit être rapide, flacon refermé. Sa dissolution est exothermique : la solution s'échauffe, il faut la laisser revenir à la température ambiante avant d'ajuster le trait de jauge." />
          </p>
        </>
      )}
    </div>
  );
}

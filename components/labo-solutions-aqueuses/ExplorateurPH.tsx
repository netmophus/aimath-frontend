"use client";

import { useMemo, useState } from "react";

import {
  KE_25, SolutionsAqueusesErreur, concentrationH3O, courbeH3O, courbeOH, croisement, depuisCoefficientExposant, etatDepuisPH, fr, notationScientifique, pH as calculPH, texNombre,
} from "@/lib/solutionsAqueuses";
import { Alerte, Bouton, CadreExperience, Conc, Curseur, Defi, Interrupteur, NoteEchelle, Pastille, Tex, Valeur, clamp, useHorloge } from "./ui";

const PH_MIN = 1;
const PH_MAX = 13;
type Saisie = "ph" | "h3o" | "oh";
const NATURE = { acide: "Solution acide", neutre: "Solution neutre", basique: "Solution basique" } as const;

/** Couleur d'un indicateur universel VIRTUEL : repères indicatifs uniquement (aucune couleur n'est liée à la nature d'une vraie solution). */
const couleurIndicateur = (p: number) => `hsl(${Math.round(clamp(p / 14, 0, 1) * 270)} 70% 62%)`;

function Graphique({ ph }: { ph: number }) {
  const X = (p: number) => 44 + (p / 14) * 330;
  const Y = (y: number) => 14 + (-y / 14) * 190;
  const pts = (f: (p: number) => number) => Array.from({ length: 57 }, (_, i) => i * 0.25).map((p) => `${X(p).toFixed(1)},${Y(f(p)).toFixed(1)}`).join(" ");
  const c = croisement(25);
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label={`Graphique de log[H3O+] et log[OH-] en fonction du pH ; pH sélectionné ${fr(ph, 1)}`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      {[0, 2, 4, 6, 8, 10, 12, 14].map((p) => (
        <g key={p}>
          <line x1={X(p)} y1={14} x2={X(p)} y2={204} stroke="#E2E8F0" />
          <text x={X(p)} y={218} textAnchor="middle" fontSize={9} fill="#475569">{p}</text>
        </g>
      ))}
      {[0, -2, -4, -6, -8, -10, -12, -14].map((y) => (
        <g key={y}>
          <line x1={44} y1={Y(y)} x2={374} y2={Y(y)} stroke="#E2E8F0" />
          <text x={38} y={Y(y) + 3} textAnchor="end" fontSize={9} fill="#475569">{y}</text>
        </g>
      ))}
      <line x1={44} y1={14} x2={44} y2={204} stroke="#334155" />
      <line x1={44} y1={204} x2={374} y2={204} stroke="#334155" />
      <text x={209} y={238} textAnchor="middle" fontSize={10} fontWeight={700} fill="#102A66">pH</text>
      <text x={8} y={110} fontSize={8.5} fontWeight={700} fill="#102A66" transform="rotate(-90 8 110)" textAnchor="middle">log des valeurs numériques (mol/L)</text>
      <polyline points={pts(courbeH3O)} fill="none" stroke="#DC2626" strokeWidth={2.4} />
      <polyline points={pts((p) => courbeOH(p, 25))} fill="none" stroke="#2563EB" strokeWidth={2.4} strokeDasharray="7 3" />
      <circle cx={X(c.pH)} cy={Y(c.y)} r={4} fill="#fff" stroke="#102A66" strokeWidth={1.6} />
      <text x={X(c.pH) + 6} y={Y(c.y) - 6} fontSize={9} fontWeight={700} fill="#102A66">(7 ; −7)</text>
      <line x1={X(ph)} y1={14} x2={X(ph)} y2={204} stroke="#64748B" strokeDasharray="3 3" />
      <circle cx={X(ph)} cy={Y(courbeH3O(ph))} r={5.5} fill="#DC2626" stroke="#fff" strokeWidth={1.6} />
      <circle cx={X(ph)} cy={Y(courbeOH(ph, 25))} r={5.5} fill="#2563EB" stroke="#fff" strokeWidth={1.6} />
      <g fontSize={9.5} fontWeight={700}>
        <line x1={126} y1={26} x2={148} y2={26} stroke="#DC2626" strokeWidth={2.4} />
        <text x={152} y={29} fill="#7F1D1D">y₁ = log[H₃O⁺] = −pH</text>
        <line x1={126} y1={42} x2={148} y2={42} stroke="#2563EB" strokeWidth={2.4} strokeDasharray="7 3" />
        <text x={152} y={45} fill="#1E3A8A">y₂ = log[OH⁻] = pH − 14</text>
      </g>
    </svg>
  );
}

function SceneBecher({ ph, affiche, indicateur }: { ph: number; affiche: string; indicateur: boolean }) {
  const X = (p: number) => 20 + (p / 14) * 360;
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label={`pH-mètre indiquant ${affiche} dans un bécher ; échelle de pH de 0 à 14`} className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      <rect x={20} y={14} width={150} height={90} rx={12} fill="#F1F5F9" stroke="#64748B" strokeWidth={2} />
      <rect x={32} y={26} width={126} height={44} rx={6} fill="#DCFCE7" stroke="#102A66" strokeWidth={2} />
      <text x={95} y={58} textAnchor="middle" fontSize={28} fontWeight={800} fill="#102A66">{affiche}</text>
      <text x={146} y={38} textAnchor="end" fontSize={10} fontWeight={800} fill="#102A66">pH</text>
      <text x={95} y={92} textAnchor="middle" fontSize={10} fontWeight={700} fill="#475569">pH-mètre virtuel</text>
      <path d="M150 104 C 190 130 200 130 232 138" fill="none" stroke="#102A66" strokeWidth={3} />
      <rect x={228} y={110} width={14} height={72} rx={5} fill="#E2E8F0" stroke="#64748B" strokeWidth={1.6} />
      <path d="M205 126 L209 214 L329 214 L333 126" fill="none" stroke="#64748B" strokeWidth={3} strokeLinejoin="round" />
      <rect x={207.5} y={150} width={123} height={62} fill={indicateur ? couleurIndicateur(ph) : "#E2E8F0"} opacity={0.85} />
      <text x={269} y={196} textAnchor="middle" fontSize={11} fontWeight={800} fill="#102A66">solution</text>
      {indicateur && <text x={269} y={140} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#475569">indicateur universel virtuel</text>}
      {/* échelle de pH */}
      <defs>
        <linearGradient id="echPH" x1="0" x2="1">
          <stop offset="0" stopColor="#FECACA" />
          <stop offset="0.5" stopColor="#E2E8F0" />
          <stop offset="1" stopColor="#BFDBFE" />
        </linearGradient>
      </defs>
      <rect x={X(0)} y={228} width={X(14) - X(0)} height={10} fill="url(#echPH)" stroke="#334155" />
      {[0, 7, 14].map((p) => <text key={p} x={X(p)} y={248} textAnchor="middle" fontSize={9} fill="#475569">{p}</text>)}
      <text x={X(2)} y={225} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#7F1D1D">acide</text>
      <text x={X(12)} y={225} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#1E3A8A">basique</text>
      <path d={`M${X(ph)} 226 l-5 -11 h10 z`} fill="#102A66" />
    </svg>
  );
}

function Explorateur() {
  const [saisie, setSaisie] = useState<Saisie>("ph");
  const [ph, setPh] = useState(4);
  const [coef, setCoef] = useState({ h3o: 1, oh: 1 });
  const [expo, setExpo] = useState({ h3o: -4, oh: -10 });
  const [erreur, setErreur] = useState<string | null>(null);
  const [indicateur, setIndicateur] = useState(false);
  const e = useMemo(() => etatDepuisPH(ph, 25), [ph]);

  const synchro = (p: number) => {
    const h = notationScientifique(concentrationH3O(p), 2);
    const o = notationScientifique(concentrationH3O(14 - p), 2);
    setCoef({ h3o: h.mantisse, oh: o.mantisse });
    setExpo({ h3o: h.exposant, oh: o.exposant });
  };
  const choisir = (s: Saisie) => { setSaisie(s); setErreur(null); synchro(ph); };
  const appliquer = (type: "h3o" | "oh", c: number, x: number) => {
    setCoef((a) => ({ ...a, [type]: c }));
    setExpo((a) => ({ ...a, [type]: x }));
    try {
      const v = depuisCoefficientExposant(c, x);
      const p = type === "h3o" ? calculPH(v) : 14 + Math.log10(v);
      if (!(p >= PH_MIN - 1e-9 && p <= PH_MAX + 1e-9)) throw new SolutionsAqueusesErreur(`Concentration hors du domaine du modèle (pH compris entre ${PH_MIN} et ${PH_MAX} à 25 °C).`);
      setErreur(null);
      setPh(Math.round(p * 1000) / 1000);
    } catch (err) {
      setErreur(err instanceof SolutionsAqueusesErreur ? err.message : "Valeur invalide.");
    }
  };
  const champ = (type: "h3o" | "oh") => (
    <div className="flex min-w-0 flex-col gap-2">
      <Curseur etiquette={`Coefficient (1 à 9,9) — ${type === "h3o" ? "[H₃O⁺]" : "[OH⁻]"}`} valeur={coef[type]} min={1} max={9.9} pas={0.1} onChange={(v) => appliquer(type, v, expo[type])} decimales={1} />
      <Curseur etiquette={`Exposant de 10 — ${type === "h3o" ? "[H₃O⁺]" : "[OH⁻]"}`} valeur={expo[type]} min={-13} max={-1} pas={1} onChange={(v) => appliquer(type, coef[type], Math.round(v))} decimales={0} />
      <p className="text-xs text-fh-ardoise/80">Valeur saisie : <Tex expr={`${String(coef[type]).replace(".", "{,}")}\\times10^{${expo[type]}}\\,\\mathrm{mol\\,L^{-1}}`} /></p>
    </div>
  );

  return (
    <CadreExperience
      titre="Expérience 6 — Explorateur de pH"
      objectif="comprendre les relations entre le pH, le produit ionique de l'eau et les concentrations ioniques."
      alerte={<NoteEchelle>Modèle des solutions diluées à 25 °C ({"K_e = 10⁻¹⁴"}), plage de pH de {PH_MIN} à {PH_MAX}. La couleur du liquide ne dépend pas de la nature acide ou basique ; l&apos;indicateur universel est <strong>virtuel</strong> et ses couleurs sont indicatives.</NoteEchelle>}
      scene={
        <>
          <SceneBecher ph={ph} affiche={fr(ph, 1)} indicateur={indicateur} />
          <Graphique ph={ph} />
          <div className="grid min-w-0 grid-cols-1 gap-1 text-sm text-[#102A66] min-[480px]:grid-cols-2">
            <Tex expr="pH=-\log[\mathrm{H_3O^+}]" />
            <Tex expr="[\mathrm{H_3O^+}]=10^{-pH}" />
            <Tex expr="[\mathrm{OH^-}]=10^{pH-14}" />
            <Tex expr="pH+pOH=14" />
          </div>
        </>
      }
      parametres={
        <>
          <div role="radiogroup" aria-label="Mode de saisie" className="flex flex-wrap gap-1.5">
            <Pastille actif={saisie === "ph"} onClick={() => choisir("ph")}>Saisir le pH</Pastille>
            <Pastille actif={saisie === "h3o"} onClick={() => choisir("h3o")}>Saisir [H₃O⁺]</Pastille>
            <Pastille actif={saisie === "oh"} onClick={() => choisir("oh")}>Saisir [OH⁻]</Pastille>
          </div>
          {saisie === "ph" && <Curseur etiquette="pH" valeur={ph} min={PH_MIN} max={PH_MAX} pas={0.1} onChange={(v) => { setErreur(null); setPh(Math.round(v * 10) / 10); }} decimales={1} />}
          {saisie === "h3o" && champ("h3o")}
          {saisie === "oh" && champ("oh")}
          {erreur && <Alerte>{erreur}</Alerte>}
          <Interrupteur etiquette="Indicateur universel virtuel (couleurs indicatives)" coche={indicateur} onChange={setIndicateur} />
          <Bouton onClick={() => { setPh(4); setSaisie("ph"); setErreur(null); setIndicateur(false); synchro(4); }}>Réinitialiser (pH = 4)</Bouton>
        </>
      }
      resultats={
        <>
          <Valeur etiquette="pH">{fr(e.pH, 2)}</Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{H_3O^+}]" />}><Conc valeur={e.h3o} /></Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{OH^-}]" />}><Conc valeur={e.oh} /></Valeur>
          <Valeur etiquette="pOH">{fr(e.pOH, 2)}</Valeur>
          <Valeur etiquette="Produit ionique"><Tex expr={`[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=${texNombre(e.produit, 3)}`} /> (K<sub>e</sub> = 10⁻¹⁴)</Valeur>
          <Valeur etiquette="Nature de la solution"><strong>{NATURE[e.nature]}</strong></Valeur>
        </>
      }
      observation={<p className="text-sm">Quand le pH augmente d&apos;une unité, [H₃O⁺] est divisée par 10 et [OH⁻] est multipliée par 10 : les deux courbes de <Tex expr="\log" /> sont des droites de pentes opposées qui se croisent en (7 ; −7).</p>}
      explication={<p className="text-sm">Le produit <Tex expr="[\mathrm{H_3O^+}][\mathrm{OH^-}]=K_e=10^{-14}" /> reste constant : en prenant le logarithme, <Tex expr="\log[\mathrm{H_3O^+}]+\log[\mathrm{OH^-}]=-14" />, soit <Tex expr="pH+pOH=14" />.</p>}
      defis={
        <>
          <Defi numero={1} enonce={<p>Règle le pH sur 3. Détermine les concentrations des deux ions.</p>} corrige={<div><Tex bloc expr="[\mathrm{H_3O^+}]=10^{-3}\,\mathrm{mol\,L^{-1}}" /><Tex bloc expr="[\mathrm{OH^-}]=10^{-11}\,\mathrm{mol\,L^{-1}}" /></div>} />
          <Defi numero={2} enonce={<p>Compare une solution de pH 3 et une solution de pH 6.</p>} corrige={<div><Tex bloc expr="\frac{[\mathrm{H_3O^+}]_{pH=3}}{[\mathrm{H_3O^+}]_{pH=6}}=10^3" /><p>La première possède une concentration en ions hydronium mille fois supérieure à celle de la seconde.</p></div>} />
        </>
      }
    />
  );
}

// ------------------------------------------------------------------------------------------ mesure virtuelle
const ETALONS = [4, 7, 10] as const;
const ECHANTILLONS = [
  { id: "citron", nom: "Jus de citron", ph: 2.8 },
  { id: "vinaigre", nom: "Vinaigre", ph: 3.0 },
  { id: "eau-air", nom: "Eau exposée à l'air", ph: 5.6 },
  { id: "eau-pure", nom: "Eau pure idéale", ph: 7.0 },
  { id: "bicarbonate", nom: "Solution de bicarbonate", ph: 8.4 },
] as const;
const ETAPES = [
  "Sélectionner deux solutions étalons",
  "Étalonner le pH-mètre",
  "Rincer l'électrode",
  "Choisir un échantillon",
  "Immerger l'électrode",
  "Attendre la stabilisation",
  "Relever le pH",
  "Rincer l'électrode",
] as const;
const T_STAB = 4;

const fr1 = (x: number) => x.toFixed(1).replace(".", ",");

function Mesure() {
  const [etape, setEtape] = useState(0);
  const [e1, setE1] = useState<number>(4);
  const [e2, setE2] = useState<number>(7);
  const [id, setId] = useState<string>("vinaigre");
  const [releve, setReleve] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const h = useHorloge(T_STAB);
  const ech = ECHANTILLONS.find((x) => x.id === id)!;
  const horsPlage = ech.ph < Math.min(e1, e2) || ech.ph > Math.max(e1, e2);
  const stable = h.t >= T_STAB - 1e-9;
  // Affichage qui converge vers la valeur de l'échantillon (modèle pédagogique, pas l'électrochimie réelle de l'instrument).
  const affiche = etape >= 4 && etape < 8 ? (stable ? ech.ph : ech.ph + (7 - ech.ph) * 0.6 * Math.exp(-h.t * 1.3) * (1 + 0.1 * Math.sin(h.t * 7))) : etape >= 1 ? 7 : 0;
  const recommencer = () => { setEtape(0); setReleve(null); setMessage(null); h.arreter(); };
  const suivant = (msg?: string) => { setMessage(msg ?? null); setEtape((x) => x + 1); };

  const action = () => {
    switch (etape) {
      case 0:
        return e1 === e2 ? <Alerte>Choisis deux solutions étalons différentes.</Alerte> : <Bouton variante="plein" onClick={() => suivant(`Étalons retenus : pH ${e1} et pH ${e2}.`)}>Valider le choix des étalons</Bouton>;
      case 1: return <Bouton variante="plein" onClick={() => suivant("PH-mètre étalonné sur les deux solutions étalons.")}>Étalonner</Bouton>;
      case 2: return <Bouton variante="plein" onClick={() => suivant("Électrode rincée à l'eau distillée.")}>Rincer l&apos;électrode</Bouton>;
      case 3:
        return (
          <>
            <div role="radiogroup" aria-label="Échantillon" className="flex flex-wrap gap-1.5">
              {ECHANTILLONS.map((x) => <Pastille key={x.id} actif={id === x.id} onClick={() => setId(x.id)}>{x.nom}</Pastille>)}
            </div>
            <Bouton variante="plein" onClick={() => suivant(horsPlage ? "Attention : l'échantillon est hors de l'intervalle d'étalonnage ; en pratique la mesure serait moins fiable." : "Échantillon dans l'intervalle d'étalonnage.")}>Choisir cet échantillon</Bouton>
          </>
        );
      case 4: return <Bouton variante="plein" onClick={() => { suivant("Électrode immergée : attends la stabilisation."); h.recommencer(); }}>Immerger l&apos;électrode</Bouton>;
      case 5: return stable ? <Bouton variante="plein" onClick={() => suivant("Valeur stabilisée.")}>Valeur stable : continuer</Bouton> : <p className="text-sm text-fh-ardoise/80" role="status">Stabilisation en cours… ({Math.ceil(T_STAB - h.t)} s)</p>;
      case 6: return <Bouton variante="plein" onClick={() => { setReleve(ech.ph); suivant(`pH relevé : ${fr1(ech.ph)}.`); }}>Relever le pH</Bouton>;
      case 7: return <Bouton variante="plein" onClick={() => suivant("Protocole terminé : l'électrode est rincée et rangée proprement.")}>Rincer l&apos;électrode</Bouton>;
      default: return <p className="text-sm font-bold text-emerald-700">Protocole terminé.</p>;
    }
  };

  return (
    <CadreExperience
      titre="Expérience 6 — Explorateur de pH : mesure virtuelle"
      objectif="apprendre le protocole d'une mesure de pH : étalonnage, rinçage, immersion, stabilisation, lecture."
      alerte={<NoteEchelle>Les pH des échantillons sont des <strong>données pédagogiques fictives</strong>, ni des valeurs universelles ni des mesures réelles. La simulation enseigne le protocole sans reproduire le fonctionnement électrochimique de l&apos;instrument.</NoteEchelle>}
      scene={<SceneBecher ph={clamp(affiche, 0, 14)} affiche={etape >= 1 ? fr1(affiche) : "—"} indicateur={false} />}
      commandes={
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-sm font-bold text-[#102A66]">{etape < 8 ? `Étape ${etape + 1}/8 — ${ETAPES[etape]}` : "Protocole terminé"}</p>
          {etape === 0 && (
            <div className="flex flex-wrap gap-3">
              <div role="radiogroup" aria-label="Étalon 1" className="flex flex-wrap items-center gap-1.5"><span className="text-xs font-semibold">Étalon 1</span>{ETALONS.map((v) => <Pastille key={v} actif={e1 === v} onClick={() => setE1(v)}>pH {v}</Pastille>)}</div>
              <div role="radiogroup" aria-label="Étalon 2" className="flex flex-wrap items-center gap-1.5"><span className="text-xs font-semibold">Étalon 2</span>{ETALONS.map((v) => <Pastille key={v} actif={e2 === v} onClick={() => setE2(v)}>pH {v}</Pastille>)}</div>
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-2">{action()}</div>
          {message && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-[#102A66]">{message}</p>}
          <Bouton onClick={recommencer}>Recommencer le protocole</Bouton>
        </div>
      }
      parametres={
        <ol className="flex min-w-0 flex-col gap-1 text-sm" aria-label="Étapes du protocole">
          {ETAPES.map((nom, i) => (
            <li key={nom + i} aria-current={i === etape ? "step" : undefined} className={`rounded-md px-2 py-1 ${i < etape ? "bg-emerald-50 text-emerald-800" : i === etape ? "bg-[#2563EB] font-bold text-white" : "text-fh-ardoise/70"}`}>
              {i + 1}. {nom}
            </li>
          ))}
        </ol>
      }
      resultats={
        <>
          <Valeur etiquette="Échantillon">{etape >= 4 ? ech.nom : "—"}</Valeur>
          <Valeur etiquette="Valeur affichée">{etape >= 1 ? fr1(affiche) : "—"}</Valeur>
          <Valeur etiquette="pH relevé (donnée fictive)">{releve === null ? "—" : fr1(releve)}</Valeur>
          {releve !== null && (
            <Valeur etiquette="Concentrations déduites">
              <Conc valeur={concentrationH3O(releve)} /> ; <Conc valeur={KE_25 / concentrationH3O(releve)} />
            </Valeur>
          )}
        </>
      }
      observation={<p className="text-sm">La valeur affichée met un certain temps à se stabiliser après l&apos;immersion : on ne relève le pH qu&apos;une fois la valeur stable.</p>}
      explication={<p className="text-sm">Un pH-mètre se règle avec des solutions étalons de pH connu encadrant les valeurs à mesurer. L&apos;électrode se rince entre deux solutions pour ne pas les contaminer.</p>}
      defis={
        <Defi
          enonce={<p>Mesure le pH du vinaigre (échantillon fictif), puis détermine sa nature et [H₃O⁺].</p>}
          corrige={<div><p>pH = 3,0 &lt; 7 : solution acide.</p><Tex bloc expr="[\mathrm{H_3O^+}]=10^{-3}\,\mathrm{mol\,L^{-1}}" /></div>}
        />
      }
    />
  );
}

export default function ExplorateurPH() {
  const [mode, setMode] = useState<"explorer" | "mesure">("explorer");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Partie de l'expérience" className="flex flex-wrap gap-2">
        <Pastille actif={mode === "explorer"} onClick={() => setMode("explorer")}>Explorer le pH</Pastille>
        <Pastille actif={mode === "mesure"} onClick={() => setMode("mesure")}>Mesure virtuelle du pH</Pastille>
      </div>
      {mode === "explorer" ? <Explorateur /> : <Mesure />}
    </div>
  );
}

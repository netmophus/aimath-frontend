"use client";

import { useMemo, useState } from "react";
import { Check, Dices, Eye, Lightbulb } from "lucide-react";

import { compter, ESPECES, ETATS_COMPTEUR, FORMULES_COMPTEUR, nombreDiploideValide, nouveauDefi, type EtatCompteur } from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "@/components/labo-adn/ui";
import { COULEUR } from "./dessins";

type Mode = "apprentissage" | "entrainement";

const EXPLICATION: Record<EtatCompteur, string> = {
  avant: "Avant la duplication, chaque chromosome n'a qu'une chromatide et une molécule d'ADN chromosomique : N, N et N.",
  apres: "Après la duplication complète, chaque chromosome a deux chromatides sœurs : le nombre de chromosomes ne change pas (N), mais on compte 2N chromatides et 2N molécules d'ADN.",
  prophase: "En prophase, les chromosomes sont déjà dupliqués : N chromosomes à deux chromatides, donc 2N chromatides et 2N molécules d'ADN.",
  metaphase: "En métaphase, les N chromosomes dupliqués sont alignés : 2N chromatides et 2N molécules d'ADN.",
  "anaphase-cellule": "En anaphase, les chromatides sœurs se séparent et deviennent des chromosomes fils : la cellule entière contient 2N chromosomes (à une chromatide), donc 2N chromatides et 2N molécules d'ADN.",
  "anaphase-pole": "Chaque pôle reçoit la moitié des chromosomes fils : N chromosomes, N chromatides, N molécules d'ADN.",
  "telophase-noyau": "Chaque noyau fils reçoit N chromosomes à une chromatide : N, N et N.",
  "cellule-fille": "Chaque cellule fille possède, comme la cellule mère avant duplication, N chromosomes à une chromatide : N, N et N.",
};

const INDICE: Record<EtatCompteur, string> = {
  avant: "Un chromosome non dupliqué a une seule chromatide.",
  apres: "Compte les chromatides sœurs : combien en a chaque chromosome dupliqué ?",
  prophase: "À ce stade, les chromosomes sont-ils déjà dupliqués ? Les chromatides sœurs sont-elles séparées ?",
  metaphase: "Les chromatides sœurs sont encore unies : un chromosome compte pour une unité, mais il a deux chromatides.",
  "anaphase-cellule": "Dans la cellule entière, chaque chromatide sœur est devenue un chromosome fils indépendant.",
  "anaphase-pole": "Il y a deux pôles : partage l'effectif de la cellule entière.",
  "telophase-noyau": "Cette ligne concerne un seul noyau fils, pas la cellule entière.",
  "cellule-fille": "Compare avec la cellule mère avant duplication.",
};

/** Représentation générique (pas un caryotype réel) : un bâtonnet par chromatide, les chromatides sœurs côte à côte. */
function Graphique({ chromosomes, chromatides }: { chromosomes: number; chromatides: number }) {
  const paires = chromatides === 2 * chromosomes;
  const unites = chromosomes;
  const pas = paires ? 22 : 13;
  const colonnes = Math.max(1, Math.floor(380 / pas));
  const lignes = Math.ceil(unites / colonnes);
  const ids = ["A1", "A2", "B1", "B2"] as const;
  return (
    <svg viewBox={`0 0 400 ${lignes * 34 + 10}`} role="img" aria-label={`Représentation générique de ${chromosomes} chromosomes et ${chromatides} chromatides`} className="block h-auto w-full">
      <rect width={400} height={lignes * 34 + 10} fill="#f8fbff" />
      {Array.from({ length: unites }, (_, i) => {
        const x = 14 + (i % colonnes) * pas;
        const y = 8 + Math.floor(i / colonnes) * 34;
        const c = COULEUR[ids[i % 4]];
        return (
          <g key={i}>
            <rect x={x} y={y} width={paires ? 8 : 9} height={26} rx={4} fill={c} stroke="#0f1f4d" strokeWidth={0.6} />
            {paires && <rect x={x + 9} y={y} width={8} height={26} rx={4} fill={c} stroke="#0f1f4d" strokeWidth={0.6} />}
          </g>
        );
      })}
    </svg>
  );
}

/** Dénombrement des chromosomes, chromatides et molécules d'ADN pour plusieurs espèces, à chaque étape. */
export default function ChromosomeCounter(props: PropsActivite) {
  const [especeId, setEspeceId] = useState("humain");
  const [perso, setPerso] = useState("12");
  const [etat, setEtat] = useState<EtatCompteur>("metaphase");
  const [mode, setMode] = useState<Mode>("apprentissage");
  const [saisie, setSaisie] = useState({ chromosomes: "", chromatides: "", adn: "" });
  const [verifie, setVerifie] = useState(false);
  const [indice, setIndice] = useState(false);
  const [correction, setCorrection] = useState(false);

  const personnalise = especeId === "perso";
  const nbPerso = Number(perso);
  const persoValide = nombreDiploideValide(nbPerso) && /^\d+$/.test(perso.trim());
  const espece = ESPECES.find((e) => e.id === especeId);
  const n = personnalise ? (persoValide ? nbPerso : null) : (espece?.n2 ?? null);
  const nomEspece = personnalise ? "Modèle fictif personnalisé" : (espece?.nom ?? "");
  const resultat = useMemo(() => (n === null ? null : compter(n, etat)), [n, etat]);
  const formules = FORMULES_COMPTEUR[etat];
  const libEtat = ETATS_COMPTEUR.find((s) => s.id === etat)!.libelle;

  const raz = () => {
    setSaisie({ chromosomes: "", chromatides: "", adn: "" });
    setVerifie(false);
    setIndice(false);
    setCorrection(false);
  };
  const choisirEspece = (id: string) => {
    setEspeceId(id);
    raz();
  };
  const choisirEtat = (s: EtatCompteur) => {
    setEtat(s);
    raz();
  };
  const defi = () => {
    const d = nouveauDefi();
    const e = ESPECES.find((x) => x.n2 === d.n);
    setEspeceId(e ? e.id : "humain");
    setEtat(d.etat);
    raz();
  };

  const masque = mode === "entrainement" && !correction;
  const juste = (cle: "chromosomes" | "chromatides" | "adn") => resultat !== null && saisie[cle].trim() !== "" && Number(saisie[cle]) === resultat[cle];
  const toutJuste = juste("chromosomes") && juste("chromatides") && juste("adn");
  const champ = (cle: "chromosomes" | "chromatides" | "adn", nom: string) => (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
      {nom}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={saisie[cle]}
        onChange={(e) => {
          setSaisie((s) => ({ ...s, [cle]: e.target.value }));
          setVerifie(false);
        }}
        className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]"
      />
      {verifie && (
        <span className={`text-xs font-bold ${juste(cle) ? "text-emerald-800" : "text-red-800"}`}>{juste(cle) ? "✓ Correct" : "✗ À revoir"}</span>
      )}
    </label>
  );

  const commandes = (
    <div className="flex min-w-0 flex-col gap-3">
      <Groupe legende="Mode">
        <Pastille actif={mode === "apprentissage"} onClick={() => { setMode("apprentissage"); raz(); }}>Apprentissage</Pastille>
        <Pastille actif={mode === "entrainement"} onClick={() => { setMode("entrainement"); raz(); }}>Entraînement</Pastille>
      </Groupe>
      <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
        Espèce ou modèle
        <select value={especeId} onChange={(e) => choisirEspece(e.target.value)} className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
          {ESPECES.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nom} (2n = {e.n2})
            </option>
          ))}
          <option value="perso">Nombre diploïde personnalisé…</option>
        </select>
      </label>
      {personnalise && (
        <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
          Nombre diploïde fictif (pair, de 2 à 100)
          <input
            type="number"
            inputMode="numeric"
            min={2}
            max={100}
            step={2}
            value={perso}
            onChange={(e) => {
              setPerso(e.target.value);
              raz();
            }}
            aria-invalid={!persoValide}
            className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]"
          />
          {!persoValide && <span role="alert" className="text-xs font-bold text-red-800">Entre un nombre pair compris entre 2 et 100.</span>}
        </label>
      )}
      <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
        État de la cellule
        <select value={etat} onChange={(e) => choisirEtat(e.target.value as EtatCompteur)} className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
          {ETATS_COMPTEUR.map((s) => (
            <option key={s.id} value={s.id}>
              {s.libelle}
            </option>
          ))}
        </select>
      </label>
      {mode === "entrainement" && (
        <Bouton onClick={defi}>
          <Dices size={18} aria-hidden="true" />
          Nouveau défi
        </Bouton>
      )}
    </div>
  );

  const corps = (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-2">
        {resultat && !masque ? (
          <>
            <Graphique chromosomes={resultat.chromosomes} chromatides={resultat.chromatides} />
            <p className="m-0 text-xs text-[#102A66]/80">Représentation générique : un bâtonnet par chromosome (à deux chromatides sœurs quand le chromosome est dupliqué). Ce n&apos;est pas le caryotype réel de l&apos;espèce.</p>
          </>
        ) : (
          <p className="m-0 p-4 text-sm text-[#102A66]">Les résultats sont masqués : saisis tes réponses, puis clique sur « Vérifier ».</p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commandes">{commandes}</Panneau>
        <Panneau titre={`${nomEspece}${n !== null ? ` (2n = ${n})` : ""} · ${libEtat}`} ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
            {n === null || resultat === null ? (
              <p className="m-0">Choisis un nombre diploïde valide.</p>
            ) : mode === "apprentissage" || correction ? (
              <>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="text-xs text-[#102A66]/80">
                      <th className="py-1 pr-2">Chromosomes</th>
                      <th className="px-2">Chromatides</th>
                      <th className="pl-2">ADN chromosomique</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-[#c9d8f5] font-bold" data-testid="resultat-compteur">
                      <td className="py-1 pr-2">{resultat.chromosomes}</td>
                      <td className="px-2">{resultat.chromatides}</td>
                      <td className="pl-2">{resultat.adn}</td>
                    </tr>
                    <tr className="text-xs text-[#102A66]/80">
                      <td className="py-1 pr-2">{formules.chromosomes}</td>
                      <td className="px-2">{formules.chromatides}</td>
                      <td className="pl-2">{formules.adn}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="m-0">{EXPLICATION[etat]}</p>
                <p className="m-0 text-xs text-[#102A66]/80">N = {n} : nombre chromosomique de la cellule avant duplication. L&apos;ADN mitochondrial n&apos;est pas compté.</p>
              </>
            ) : (
              <>
                <p className="m-0 font-semibold">Combien y a-t-il de chromosomes, de chromatides et de molécules d&apos;ADN chromosomique ?</p>
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                  {champ("chromosomes", "Chromosomes")}
                  {champ("chromatides", "Chromatides")}
                  {champ("adn", "ADN (molécules)")}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={saisie.chromosomes === "" || saisie.chromatides === "" || saisie.adn === ""}>
                    <Check size={18} aria-hidden="true" />
                    Vérifier
                  </Bouton>
                  <Bouton onClick={() => setIndice(true)}>
                    <Lightbulb size={18} aria-hidden="true" />
                    Indice
                  </Bouton>
                  <Bouton onClick={() => setCorrection(true)}>
                    <Eye size={18} aria-hidden="true" />
                    Voir la correction
                  </Bouton>
                </div>
                {indice && <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-amber-950">Indice : {INDICE[etat]}</p>}
                {verifie && <p className={`m-0 font-bold ${toutJuste ? "text-emerald-800" : "text-red-800"}`}>{toutJuste ? "Bravo : les trois réponses sont justes." : "Au moins une réponse est à revoir. Utilise l'indice ou la correction."}</p>}
              </>
            )}
          </div>
        </Panneau>
      </div>
    </div>
  );

  return (
    <CadreActivite
      titre="Compteur chromosomique"
      objectif="maîtriser le dénombrement des chromosomes, des chromatides et des molécules d'ADN."
      introduction={<p>Soit N le nombre chromosomique de la cellule avant duplication. Selon l&apos;état de la cellule, les trois décomptes valent N ou 2N.</p>}
      consigne="choisis une espèce et un état ; en mode entraînement, calcule d'abord les trois valeurs, puis vérifie."
      corps={corps}
      questions={QUESTIONS_RC.compteur}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>Le moteur applique les formules N et 2N de la mitose normale d&apos;une cellule diploïde ; l&apos;ADN mitochondrial est exclu.</p>
          <p>La représentation est générique : elle ne reproduit pas le caryotype réel de l&apos;espèce.</p>
        </>
      }
    />
  );
}

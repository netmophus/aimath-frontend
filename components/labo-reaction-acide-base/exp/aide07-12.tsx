"use client";

/** Utilitaires et poste de dosage communs aux expériences 7 à 12. */
import { useMemo } from "react";

import { SYSTEMES, dosage, etat, fr, pH, sciT, volumeEquivalent, type Configuration, type Dosage } from "@/lib/reactionAcideBase/labo";
import { courbe } from "@/lib/reactionAcideBase/moteur";
import type { AtelierProps, DefiRabGen, Niveau } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille, type Rng } from "@/lib/solutionsChimie/rng";
import { BarresLog, Btn, Burette, Carte, CurseurNombre, Graphe, Grille, Populations, ResultatsTable, Riche, borner } from "../commun";

export interface Reglage { c: number; v0: number; ct: number }
export interface Releve { v: number; pH: number }
/** État commun des expériences 7, 8 et 9. */
export interface EDosage extends Reglage {
  v: number;
  releves: Releve[];
  /** Vrai : concentrations et volume initial imposés (défis de lecture). */
  fige: boolean;
  /** Afficher les points caractéristiques (explorer et comprendre seulement). */
  reperes: boolean;
  fantome: boolean;
}
export const defautDosage = (c: number, v0: number, ct: number): EDosage => ({ c, v0, ct, v: 0, releves: [], fige: false, reperes: false, fantome: false });

export const CAPACITE = 25;
export const dos = (config: Configuration, e: Reglage): Dosage => dosage(config, e.c, e.v0, e.ct);
export const memes = (e: Reglage, x: Reglage) => Math.abs(e.c - x.c) < 1e-6 && Math.abs(e.v0 - x.v0) < 1e-6 && Math.abs(e.ct - x.ct) < 1e-6;
export const pres = (a: number, b: number, tol = 0.06) => Math.abs(a - b) <= tol;
export const arrondi = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
export const mesure = (d: Dosage, v: number): Releve => ({ v: arrondi(v), pH: arrondi(pH(d, v)) });
export const ajouterReleve = (liste: Releve[], p: Releve) => [...liste.filter((x) => !pres(x.v, p.v, 0.001)), p].sort((a, b) => a.v - b.v);
export const mL = (v: number, d = 1) => `${fr(v, d)} mL`;
export const conc = (c: number) => `${sciT(c)} mol/L`;

/** Mélange les propositions : la position de la bonne réponse varie d'un tirage à l'autre. */
export function melanger(r: Rng, juste: string, fausses: string[]): { options: string[]; bonne: number } {
  const options = [...fausses];
  const bonne = Math.floor(r() * (fausses.length + 1));
  options.splice(bonne, 0, juste);
  return { options, bonne };
}

/** Jeton à bascule (cible tactile de 44 px) ; l'état est aussi écrit, pas seulement coloré. */
export function Jeton({ actif, onClick, disabled, children }: { actif: boolean; onClick: () => void; disabled?: boolean; children: string }) {
  return (
    <button type="button" aria-pressed={actif} disabled={disabled} onClick={onClick} className={`min-h-11 min-w-11 rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:opacity-60 ${actif ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66]"}`}>
      {actif ? "✓ " : ""}{children}
    </button>
  );
}

export function PhMetre({ valeur }: { valeur: number }) {
  return <p aria-live="polite" data-phmetre className="m-0 rounded-lg border-2 border-[#102A66] bg-white px-3 py-2 text-center text-lg font-bold text-[#102A66]">pH-mètre : {fr(valeur)}</p>;
}

export function TableReleves({ releves }: { releves: Releve[] }) {
  if (!releves.length) return <p className="m-0 text-sm">Aucune mesure relevée.</p>;
  return (
    <div className="max-h-56 overflow-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="text-left font-bold text-[#102A66]">Tableau de mesures</caption>
        <thead><tr><th className="px-2 text-left">V (mL)</th><th className="px-2 text-left">pH</th></tr></thead>
        <tbody>{releves.map((p) => <tr key={p.v} className="border-t border-[#e5edff]"><td className="px-2">{fr(p.v)}</td><td className="px-2">{fr(p.pH)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function Reglages({ e, set, disabled }: { e: Reglage; set: (p: Partial<Reglage>) => void; disabled?: boolean }) {
  return (
    <>
      <CurseurNombre etiquette="Concentration de la solution titrée" valeur={e.c} min={0.005} max={0.012} pas={0.0005} format={sciT} unite="mol/L" onChange={(c) => set({ c })} disabled={disabled} />
      <CurseurNombre etiquette="Volume initial prélevé" valeur={e.v0} min={10} max={20} pas={1} unite="mL" onChange={(v0) => set({ v0 })} disabled={disabled} />
      <CurseurNombre etiquette="Concentration de la solution titrante" valeur={e.ct} min={0.012} max={0.02} pas={0.001} format={sciT} unite="mol/L" onChange={(ct) => set({ ct })} disabled={disabled} />
    </>
  );
}

const NOMS: Record<Configuration, { titrant: string; especes: Array<{ nom: string; cle: "h" | "oh" | "AH" | "A" | "B" | "BH" | "cation" | "anion"; couleur: string; forme: "rond" | "carre" | "triangle" | "losange" }> }> = {
  "fort-fort": { titrant: "soude", especes: [{ nom: "H₃O⁺", cle: "h", couleur: "#EA580C", forme: "rond" }, { nom: "Cl⁻", cle: "anion", couleur: "#16A34A", forme: "carre" }, { nom: "Na⁺", cle: "cation", couleur: "#7C3AED", forme: "triangle" }, { nom: "HO⁻", cle: "oh", couleur: "#2563EB", forme: "losange" }] },
  "faible-forte": { titrant: "soude", especes: [{ nom: "CH₃COOH", cle: "AH", couleur: "#EA580C", forme: "rond" }, { nom: "CH₃COO⁻", cle: "A", couleur: "#0F766E", forme: "carre" }, { nom: "Na⁺", cle: "cation", couleur: "#7C3AED", forme: "triangle" }, { nom: "H₃O⁺", cle: "h", couleur: "#B45309", forme: "losange" }, { nom: "HO⁻", cle: "oh", couleur: "#2563EB", forme: "losange" }] },
  "faible-fort": { titrant: "solution d'acide chlorhydrique", especes: [{ nom: "NH₃", cle: "B", couleur: "#2563EB", forme: "rond" }, { nom: "NH₄⁺", cle: "BH", couleur: "#BE185D", forme: "carre" }, { nom: "Cl⁻", cle: "anion", couleur: "#16A34A", forme: "triangle" }, { nom: "H₃O⁺", cle: "h", couleur: "#B45309", forme: "losange" }, { nom: "HO⁻", cle: "oh", couleur: "#0E7490", forme: "losange" }] },
};

const mmol = (n: number) => `${fr(Math.abs(n) < 1e-9 ? 0 : n * 1000, 3)} mmol`;

/** Poste complet : burette, pH-mètre, courbe tracée jusqu'au volume versé, mesures, bilan et espèces. */
export function PosteDosage({ config, e, set, interactif, mode, reduit }: AtelierProps<EDosage> & { config: Configuration }) {
  const d = dos(config, e);
  const s = etat(d, e.v);
  const sys = SYSTEMES[config];
  const VE = volumeEquivalent(d);
  const complete = useMemo(() => courbe(dosage(config, e.c, e.v0, e.ct), CAPACITE, 0.1), [config, e.c, e.v0, e.ct]);
  const fantome = useMemo(() => (config === "faible-fort" && e.fantome ? courbe(dosage("faible-forte", e.c, e.v0, e.ct), CAPACITE, 0.1) : null), [config, e.fantome, e.c, e.v0, e.ct]);
  const tracee = [...complete.filter((p) => p.v < e.v), { v: e.v, pH: s.pH }];
  const avecReperes = e.reperes && (mode === "explorer" || mode === "comprendre");
  const verticales = avecReperes
    ? [...(config === "fort-fort" ? [] : [{ v: VE / 2, nom: "Ve/2" }]), { v: VE, nom: "Ve" }]
    : [];
  const changer = (p: Partial<Reglage>) => set({ ...p, v: 0, releves: [] });
  const especes = NOMS[config].especes.map((x) => ({ nom: x.nom, valeur: s[x.cle], couleur: x.couleur, forme: x.forme }));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Grille>
        <Carte titre={`Dosage : ${sys.nom}`}>
          {mode !== "defis" && <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$${sys.equation}$`} /></div>}
          <Reglages e={e} set={changer} disabled={!interactif || e.fige} />
          <Burette v={e.v} capacite={CAPACITE} onChange={(v) => set({ v })} disabled={!interactif} reduit={reduit} titrant={NOMS[config].titrant} libelleBecher={sys.titre.split(" ")[0]} />
          <PhMetre valeur={s.pH} />
          {interactif && (
            <div className="flex flex-wrap gap-2">
              <Btn plein onClick={() => set({ releves: ajouterReleve(e.releves, mesure(d, e.v)) })}>Relever la mesure</Btn>
              <Btn onClick={() => set({ releves: [] })} disabled={!e.releves.length}>Effacer les mesures</Btn>
            </div>
          )}
        </Carte>
        <Carte titre="Courbe pH = f(V)">
          <Graphe vMax={CAPACITE} description={`Courbe du pH en fonction du volume versé, tracée de 0 à ${mL(e.v, 2)}`}
            courbes={[{ pts: tracee }, ...(fantome && mode !== "defis" ? [{ pts: fantome, couleur: "#64748B", tirets: "5 4", nom: "acide faible" }] : [])]}
            points={[...e.releves, { v: e.v, pH: s.pH, couleur: "#B45309", vide: true }]} verticales={verticales} />
          {interactif && config === "faible-fort" && mode !== "defis" && <div><Jeton actif={e.fantome} onClick={() => set({ fantome: !e.fantome })}>Courbe fantôme : acide éthanoïque par la soude (tirets)</Jeton></div>}
          {interactif && mode === "explorer" && <div><Jeton actif={e.reperes} onClick={() => set({ reperes: !e.reperes })}>Points caractéristiques</Jeton></div>}
          {avecReperes && (
            <ResultatsTable titre="Points caractéristiques (calculés à 25 °C)" lignes={[
              { grandeur: "pH initial", valeur: fr(pH(d, 0)) },
              ...(config === "fort-fort" ? [] : [{ grandeur: `Demi-équivalence, ${mL(VE / 2, 2)}`, valeur: `pH ${fr(pH(d, VE / 2))}` }]),
              { grandeur: `Juste avant, ${mL(0.99 * VE, 2)}`, valeur: `pH ${fr(pH(d, 0.99 * VE))}` },
              { grandeur: `Équivalence, ${mL(VE, 2)}`, valeur: `pH ${fr(pH(d, VE))}` },
              { grandeur: `Juste après, ${mL(1.01 * VE, 2)}`, valeur: `pH ${fr(pH(d, 1.01 * VE))}` },
            ]} />
          )}
          <TableReleves releves={e.releves} />
        </Carte>
      </Grille>
      {mode !== "defis" && (
        <Grille>
          <Carte titre="Quantités de matière">
            <ResultatsTable titre="Bilan stœchiométrique (réaction supposée totale)" lignes={[
              { grandeur: "Titré introduit", valeur: mmol(s.nTitre) },
              { grandeur: "Titrant apporté", valeur: mmol(s.nTitrant) },
              { grandeur: "Titré restant au bilan", valeur: mmol(s.bilan.resteTitre) },
              { grandeur: "Réaction : avancement", valeur: mmol(s.bilan.produit) },
              { grandeur: "Titrant en excès", valeur: mmol(s.bilan.excesTitrant) },
            ]} />
            <p className="m-0">Le bilan compte des quantités. Les concentrations à l&apos;équilibre ne sont jamais exactement nulles.</p>
          </Carte>
          <Carte titre="Espèces dans le bécher">
            <BarresLog titre="Concentrations à l'équilibre (mol/L)" items={especes.map((x) => ({ nom: x.nom, valeur: x.valeur, texte: x.valeur > 0 ? `${sciT(x.valeur, 2)} mol/L` : "0", couleur: x.couleur }))} />
            <Populations titre="Solutés présents, pas à l'échelle" especes={especes} />
          </Carte>
        </Grille>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Défis communs aux trois dosages */

export function tirage(r: Rng): Reglage {
  return { c: surGrille(r, 0.006, 0.012, 0.0005), v0: choisir(r, [15, 16, 18, 20]), ct: surGrille(r, 0.012, 0.018, 0.001) };
}
export const donnees = (x: Reglage) => [`Solution titrée : $V_0=${x.v0}$ mL, concentration ${conc(x.c)}.`, `Solution titrante : ${conc(x.ct)}.`];

/** Lire un pH : l'élève verse jusqu'au volume demandé puis lit le pH-mètre. */
export function defiLirePH(config: Configuration, id: string, niveau: Niveau): DefiRabGen<EDosage> {
  return {
    id, niveau, tirer: (r) => {
      const x = tirage(r);
      const d = dos(config, x);
      const VE = volumeEquivalent(d);
      const v = Math.max(1, Math.round(VE * surGrille(r, 0.25, 0.75, 0.05) * 2) / 2);
      return {
        id, niveau, titre: "Lire le pH-mètre", consigne: `Verse exactement ${mL(v)} de solution titrante, puis donne le pH (à 0,1 près).`, donnees: donnees(x), saisie: "nombre",
        nombre: { attendu: arrondi(pH(d, v)), tolAbs: 0.1 }, etat: { cible: () => false, depart: { ...x, fige: true } },
        indices: ["Utilise les boutons d'ajout de la burette.", "Quand le volume versé est atteint, lis l'écran du pH-mètre."],
        correction: `À $V=${fr(v, 1).replace(",", "{,}")}$ mL, le pH-mètre affiche ${fr(pH(d, v))}.`,
      };
    },
  };
}
/** Verser jusqu'à l'équivalence (vraie manipulation). */
export function defiVerserVe(config: Configuration, id: string, niveau: Niveau): DefiRabGen<EDosage> {
  return {
    id, niveau, tirer: (r) => {
      const x = tirage(r);
      const VE = volumeEquivalent(dos(config, x));
      return {
        id, niveau, titre: "Atteindre l'équivalence", consigne: "Amène la burette à l'équivalence, à 0,1 mL près.", donnees: donnees(x), saisie: "etat",
        etat: { depart: { ...x, fige: true }, solution: { v: arrondi(VE) }, cible: (e) => memes(e, x) && pres(e.v, VE, 0.1), consigneCommande: "Les réglages sont imposés : agis sur la burette." },
        indices: ["À l'équivalence, les quantités sont dans les proportions de l'équation, ici 1 pour 1.", "Calcule le volume à partir de $C_0V_0=C_TV_{e}$, puis verse-le."],
        correction: `$V_{e}=\\dfrac{C_0V_0}{C_T}$, soit environ ${mL(VE, 2)}.`,
      };
    },
  };
}
/** Calculer la concentration à partir du volume équivalent lu. */
export function defiConcentration(config: Configuration, id: string, niveau: Niveau): DefiRabGen<EDosage> {
  return {
    id, niveau, tirer: (r) => {
      const ct = surGrille(r, 0.012, 0.018, 0.001);
      const v0 = choisir(r, [10, 15, 25]);
      const ve = surGrille(r, 7.2, 18.4, 0.2);
      const c = (ct * ve) / v0;
      return {
        id, niveau, titre: "Remonter à la concentration", consigne: `Calcule la concentration de la solution titrée (${SYSTEMES[config].titre.split(" ")[0]}), en mol/L.`,
        donnees: [`Prise d'essai : $V_0=${v0}$ mL.`, `Concentration du titrant : ${conc(ct)}.`, `Volume équivalent : $V_{e}=${fr(ve, 1).replace(",", "{,}")}$ mL.`], saisie: "nombre",
        nombre: { attendu: c, tolRel: 0.02, unite: "mol/L", invite: "Ex. 8,4e-3" },
        indices: ["Écris la relation entre les quantités à l'équivalence.", "Les deux volumes sont en mL : leur rapport n'a pas d'unité."],
        correction: `À l'équivalence, $C_0V_0=C_TV_{e}$, donc $C_0=\\dfrac{C_TV_{e}}{V_0}$, soit ${conc(c)}.`,
      };
    },
  };
}
export const borneV = (v: number) => borner(v, CAPACITE);

"use client";

/** Expérience 2 — Construire une équation acide-base. */
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, Grille, Riche, Selecteur } from "../commun";
import { arrondi, melanger, Retour } from "./aide01-06";

type El = "C" | "H" | "O" | "N" | "Na" | "Cl";
const ELEMENTS: El[] = ["C", "H", "O", "N", "Na", "Cl"];
interface Espece { txt: string; tex: string; q: number; at: Partial<Record<El, number>> }
const ESP: Record<string, Espece> = {
  h3o: { txt: "H₃O⁺", tex: "H_3O^+", q: 1, at: { H: 3, O: 1 } },
  ho: { txt: "HO⁻", tex: "HO^-", q: -1, at: { H: 1, O: 1 } },
  h2o: { txt: "H₂O", tex: "H_2O", q: 0, at: { H: 2, O: 1 } },
  ach: { txt: "CH₃COOH", tex: "CH_3COOH", q: 0, at: { C: 2, H: 4, O: 2 } },
  ac: { txt: "CH₃COO⁻", tex: "CH_3COO^-", q: -1, at: { C: 2, H: 3, O: 2 } },
  nh3: { txt: "NH₃", tex: "NH_3", q: 0, at: { N: 1, H: 3 } },
  nh4: { txt: "NH₄⁺", tex: "NH_4^+", q: 1, at: { N: 1, H: 4 } },
  na: { txt: "Na⁺", tex: "Na^+", q: 1, at: { Na: 1 } },
  cl: { txt: "Cl⁻", tex: "Cl^-", q: -1, at: { Cl: 1 } },
  hcl: { txt: "HCl", tex: "HCl", q: 0, at: { H: 1, Cl: 1 } },
  naoh: { txt: "NaOH", tex: "NaOH", q: 0, at: { Na: 1, O: 1, H: 1 } },
  nacl: { txt: "NaCl", tex: "NaCl", q: 0, at: { Na: 1, Cl: 1 } },
};
const COUPLES: Record<string, { a: string; b: string }> = { h3o: { a: "h3o", b: "h2o" }, eau: { a: "h2o", b: "ho" }, ethan: { a: "ach", b: "ac" }, ammon: { a: "nh4", b: "nh3" } };
const nomCouple = (id: string) => `${ESP[COUPLES[id].a].txt} / ${ESP[COUPLES[id].b].txt}`;

type RxId = "fort" | "ethan" | "nh3" | "nh4" | "ethanoate";
interface Cible { nom: string; ca: string; cb: string; g: Record<string, number>; d: Record<string, number> }
const RX: Record<RxId, Cible> = {
  fort: { nom: "acide chlorhydrique + soude (dosage au programme)", ca: "h3o", cb: "eau", g: { h3o: 1, ho: 1 }, d: { h2o: 2 } },
  ethan: { nom: "acide éthanoïque + soude (dosage au programme)", ca: "ethan", cb: "eau", g: { ach: 1, ho: 1 }, d: { ac: 1, h2o: 1 } },
  nh3: { nom: "ammoniac + acide chlorhydrique (dosage au programme)", ca: "h3o", cb: "ammon", g: { nh3: 1, h3o: 1 }, d: { nh4: 1, h2o: 1 } },
  nh4: { nom: "chlorure d'ammonium + soude", ca: "ammon", cb: "eau", g: { nh4: 1, ho: 1 }, d: { nh3: 1, h2o: 1 } },
  ethanoate: { nom: "éthanoate de sodium + acide chlorhydrique", ca: "h3o", cb: "ethan", g: { ac: 1, h3o: 1 }, d: { ach: 1, h2o: 1 } },
};
const IDS = Object.keys(RX) as RxId[];

interface E { rx: RxId; ca: string; cb: string; r1: string; r2: string; p1: string; p2: string; k1: number; k2: number; k3: number; k4: number; controle: boolean }
const VIDE = { ca: "", cb: "", r1: "", r2: "", p1: "", p2: "", k1: 1, k2: 1, k3: 1, k4: 1, controle: false };

const somme = (l: [string, number][]) => {
  const m: Record<string, number> = {};
  for (const [s, k] of l) if (s) m[s] = (m[s] ?? 0) + k;
  return m;
};
const cotes = (e: E) => ({ g: somme([[e.r1, e.k1], [e.r2, e.k2]]), d: somme([[e.p1, e.k3], [e.p2, e.k4]]) });
const memes = (a: Record<string, number>, b: Record<string, number>) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);
const total = (m: Record<string, number>, f: (s: Espece) => number) => Object.entries(m).reduce((t, [s, k]) => t + k * f(ESP[s]), 0);
const equationJuste = (e: E) => memes(cotes(e).g, RX[e.rx].g) && memes(cotes(e).d, RX[e.rx].d);
const juste = (e: E) => e.ca === RX[e.rx].ca && e.cb === RX[e.rx].cb && equationJuste(e);

function nonConserves(e: E): string[] {
  const { g, d } = cotes(e);
  const out: string[] = [];
  for (const el of ELEMENTS) {
    const a = total(g, (s) => s.at[el] ?? 0);
    const b = total(d, (s) => s.at[el] ?? 0);
    if (a !== b) out.push(`élément ${el} (${a} à gauche, ${b} à droite)`);
  }
  const qa = total(g, (s) => s.q);
  const qb = total(d, (s) => s.q);
  const s = (q: number) => (q > 0 ? `+${q}` : String(q));
  if (qa !== qb) out.push(`charge électrique (${s(qa)} à gauche, ${s(qb)} à droite)`);
  return out;
}

function message(e: E): string {
  const { g, d } = cotes(e);
  if (!Object.keys(g).length || !Object.keys(d).length) return "Choisis au moins une espèce de chaque côté.";
  const manque = nonConserves(e);
  if (manque.length) return `Non conservé : ${manque.join(" ; ")}.`;
  if ([...Object.keys(g), ...Object.keys(d)].some((s) => ["hcl", "naoh", "nacl"].includes(s))) return "Tout est conservé, mais en solution ces corps sont entièrement dissociés en ions. Écris seulement les ions qui réagissent.";
  if (Object.keys(g).some((s) => d[s])) return "Tout est conservé, mais une même espèce figure des deux côtés : retire-la de l'équation.";
  if (!equationJuste(e)) return "Éléments et charges sont conservés, mais ce n'est pas l'équation attendue : vérifie les espèces et prends les coefficients les plus petits.";
  if (!juste(e)) return "L'équation est correcte. Il reste à choisir les bons couples : qui cède, qui capte ?";
  return "Équation correcte : éléments et charges sont conservés.";
}

const optEspeces = [{ id: "", libelle: "— rien —" }, ...Object.entries(ESP).map(([id, s]) => ({ id, libelle: s.txt }))];
const optCouples = [{ id: "", libelle: "— à choisir —" }, ...Object.keys(COUPLES).map((id) => ({ id, libelle: nomCouple(id) }))];
const SLOTS = [["r1", "k1", "Réactif 1"], ["r2", "k2", "Réactif 2"], ["p1", "k3", "Produit 1"], ["p2", "k4", "Produit 2"]] as const;

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const maj = (p: Partial<E>) => set({ ...p, controle: false });
  const terme = (s: string, k: number) => (s ? `${k > 1 ? `${k}\\,` : ""}\\mathrm{${ESP[s].tex}}` : "");
  const gauche = [terme(e.r1, e.k1), terme(e.r2, e.k2)].filter(Boolean).join("+") || "?";
  const droite = [terme(e.p1, e.k3), terme(e.p2, e.k4)].filter(Boolean).join("+") || "?";
  return (
    <Grille>
      <Carte titre="1. Les deux couples">
        {mode === "defis" ? <p className="m-0 font-semibold">{RX[e.rx].nom}</p> : <Selecteur etiquette="Transformation à écrire" valeur={e.rx} options={IDS.map((id) => ({ id, libelle: RX[id].nom }))} onChange={(rx) => set({ rx, ...VIDE })} disabled={!interactif} />}
        <Selecteur etiquette="Couple de l'espèce qui cède H⁺" valeur={e.ca} options={optCouples} onChange={(ca) => maj({ ca })} disabled={!interactif} />
        {e.ca && <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$\\mathrm{${ESP[COUPLES[e.ca].a].tex}}\\rightarrow\\mathrm{${ESP[COUPLES[e.ca].b].tex}}+\\mathrm{H^+}$`} /></div>}
        <Selecteur etiquette="Couple de l'espèce qui capte H⁺" valeur={e.cb} options={optCouples} onChange={(cb) => maj({ cb })} disabled={!interactif} />
        {e.cb && <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$\\mathrm{${ESP[COUPLES[e.cb].b].tex}}+\\mathrm{H^+}\\rightarrow\\mathrm{${ESP[COUPLES[e.cb].a].tex}}$`} /></div>}
        <p className="m-0">On additionne les deux demi-équations : le proton disparaît de l&apos;écriture.</p>
      </Carte>
      <Carte titre="2. L'équation-bilan">
        {SLOTS.map(([s, k, nom]) => (
          <div key={s} className="flex min-w-0 flex-col gap-1">
            <Selecteur etiquette={nom} valeur={e[s]} options={optEspeces} onChange={(v) => maj({ [s]: v })} disabled={!interactif} />
            {interactif && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Coefficient : {e[k]}</span>
                <Btn onClick={() => maj({ [k]: Math.max(1, e[k] - 1) })} disabled={e[k] <= 1} label={`Diminuer le coefficient du ${nom}`}>−</Btn>
                <Btn onClick={() => maj({ [k]: Math.min(3, e[k] + 1) })} disabled={e[k] >= 3} label={`Augmenter le coefficient du ${nom}`}>+</Btn>
              </div>
            )}
          </div>
        ))}
        <div className="min-w-0 overflow-x-auto rounded-lg bg-sky-50 p-2 text-center" aria-live="polite"><Riche texte={`$${gauche}\\rightarrow ${droite}$`} /></div>
        {interactif && mode !== "defis" && <Btn plein onClick={() => set({ controle: true })}>Vérifier les conservations</Btn>}
        {mode !== "defis" && e.controle && <Retour ok={juste(e)}>{message(e)}</Retour>}
      </Carte>
    </Grille>
  );
}

const remplie = (rx: RxId): Partial<E> => {
  const c = RX[rx];
  const g = Object.entries(c.g), d = Object.entries(c.d);
  return { rx, ca: c.ca, cb: c.cb, r1: g[0][0], k1: g[0][1], r2: g[1]?.[0] ?? "", k2: g[1]?.[1] ?? 1, p1: d[0][0], k3: d[0][1], p2: d[1]?.[0] ?? "", k4: d[1]?.[1] ?? 1, controle: true };
};
const cote = (m: Record<string, number>) => Object.entries(m).filter(([, k]) => k > 0).map(([s, k]) => `${k > 1 ? `${k}\\,` : ""}\\mathrm{${ESP[s].tex}}`).join("+");
const latex = (rx: RxId) => `$${cote(RX[rx].g)}\\rightarrow ${cote(RX[rx].d)}$`;
const DEMI = [["CH_3COOH", "CH_3COO^-"], ["HCOOH", "HCOO^-"], ["NH_4^+", "NH_3"], ["H_3O^+", "H_2O"], ["H_2O", "HO^-"], ["C_6H_5COOH", "C_6H_5COO^-"]];
const OFFICIELS = ["fort", "ethan", "nh3"] as const;

const def: ExperienceRab<E> = {
  num: 2,
  titre: "Construire une équation",
  resume: "Choisis les couples, additionne les demi-équations et vérifie éléments et charges.",
  objectifs: [1],
  hypotheses: ["L'acide chlorhydrique contient $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ ; la soude contient $\\mathrm{Na^+}$ et $\\mathrm{HO^-}$.", "Les ions qui ne réagissent pas (spectateurs) ne figurent pas dans l'équation.", "Les trois dosages du programme ont trois équations différentes."],
  defaut: { rx: "ethan", ...VIDE },
  Atelier,
  etapes: [
    { question: "Quels sont les couples en présence ?", explication: "On verse de la soude dans l'acide éthanoïque. L'acide appartient au couple éthanoïque/éthanoate, l'ion hydroxyde au couple eau/hydroxyde.", relation: "$\\mathrm{CH_3COOH}/\\mathrm{CH_3COO^-}\\quad\\mathrm{H_2O}/\\mathrm{HO^-}$", conclusion: "On identifie d'abord les deux couples.", etat: { rx: "ethan", ...VIDE } },
    { question: "Comment écrire les demi-équations ?", explication: "L'acide cède un proton ; la base en capte un.", relation: "$\\mathrm{CH_3COOH}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{H^+}$ et $\\mathrm{HO^-}+\\mathrm{H^+}\\rightarrow\\mathrm{H_2O}$", conclusion: "Le proton cédé par l'un est capté par l'autre.", etat: { rx: "ethan", ...VIDE, ca: "ethan", cb: "eau" } },
    { question: "Quelle est l'équation-bilan ?", equation: latex("ethan"), explication: "On additionne les deux demi-équations et on supprime le proton.", conclusion: "On contrôle : chaque élément et la charge totale sont conservés.", etat: remplie("ethan") },
    { question: "Les deux autres dosages ont-ils la même équation ?", equation: latex("nh3"), explication: "Non. Avec l'ammoniac, le réactif dosé est la base et le réactif versé apporte $\\mathrm{H_3O^+}$.", relation: latex("fort"), conclusion: "Acide fort et base forte, acide faible et base forte, base faible et acide fort : trois équations.", etat: remplie("nh3") },
    { question: "Synthèse : la méthode en quatre temps", explication: "Écrire les couples, écrire les demi-équations, additionner, vérifier les éléments et les charges.", relation: "$\\text{Acide}_1+\\text{Base}_2\\rightarrow\\text{Base}_1+\\text{Acide}_2$", conclusion: "Les ions spectateurs restent hors de l'équation.", etat: remplie("fort") },
  ],
  guidees: [
    { id: "g2-1", titre: "Acide chlorhydrique et soude", situation: "On verse de la soude dans de l'acide chlorhydrique.", hypothese: "Quels ions réagissent, à ton avis ?", prediction: { question: "Combien de molécules d'eau écrira-t-on à droite ?", choix: ["une", "trois", "deux"], bonne: 2 }, depart: { rx: "fort", ...VIDE }, manipulation: "Choisis les couples, les espèces et les coefficients, puis vérifie les conservations.", manipulee: (e) => e.rx === "fort" && juste(e), solution: remplie("fort"), observation: (e) => `La charge totale vaut ${total(cotes(e).g, (s) => s.q)} à gauche et ${total(cotes(e).d, (s) => s.q)} à droite ; les atomes d'hydrogène sont au nombre de ${total(cotes(e).g, (s) => s.at.H ?? 0)} de chaque côté.`, exploitation: { question: "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ :", choix: ["sont spectateurs", "sont consommés", "sont formés"], bonne: 0, explication: "Ils sont présents avant et après, sans changer." }, conclusion: latex("fort") },
    { id: "g2-2", titre: "Acide éthanoïque et soude", situation: "On verse de la soude dans une solution d'acide éthanoïque.", hypothese: "Doit-on écrire CH₃COOH ou H₃O⁺ dans l'équation ?", prediction: { question: "Le réactif acide de l'équation est :", choix: ["l'ion hydronium", "la molécule d'acide éthanoïque", "l'ion éthanoate"], bonne: 1 }, depart: { rx: "ethan", ...VIDE }, manipulation: "Construis l'équation et vérifie les conservations.", manipulee: (e) => e.rx === "ethan" && juste(e), solution: remplie("ethan"), observation: (e) => `Il y a ${total(cotes(e).g, (s) => s.at.C ?? 0)} atomes de carbone de chaque côté et une charge totale de ${total(cotes(e).g, (s) => s.q)}.`, exploitation: { question: "Pourquoi écrit-on $\\mathrm{CH_3COOH}$ ?", choix: ["Parce qu'il est plus lourd", "Parce que l'eau l'interdit", "Parce que l'acide faible est surtout sous forme de molécules"], bonne: 2, explication: "Un acide faible s'ionise très peu : la molécule est l'espèce majoritaire." }, conclusion: latex("ethan") },
    { id: "g2-3", titre: "Ammoniac et acide chlorhydrique", situation: "On verse de l'acide chlorhydrique dans une solution d'ammoniac.", hypothese: "Quelle espèce capte le proton ?", prediction: { question: "Le produit contenant l'azote sera :", choix: ["$\\mathrm{NH_4^+}$", "$\\mathrm{NH_3}$", "$\\mathrm{NH_2^-}$"], bonne: 0 }, depart: { rx: "nh3", ...VIDE }, manipulation: "Construis l'équation et vérifie les conservations.", manipulee: (e) => e.rx === "nh3" && juste(e), solution: remplie("nh3"), observation: (e) => `La charge totale vaut ${total(cotes(e).g, (s) => s.q)} de chaque côté : elle est portée à droite par l'ion ammonium.`, exploitation: { question: "Ici, l'acide du mélange réactionnel est :", choix: ["$\\mathrm{NH_3}$", "$\\mathrm{H_3O^+}$", "$\\mathrm{Cl^-}$"], bonne: 1, explication: "H₃O⁺ cède un proton à NH₃." }, conclusion: latex("nh3") },
    { id: "g2-4", titre: "Repérer une erreur", situation: "Un élève écrit l'équation avec l'éthanoate de sodium et l'acide chlorhydrique.", hypothese: "Que faut-il enlever de l'écriture ?", prediction: { question: "Dans l'équation-bilan, les ions sodium :", choix: ["apparaissent à gauche", "apparaissent à droite", "n'apparaissent pas"], bonne: 2 }, depart: { rx: "ethanoate", ...VIDE, r1: "ac", r2: "hcl", p1: "ach", p2: "cl" }, manipulation: "Vérifie d'abord cette écriture, puis corrige-la et choisis les couples.", manipulee: (e) => e.rx === "ethanoate" && juste(e), solution: remplie("ethanoate"), observation: () => "La bonne écriture ne contient que les espèces qui échangent le proton : l'ion éthanoate, l'ion hydronium et leurs conjuguées.", exploitation: { question: "Une équation équilibrée est-elle toujours la bonne ?", choix: ["Non : les espèces écrites doivent être celles qui réagissent en solution", "Oui, toujours", "Oui, si elle contient des ions"], bonne: 0, explication: "Conservation et espèces réelles sont deux contrôles différents." }, conclusion: latex("ethanoate") },
  ],
  defis: [
    { id: "d2-1", niveau: "decouverte", tirer: (r) => { const [a, b] = choisir(r, DEMI); const A = `\\mathrm{${a}}`, B = `\\mathrm{${b}}`, H = "\\mathrm{H^+}"; return { id: "d2-1", niveau: "decouverte", titre: "La bonne demi-équation", consigne: "Choisis la demi-équation où l'acide cède un proton.", donnees: [`Couple $${A}/${B}$`], saisie: "choix", choix: melanger(r, `$${A}\\rightarrow ${B}+${H}$`, [`$${B}\\rightarrow ${A}+${H}$`, `$${A}+${H}\\rightarrow ${B}$`, `$${A}\\rightarrow ${B}+\\mathrm{e^-}$`]), indices: ["Dans un couple, la forme acide est écrite en premier.", "Vérifie la charge de chaque côté."], correction: `$${A}\\rightarrow ${B}+${H}$ : la charge et les éléments sont conservés.` }; } },
    { id: "d2-2", niveau: "decouverte", tirer: (r) => { const rx = choisir(r, IDS); const c = RX[rx]; const g = cote(c.g), d = cote(c.d); const autres = [`$${g}\\rightarrow ${cote({ ...c.d, h2o: c.d.h2o + 1 })}$`, `$${g}\\rightarrow ${cote({ ...c.d, h2o: c.d.h2o - 1 })}+\\mathrm{H^+}$`, `$${g}+\\mathrm{HO^-}\\rightarrow ${d}$`]; return { id: "d2-2", niveau: "decouverte", titre: "Conservations", consigne: "Quelle équation conserve les éléments et la charge ?", donnees: [c.nom], saisie: "choix", choix: melanger(r, latex(rx), autres), indices: ["Compte d'abord les atomes d'oxygène et d'hydrogène.", "Compare ensuite la charge totale à gauche et à droite."], correction: `La bonne équation est ${latex(rx)}.` }; } },
    { id: "d2-3", niveau: "application", tirer: (r) => { const rx = choisir(r, OFFICIELS); return { id: "d2-3", niveau: "application", titre: "Écrire un dosage du programme", consigne: `Construis l'équation du mélange « ${RX[rx].nom.replace(" (dosage au programme)", "")} ».`, donnees: ["Choisis les deux couples, les espèces et les coefficients."], saisie: "etat", etat: { depart: { rx, ...VIDE }, cible: (e) => e.rx === rx && juste(e), solution: remplie(rx), consigneCommande: "Utilise les listes et les boutons de coefficient." }, indices: ["Demande-toi quelle espèce est vraiment présente dans chaque solution.", "Écris les deux demi-équations avant l'équation-bilan."], correction: `Équation : ${latex(rx)}.` }; } },
    { id: "d2-4", niveau: "application", tirer: (r) => { const rx = choisir(r, ["nh4", "ethanoate"] as const); return { id: "d2-4", niveau: "application", titre: "Une réaction nouvelle", consigne: `Construis l'équation du mélange « ${RX[rx].nom} ».`, donnees: ["Les ions spectateurs ne sont pas écrits."], saisie: "etat", etat: { depart: { rx, ...VIDE }, cible: (e) => e.rx === rx && juste(e), solution: remplie(rx), consigneCommande: "Utilise les listes et les boutons de coefficient." }, indices: ["Un sel apporte des ions : lequel est un acide ou une base ?", "L'autre ion du sel est spectateur."], correction: `Équation : ${latex(rx)}.` }; } },
    { id: "d2-5", niveau: "raisonnement", tirer: (r) => { const rx = choisir(r, IDS); const spect = { fort: "Na⁺ et Cl⁻", ethan: "Na⁺ seulement", nh3: "Cl⁻ seulement", nh4: "Na⁺ et Cl⁻", ethanoate: "Na⁺ et Cl⁻" }[rx]; const toutes = ["Na⁺ et Cl⁻", "Na⁺ seulement", "Cl⁻ seulement", "Aucun"]; return { id: "d2-5", niveau: "raisonnement", titre: "Les spectateurs", consigne: "Quels ions sont spectateurs dans ce mélange ?", donnees: [RX[rx].nom.replace(" (dosage au programme)", "")], saisie: "choix", choix: melanger(r, spect, toutes.filter((x) => x !== spect)), indices: ["Écris les ions contenus dans chacune des deux solutions.", "Un ion spectateur ne figure pas dans l'équation-bilan."], correction: `Équation : ${latex(rx)}. Ions spectateurs : ${spect}.` }; } },
    { id: "d2-6", niveau: "raisonnement", tirer: (r) => { const rx = choisir(r, ["fort", "ethan"] as const); const c = surGrille(r, 5, 20, 1); const v = surGrille(r, 6, 18, 0.5); const n = arrondi((c * v) / 1000, 4); const att = rx === "fort" ? 2 * n : n; return { id: "d2-6", niveau: "raisonnement", titre: "Lire les coefficients", consigne: "Quelle quantité d'eau (en mmol) la réaction forme-t-elle si tout l'ion hydroxyde réagit ?", donnees: [RX[rx].nom.replace(" (dosage au programme)", ""), `Soude versée : $C=${c}\\cdot10^{-3}$ mol/L, $V=${String(v).replace(".", ",")}$ mL`, "L'acide est en excès."], saisie: "nombre", nombre: { attendu: att, tolRel: 0.02, unite: "mmol" }, indices: ["Écris l'équation et lis les coefficients.", "Calcule d'abord la quantité d'ions hydroxyde apportée."], correction: `Équation : ${latex(rx)}. $n(\\mathrm{HO^-})=CV=${String(n).replace(".", "{,}")}$ mmol, donc $n(\\mathrm{H_2O})$ formée $=${String(arrondi(att, 4)).replace(".", "{,}")}$ mmol.` }; } },
  ],
};
export default def;

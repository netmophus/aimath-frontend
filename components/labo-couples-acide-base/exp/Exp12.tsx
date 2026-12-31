"use client";

/** Expérience 12 — Du pH à la composition d'une solution, pas à pas. */
import { KE, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { abondance, acideFaible, baseFaible } from "@/lib/couplesAcideBase/moteur";
import { dec, pourcent, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Alerte, Btn, Carte, ChampNombre, CurseurNombre, Grille, Riche, Selecteur } from "../commun";
import { fx, melanger, nb } from "./aide07-12";

type Sys = "methanoique" | "ethanoique" | "benzoique" | "nh4cl" | "nh3";
interface E {
  sys: Sys;
  x: number;
  /** pH imposé par l'énoncé (vide : pH simulé). */
  ph: string;
  /** Nombre d'étapes résolues. */
  pas: number;
  rep: string;
  essai: boolean;
  comparer: boolean;
}
const SYSTEMES: Record<Sys, { libelle: string; id: CoupleId; base: boolean; spectateur: string }> = {
  methanoique: { libelle: "Acide méthanoïque", id: "methanoique", base: false, spectateur: "" },
  ethanoique: { libelle: "Acide éthanoïque", id: "ethanoique", base: false, spectateur: "" },
  benzoique: { libelle: "Acide benzoïque", id: "benzoique", base: false, spectateur: "" },
  nh4cl: { libelle: "Chlorure d'ammonium", id: "ammonium", base: false, spectateur: "Cl⁻" },
  nh3: { libelle: "Ammoniac", id: "ammonium", base: true, spectateur: "" },
};
const OPTIONS = (Object.keys(SYSTEMES) as Sys[]).map((id) => ({ id, libelle: SYSTEMES[id].libelle }));

/** [H₃O⁺] avec l'autoprotolyse (moteur) et sans (équation du second degré). */
function comparaison(sys: Sys, C: number) {
  const { id, base } = SYSTEMES[sys];
  const pKa = couple(id).pKa;
  const s = base ? baseFaible(C, pKa) : acideFaible(C, pKa);
  const K = base ? KE / 10 ** -pKa : 10 ** -pKa;
  const y = (2 * K * C) / (K + Math.sqrt(K * K + 4 * K * C));
  const h0 = base ? KE / y : y;
  return { s, h0, ecart: Math.abs(h0 - s.h) / s.h };
}

/** Résolution à partir du pH ; `refus` explique pourquoi des données sont impossibles. */
function resoudre(e: E) {
  const sy = SYSTEMES[e.sys];
  const C = 10 ** e.x;
  let pH = Number(comparaison(e.sys, C).s.pH.toFixed(6));
  if (e.ph.trim() !== "") {
    const l = lireNombre(e.ph, { min: 0, max: 14, nom: "Le pH" });
    if (!l.ok) return { sy, C, pH, refus: l.raison };
    pH = l.valeur;
  }
  const h = 10 ** -pH;
  const oh = KE / h;
  const conj = sy.base ? oh - h : h - oh;
  if (conj <= 0) return { sy, C, pH, refus: `Données impossibles : ${sy.base ? "une solution d'ammoniac seul est basique (pH > 7)" : "une solution de cet acide seul a un pH inférieur à 7"}. Le calcul donnerait une concentration négative ou nulle.` };
  if (conj >= C) return { sy, C, pH, refus: "Données impossibles : avec ce pH, la forme conjuguée dépasserait la concentration apportée C, et l'autre forme aurait une concentration négative." };
  const reste = C - conj;
  const ka = sy.base ? (h * reste) / conj : (h * conj) / reste;
  return { sy, C, pH, refus: "", h, oh, conj, reste, ka };
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const r = resoudre(e);
  const c = couple(SYSTEMES[e.sys].id);
  const base = SYSTEMES[e.sys].base;
  const conjTxt = base ? c.acideTxt : c.baseTxt;
  const resteTxt = base ? c.baseTxt : c.acideTxt;
  const etapes = r.refus === "" && r.h !== undefined ? [
    { q: "[H₃O⁺]", v: r.h, f: "$[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}$" },
    { q: "[OH⁻]", v: r.oh, f: "$[\\mathrm{OH^-}]=K_e/[\\mathrm{H_3O^+}]$" },
    { q: `[${conjTxt}]`, v: r.conj, f: base ? "électroneutralité : $[\\mathrm{NH_4^+}]=[\\mathrm{OH^-}]-[\\mathrm{H_3O^+}]$" : "électroneutralité : forme basique $=[\\mathrm{H_3O^+}]-[\\mathrm{OH^-}]$" },
    { q: `[${resteTxt}]`, v: r.reste, f: "conservation de la matière : $C$ moins la forme conjuguée" },
    { q: "Ka du couple", v: r.ka, f: "$K_a=\\dfrac{[\\mathrm{Base}][\\mathrm{H_3O^+}]}{[\\mathrm{Acide}]}$" },
  ] : [];
  const courante = etapes[e.pas];
  const l = lireNombre(e.rep);
  const juste = !!courante && l.ok && Math.abs(l.valeur - courante.v) <= 0.05 * courante.v;
  const raz = { pas: 0, rep: "", essai: false };
  const cmp = comparaison(e.sys, r.C);
  const fini = etapes.length > 0 && e.pas >= etapes.length;
  const especes: Array<[string, number]> = fini && r.h !== undefined ? [[resteTxt, r.reste], [conjTxt, r.conj], ["H₃O⁺", r.h], ["OH⁻", r.oh], ...(SYSTEMES[e.sys].spectateur ? [[SYSTEMES[e.sys].spectateur, r.C] as [string, number]] : [])] : [];
  const cmax = Math.max(1e-30, ...especes.map((x) => x[1]));
  return (
    <Grille>
      <Carte titre="Données">
        <Selecteur etiquette="Solution" valeur={e.sys} options={OPTIONS} onChange={(sys) => set({ sys, ph: "", ...raz })} disabled={!interactif} />
        <CurseurNombre etiquette="Concentration apportée C" valeur={e.x} min={-7} max={0} pas={0.1} format={(v) => sciTxt(10 ** v)} unite="mol/L" onChange={(x) => set({ x, ph: "", ...raz })} disabled={!interactif} />
        <ChampNombre etiquette="Autre pH à tester (vide : pH simulé)" valeur={e.ph} onChange={(ph) => set({ ph, ...raz })} disabled={!interactif} invite="Facultatif" />
        <p className="m-0 font-bold text-[#102A66]">pH = {dec(r.pH, 4)} ; C = {sciTxt(r.C, 3)} mol/L ; Ke = 10⁻¹⁴</p>
        {r.refus && <Alerte>{r.refus}</Alerte>}
        <div><Btn pressed={e.comparer} disabled={!interactif} onClick={() => set({ comparer: !e.comparer })}>{e.comparer ? "Masquer la comparaison" : "Avec ou sans autoprotolyse de l'eau"}</Btn></div>
        {e.comparer && (
          <div aria-live="polite" className="rounded-lg bg-sky-50 p-2">
            <p className="m-0">Solution simulée à cette concentration :</p>
            <p className="m-0">avec l&apos;eau : [H₃O⁺] = {sciTxt(cmp.s.h, 3)} mol/L</p>
            <p className="m-0">sans l&apos;eau : [H₃O⁺] = {sciTxt(cmp.h0, 3)} mol/L</p>
            <p className="m-0 font-bold">Écart relatif : {pourcent(cmp.ecart)} {cmp.ecart > 0.05 ? "— l'autoprotolyse ne peut pas être négligée." : "— autoprotolyse négligeable ici."}</p>
          </div>
        )}
      </Carte>
      <Carte titre="Résolution pas à pas">
        {etapes.length === 0 && <p className="m-0">Corrige les données pour lancer la résolution.</p>}
        <ol className="!m-0 !list-decimal !pl-5">
          {etapes.slice(0, e.pas).map((x) => (
            <li key={x.q} className="!mb-1 min-w-0 overflow-x-auto"><Riche texte={x.f} /><br /><strong>{x.q} ≈ {sciTxt(x.v, 3)}</strong></li>
          ))}
        </ol>
        {courante && (
          <>
            <ChampNombre etiquette={`Étape ${e.pas + 1} : calcule ${courante.q} (à 5 % près)`} valeur={e.rep} onChange={(rep) => set({ rep })} disabled={!interactif} invite="Ex. 1,3e-3" />
            <div className="flex flex-wrap gap-2">
              <Btn plein disabled={!interactif || !l.ok} onClick={() => set(juste ? { pas: e.pas + 1, rep: "", essai: false } : { essai: true })}>Vérifier</Btn>
              <Btn disabled={!interactif || !e.essai} onClick={() => set({ pas: e.pas + 1, rep: "", essai: false })}>Montrer cette étape</Btn>
            </div>
            {e.essai && !juste && <p role="status" className="m-0 text-amber-800">Pas encore : relis la relation à utiliser à cette étape.</p>}
          </>
        )}
        {fini && r.ka !== undefined && (
          <>
            <p className="m-0 font-bold">pKa = −log Ka ≈ {dec(-Math.log10(r.ka))} (cours : {dec(c.pKa)})</p>
            <p className="m-0">Ions spectateurs : {SYSTEMES[e.sys].spectateur || "aucun"}.</p>
            {Math.abs(-Math.log10(r.ka) - c.pKa) > 0.1 && <Alerte>Ces données ne correspondent pas à ce couple : le pKa trouvé diffère de celui du cours.</Alerte>}
            <ul aria-label="Composition" className="!m-0 !list-disc !pl-5">
              {especes.map(([n, v]) => <li key={n} className="!mb-0">{n} : {sciTxt(v, 3)} mol/L, {abondance(v, cmax) === "ultra-minoritaire" ? "très rare" : abondance(v, cmax)}</li>)}
            </ul>
          </>
        )}
      </Carte>
    </Grille>
  );
}

const depart = (sys: Sys, x: number): E => ({ sys, x, ph: "", pas: 0, rep: "", essai: false, comparer: false });
const gap = (e: E) => comparaison(e.sys, 10 ** e.x).ecart;
const SIM = (e: E) => comparaison(e.sys, 10 ** e.x).s;

const def: ExperienceCab<E> = {
  num: 12,
  titre: "Du pH à la composition",
  resume: "À partir du pH et de la concentration apportée, retrouve pas à pas la composition et $K_a$.",
  objectifs: [2, 3, 7, 8, 10],
  hypotheses: ["25 °C, $K_e=10^{-14}$, solutions diluées d'un seul soluté.", "Le pH simulé est donné avec quatre décimales pour que les calculs restent cohérents ; un pH réel est mesuré moins précisément."],
  defaut: depart("ethanoique", -1),
  Atelier,
  etapes: [
    { question: "Que donne directement le pH ?", explication: "Le pH donne la concentration en ions hydronium.", relation: "$[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}$", conclusion: "C'est toujours la première étape.", etat: { pas: 1 } },
    { question: "Comment obtenir les ions hydroxyde ?", explication: "Le produit ionique de l'eau relie les deux ions.", relation: "$[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}$", conclusion: "Ils sont très rares en milieu acide, mais présents.", etat: { pas: 2 } },
    { question: "Comment trouver la base conjuguée ?", explication: "La solution est électriquement neutre.", relation: "$[\\mathrm{CH_3COO^-}]=[\\mathrm{H_3O^+}]-[\\mathrm{OH^-}]$", conclusion: "Puis la conservation de la matière donne la forme acide.", etat: { pas: 4 } },
    { question: "Comment remonter à la constante ?", explication: "Toutes les concentrations sont connues.", relation: "$\\mathrm{p}K_a=-\\log K_a$", conclusion: "On retrouve le pKa du couple éthanoïque.", etat: { pas: 5 } },
    { question: "Peut-on toujours oublier l'eau ?", explication: "Pour une solution très diluée de chlorure d'ammonium, l'eau fournit la plupart des ions hydronium.", conclusion: "En solution très diluée, l'autoprotolyse de l'eau compte.", etat: { sys: "nh4cl", x: -6, comparer: true } },
  ],
  guidees: [
    { id: "g12-1", titre: "Les ions de l'eau", situation: "Une solution d'acide éthanoïque à 0,1 mol/L dont on connaît le pH.", hypothese: "Que peux-tu calculer à partir du seul pH ?", prediction: { question: "Les ions les plus rares de cette solution sont :", choix: ["H₃O⁺", "CH₃COO⁻", "OH⁻"], bonne: 2 }, depart: depart("ethanoique", -1), manipulation: "Réussis les deux premières étapes.", manipulee: (e) => e.ph.trim() === "" && e.sys === "ethanoique" && e.pas >= 2, observation: (e) => `[H₃O⁺] ≈ $${texNb(SIM(e).h)}$ mol/L et [OH⁻] ≈ $${texNb(SIM(e).oh)}$ mol/L.`, exploitation: { question: "Le produit de ces deux concentrations vaut :", choix: ["$10^{-14}$", "$10^{-7}$", "1"], bonne: 0, explication: "C'est le produit ionique de l'eau à 25 °C." }, conclusion: "Le pH donne les deux ions de l'eau." },
    { id: "g12-2", titre: "Retrouver Ka", situation: "Une solution d'acide méthanoïque à 0,1 mol/L.", hypothese: "Un seul pH suffit-il à retrouver la constante d'acidité ?", prediction: { question: "Pour calculer Ka, il faut aussi connaître :", choix: ["la couleur", "la concentration apportée C", "le volume du bécher"], bonne: 1 }, depart: depart("methanoique", -1), manipulation: "Résous les cinq étapes.", manipulee: (e) => Math.abs(e.x + 1) < 0.05 && e.sys === "methanoique" && e.pas >= 5 && e.ph === "", observation: (e) => { const s = SIM(e); return `On trouve $K_a\\approx ${texNb((s.h * s.base) / s.acide)}$, soit $\\mathrm{p}K_a\\approx 3{,}75$.`; }, exploitation: { question: "L'espèce dissoute majoritaire est :", choix: ["HCOO⁻", "H₃O⁺", "HCOOH"], bonne: 2, explication: "L'acide faible est peu transformé." }, conclusion: "pH et C déterminent toute la composition." },
    { id: "g12-3", titre: "Solution très diluée", situation: "Du chlorure d'ammonium à 0,01 mol/L, puis beaucoup plus dilué.", hypothese: "Peut-on toujours négliger l'eau ?", prediction: { question: "À 10⁻⁶ mol/L, négliger l'autoprotolyse donne un résultat :", choix: ["très faux", "exact", "faux de 0,1 % seulement"], bonne: 0 }, depart: depart("nh4cl", -2), manipulation: "Règle C sur 1·10⁻⁶ mol/L et affiche la comparaison.", manipulee: (e) => e.sys === "nh4cl" && e.comparer && e.x <= -5.95, observation: (e) => `Écart relatif sur [H₃O⁺] : ${pourcent(gap(e))}.`, exploitation: { question: "Dans ce cas, les ions hydronium viennent surtout :", choix: ["de l'ion chlorure", "de l'eau", "de l'ammoniac"], bonne: 1, explication: "La solution est si diluée et NH₄⁺ si faible que l'eau domine." }, conclusion: "Une approximation se vérifie toujours." },
    { id: "g12-4", titre: "Des données impossibles", situation: "Un énoncé annonce une solution d'acide éthanoïque à 0,001 mol/L de pH 2.", hypothese: "Ces données sont-elles possibles ?", prediction: { question: "Un tel énoncé est :", choix: ["correct", "correct si on agite", "impossible"], bonne: 2 }, depart: depart("ethanoique", -3), manipulation: "Saisis le pH 2 dans « Autre pH à tester » et lis le message.", manipulee: (e) => { const l = lireNombre(e.ph); return l.ok && Math.abs(l.valeur - 2) < 0.01 && resoudre(e).refus !== ""; }, observation: (e) => resoudre(e).refus, exploitation: { question: "À pH 2, [H₃O⁺] comparée à C = 0,001 mol/L est :", choix: ["dix fois plus grande", "égale", "dix fois plus petite"], bonne: 0, explication: "Un acide monoprotique ne peut pas fournir plus d'ions hydronium que sa concentration apportée (hors eau)." }, conclusion: "On vérifie la cohérence des données avant de calculer." },
  ],
  defis: [
    { id: "d12-1", niveau: "decouverte", tirer: (r) => { const pH = surGrille(r, 2.2, 5.8, 0.1); return { id: "d12-1", niveau: "decouverte", titre: "Du pH aux ions", consigne: "Calcule [H₃O⁺] (deux chiffres significatifs).", donnees: [`$\\mathrm{pH}=${fx(pH, 1)}$`], saisie: "nombre", nombre: { attendu: 10 ** -pH, tolRel: 0.05, unite: "mol/L" }, indices: ["Le pH est lié à une puissance de dix.", "L'exposant est l'opposé du pH."], correction: `$[\\mathrm{H_3O^+}]=10^{-${fx(pH, 1)}}\\approx ${texNb(10 ** -pH)}$ mol/L.` }; } },
    { id: "d12-2", niveau: "decouverte", tirer: (r) => { const n = entier(r, 2, 4); return { id: "d12-2", niveau: "decouverte", titre: "Données possibles ?", consigne: "Quel pH est possible pour cette solution d'acide faible ?", donnees: [`Acide éthanoïque seul, $C=10^{-${n}}$ mol/L`], saisie: "choix", choix: melanger(r, `${dec(acideFaible(10 ** -n, 4.76).pH, 1)}`, [`${dec(n - 1, 1)}`, "8,0"]), indices: ["La solution d'un acide est acide.", "Un acide faible ne donne pas plus d'ions hydronium qu'un acide fort de même concentration."], correction: `Il faut $\\mathrm{pH}<7$ et $[\\mathrm{H_3O^+}]<C$, donc $\\mathrm{pH}>${n}$.` }; } },
    { id: "d12-3", niveau: "application", tirer: (r) => { const C = surGrille(r, 0.02, 0.2, 0.01); const pH = Number(acideFaible(C, 4.76).pH.toFixed(2)); const v = C - 10 ** -pH; return { id: "d12-3", niveau: "application", titre: "La forme acide", consigne: "Calcule [CH₃COOH] (trois chiffres significatifs).", donnees: [`Acide éthanoïque, $C=$ ${nb(C, 2)} mol/L`, `$\\mathrm{pH}=${fx(pH)}$`], saisie: "nombre", nombre: { attendu: v, tolRel: 0.02, unite: "mol/L" }, indices: ["Calcule d'abord la concentration de l'ion éthanoate.", "Retranche-la de la concentration apportée."], correction: `$[\\mathrm{CH_3COO^-}]\\approx10^{-${fx(pH)}}$, puis $[\\mathrm{CH_3COOH}]=C-[\\mathrm{CH_3COO^-}]\\approx ${texNb(v, 3)}$ mol/L.` }; } },
    { id: "d12-4", niveau: "application", tirer: (r) => { const C = surGrille(r, 0.02, 0.2, 0.01); const pH = Number(acideFaible(C, 4.2).pH.toFixed(2)); const h = 10 ** -pH; const ka = (h * h) / (C - h); return { id: "d12-4", niveau: "application", titre: "Une constante d'après le pH", consigne: "Calcule Ka (deux chiffres significatifs).", donnees: [`Solution d'un acide faible AH, $C=$ ${nb(C, 2)} mol/L`, `$\\mathrm{pH}=${fx(pH)}$ ; on néglige $[\\mathrm{OH^-}]$.`], saisie: "nombre", nombre: { attendu: ka, tolRel: 0.08 }, indices: ["Que valent les ions A⁻ d'après l'électroneutralité ?", "N'oublie pas de retrancher la partie transformée dans la forme acide."], correction: `$K_a=\\dfrac{h^2}{C-h}$ avec $h=10^{-${fx(pH)}}$ : $K_a\\approx ${texNb(ka)}$.` }; } },
    { id: "d12-5", niveau: "raisonnement", tirer: (r) => { const dilue = r() < 0.5; const n = dilue ? entier(r, 6, 7) : entier(r, 1, 2); return { id: "d12-5", niveau: "raisonnement", titre: "L'eau compte-t-elle ?", consigne: "Pour calculer le pH de ce chlorure d'ammonium, peut-on négliger l'autoprotolyse de l'eau ?", donnees: [`$C=10^{-${n}}$ mol/L, $K_a=5{,}6\\cdot10^{-10}$, $K_e=10^{-14}$`], saisie: "choix", choix: melanger(r, dilue ? "Non : l'eau apporte une part importante des ions" : "Oui : l'eau apporte une part négligeable des ions", [dilue ? "Oui : l'eau apporte une part négligeable des ions" : "Non : l'eau apporte une part importante des ions"]), indices: ["Compare le produit Ka × C avec Ke.", "Si les deux produits sont du même ordre, l'eau ne peut pas être oubliée."], correction: `$K_aC\\approx ${texNb(5.6e-10 * 10 ** -n)}$ ${dilue ? "n'est pas grand" : "est très grand"} devant $K_e=10^{-14}$.` }; } },
    { id: "d12-6", niveau: "raisonnement", tirer: () => ({ id: "d12-6", niveau: "raisonnement", titre: "Trouver la dilution critique", consigne: "Avec l'acide éthanoïque, trouve une concentration pour laquelle négliger l'eau fait une erreur de plus de 10 % sur [H₃O⁺], et affiche la comparaison.", donnees: ["$K_e=10^{-14}$, $\\mathrm{p}K_a=4{,}76$"], saisie: "etat", etat: { depart: depart("ethanoique", -2), cible: (e) => e.sys === "ethanoique" && e.comparer && gap(e) > 0.1, consigneCommande: "Agis sur la concentration et observe l'écart relatif." }, indices: ["De quel côté faut-il aller : solution concentrée ou diluée ?", "Cherche une concentration proche de celle des ions de l'eau pure."], correction: "Il faut une solution très diluée, de l'ordre de $10^{-7}$ mol/L." }) },
  ],
};
export default def;

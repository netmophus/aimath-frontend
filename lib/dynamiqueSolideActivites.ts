/**
 * Activités guidées du laboratoire de dynamique (phase 1) : chaque activité fixe des réglages, demande de manipuler puis de
 * conclure. Les questions sont calculées par le moteur (`lib/dynamiqueSolide.ts`) à partir des réglages de l'activité : aucune
 * réponse n'est écrite en dur.
 */
import { fr } from "@/lib/cinematique";
import type { Question } from "@/lib/dynamiqueExercices";
import {
  CHOC_DEFAUT,
  FORCE_MASSE_DEFAUT,
  PLAN_FROTTEMENT_DEFAUT,
  REGLE_DEFAUT,
  SOLIDE_DEFAUT,
  etatRegle,
  dureeRegle,
  accelerationDescente,
  accelerationForceMasse,
  accelerationMontee,
  angleLimiteAdherence,
  bilanChoc,
  energieCinetiqueDirecte,
  etatSolide,
  momentInertieG,
  masseSolide,
  normeVitesse,
  trajetForceMasse,
  type ParamsChoc,
  type ParamsForceMasse,
  type ParamsPlanFrottement,
  type ParamsRegle,
  type ParamsSolide,
} from "@/lib/dynamiqueSolide";

export interface Activite<P> {
  id: string;
  titre: string;
  /** ce que l'élève doit comprendre ou retrouver */
  objectif: string;
  /** ce que l'élève doit faire dans la simulation (manipulation) */
  consigne: string;
  /** conclusion scientifique, masquée au départ et dévoilée par l'élève */
  conclusion: string;
  /** réglages appliqués par le bouton « Appliquer les réglages » */
  reglages: Partial<P>;
  /** nom du résultat à observer / relever */
  observer: string;
  questions: Question[];
}

type ActiviteBrute<P> = Omit<Activite<P>, "objectif" | "conclusion">;

/** Objectif et conclusion de chaque activité (la conclusion est masquée tant que l'élève ne la demande pas). */
const TEXTES: Record<string, { objectif: string; conclusion: string }> = {
  force: { objectif: "Découvrir que, à masse constante, l'accélération est proportionnelle à la force.", conclusion: "ΣF = m a : à masse constante, a est proportionnelle à ΣF. Doubler la force double l'accélération." },
  masse: { objectif: "Comprendre le rôle de la masse comme mesure de l'inertie.", conclusion: "À force constante, a = F / m : l'accélération est inversement proportionnelle à la masse. La masse mesure l'inertie du solide." },
  releves: { objectif: "Retrouver la masse comme rapport F / a à partir de plusieurs mesures.", conclusion: "Quelle que soit la force, F / a reste égal à m : le relevé met en évidence la loi ΣF = m a. Sans force, la vitesse reste constante (principe d'inertie)." },
  frottement: { objectif: "Distinguer solide maintenu au repos et solide qui glisse, avec frottement statique et cinétique.", conclusion: "Au repos, le solide ne bouge que si |F| > μs m g ; le frottement statique équilibre alors F. En glissement, f = −μc m g sgn(v) et a = (F + f) / m." },
  sans: { objectif: "Retrouver a = g sin α sur un plan incliné sans frottement.", conclusion: "ΣF = P + N donne a = g sin α, indépendante de la masse ; la réaction N = m g cos α est perpendiculaire au plan." },
  equilibre: { objectif: "Trouver l'angle limite d'adhérence.", conclusion: "Le solide reste au repos tant que tan α ≤ μs, soit α ≤ arctan μs. Au repos, le frottement statique vaut m g sin α." },
  glissement: { objectif: "Calculer l'accélération d'un solide qui glisse avec frottement.", conclusion: "En glissement, f = μc N s'oppose au mouvement : a = g (sin α − μc cos α) pour une descente, inférieure à g sin α." },
  montee: { objectif: "Analyser une montée, l'arrêt et une éventuelle redescente.", conclusion: "Montée : a = g (sin α + μc cos α), dirigée vers le bas. À l'arrêt, le solide reste immobile si tan α ≤ μs ; sinon il redescend et le frottement change de sens." },
  elastique: { objectif: "Observer un choc parfaitement élastique.", conclusion: "Choc élastique : p et Ec se conservent. Pour deux masses égales, les vitesses s'échangent." },
  mou: { objectif: "Observer un choc parfaitement inélastique (accrochage).", conclusion: "p se conserve : (m1 + m2) v' = m1 v1 + m2 v2. Les mobiles ont la même vitesse, celle du centre d'inertie ; de l'énergie cinétique est dissipée." },
  separation: { objectif: "Étudier la séparation de deux chariots par un ressort.", conclusion: "Système initialement au repos : p reste nulle, mB vB + mA vA = 0. Le plus léger va le plus vite ; l'énergie élastique devient énergie cinétique." },
  energie: { objectif: "Comparer la quantité de mouvement et l'énergie cinétique selon le coefficient de restitution.", conclusion: "p se conserve toujours pour un système isolé ; l'énergie cinétique ne se conserve que si e = 1. La perte est maximale pour e = 0." },
  translation: { objectif: "Reconnaître une translation : tous les points ont la même vitesse.", conclusion: "En translation, chaque point a le vecteur vitesse de G ; p = M vG." },
  rotation: { objectif: "Reconnaître la rotation autour de G.", conclusion: "Rotation pure : vG = 0 et v = ω × r pour un point à la distance r de G ; p = 0 car Σ mi GAi = 0." },
  composition: { objectif: "Composer translation de G et rotation autour de G.", conclusion: "v = vG + ω ∧ GA ; p = M vG ; Ec = ½ M vG² + ½ J ω² (théorème de König)." },
  "regle-lancer": { objectif: "Décrire le lancer d'une règle : G suit une parabole, la règle tourne uniformément.", conclusion: "Dans un champ uniforme sans frottement, G a un mouvement de chute libre (parabole) quel que soit le mouvement de rotation ; θ(t) = θ0 + ω t ; AB reste constante." },
  "regle-omega": { objectif: "Montrer que la rotation ne modifie pas la trajectoire de G.", conclusion: "Pour les mêmes conditions initiales de G, les trajectoires de G sont identiques ; seules celles des extrémités A et B changent." },
  "regle-sol": { objectif: "Prévoir le premier contact avec le sol.", conclusion: "Le contact a lieu quand l'extrémité la plus basse atteint y = 0 : l'instant dépend de ω et de θ0, pas seulement de la chute de G." },
};
function enrichir<P>(l: Array<ActiviteBrute<P>>): Array<Activite<P>> {
  return l.map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) }));
}

const nombre = (id: string, enonce: string, unite: string, attendu: number, explication: string, tol = 0.02): Question => ({ id, type: "nombre", enonce, unite, attendu, tol, explication });
const choix = (id: string, enonce: string, options: string[], attendu: number, explication: string): Question => ({ id, type: "choix", enonce, options, attendu, explication });

// --- Force et masse ---------------------------------------------------------------------------------------------------

function brutForceMasse(): Array<ActiviteBrute<ParamsForceMasse>> {
  const b = FORCE_MASSE_DEFAUT;
  const r1: Partial<ParamsForceMasse> = { g: 10, v0: 0, m: 2, F: 4, mus: 0, muk: 0 };
  const a1 = accelerationForceMasse({ ...b, ...r1 });
  const a1b = accelerationForceMasse({ ...b, ...r1, F: 8 });
  const r2: Partial<ParamsForceMasse> = { g: 10, v0: 0, m: 3, F: 12, mus: 0, muk: 0 };
  const a2 = accelerationForceMasse({ ...b, ...r2 });
  const a2b = accelerationForceMasse({ ...b, ...r2, m: 6 });
  const r3: Partial<ParamsForceMasse> = { g: 10, v0: 0, m: 2.5, F: 10, tF: 3, mus: 0, muk: 0 };
  const tr3 = trajetForceMasse({ ...b, ...r3 });
  const r4: Partial<ParamsForceMasse> = { g: 10, v0: 0, m: 4, F: 10, tF: 4, mus: 0.3, muk: 0.3 };
  const seuil = 0.3 * 4 * b.g;
  const a4 = accelerationForceMasse({ ...b, ...r4, F: 20 });
  return [
    {
      id: "force",
      titre: "Si la force double…",
      consigne: "Garde m = 2 kg, applique F = 4 N puis F = 8 N, et compare les accélérations lues dans les résultats.",
      reglages: r1,
      observer: "l'accélération a",
      questions: [
        nombre("fm1-a", "Pour m = 2 kg et F = 4 N sur une surface lisse, quelle est l'accélération ?", "m/s²", a1, `a = F / m = ${fr(4, 0)} / ${fr(2, 0)} = ${fr(a1, 2)} m/s².`),
        nombre("fm1-b", "Quelle est l'accélération avec F = 8 N (même masse) ?", "m/s²", a1b, `a = 8 / 2 = ${fr(a1b, 2)} m/s² : la force double, l'accélération double.`),
        choix("fm1-c", "À masse constante, l'accélération est…", ["proportionnelle à la force", "inversement proportionnelle à la force", "indépendante de la force"], 0, "La deuxième loi de Newton ΣF = m a donne a = F / m : a est proportionnelle à F."),
      ],
    },
    {
      id: "masse",
      titre: "Si la masse double…",
      consigne: "Garde F = 12 N, mesure l'accélération pour m = 3 kg puis m = 6 kg.",
      reglages: r2,
      observer: "l'accélération a",
      questions: [
        nombre("fm2-a", "Quelle est l'accélération de m = 3 kg soumise à F = 12 N ?", "m/s²", a2, `a = 12 / 3 = ${fr(a2, 2)} m/s².`),
        nombre("fm2-b", "Quelle est l'accélération pour m = 6 kg avec la même force ?", "m/s²", a2b, `a = 12 / 6 = ${fr(a2b, 2)} m/s² : la masse double, l'accélération est divisée par 2.`),
        choix("fm2-c", "La masse mesure…", ["l'inertie du solide : sa résistance au changement de vitesse", "la force qui s'exerce sur le solide", "la vitesse du solide"], 0, "Pour une même force, plus la masse est grande, plus l'accélération est petite : la masse caractérise l'inertie."),
      ],
    },
    {
      id: "releves",
      titre: "Retrouver m = F / a par des relevés",
      consigne: "Pour m = 2,5 kg, fais varier F (4, 8, 12 N), clique sur « Relever la mesure » à chaque fois et observe la colonne F / a.",
      reglages: r3,
      observer: "le rapport F / a",
      questions: [
        nombre("fm3-a", "Que vaut le rapport F / a, en kg, pour m = 2,5 kg ?", "kg", 2.5, "Comme a = F / m, le rapport F / a vaut toujours la masse : 2,5 kg, quelle que soit la force."),
        nombre("fm3-b", "Quelle est la vitesse atteinte à la fin de l'application de F = 10 N pendant 3 s (départ au repos, surface lisse) ?", "m/s", tr3.v(3), `v = a t = (10 / 2,5) × 3 = ${fr(tr3.v(3), 2)} m/s.`),
        choix("fm3-c", "Après la fin de la force, sur une surface lisse, le solide…", ["s'arrête immédiatement", "continue à vitesse constante (principe d'inertie)", "ralentit progressivement"], 1, "ΣF = 0 : le centre d'inertie a un mouvement rectiligne uniforme."),
      ],
    },
    {
      id: "frottement",
      titre: "Avec un frottement",
      consigne: "Prends m = 4 kg, μ = 0,3, puis F = 10 N et F = 20 N. Compare : le solide bouge-t-il ?",
      reglages: r4,
      observer: "le régime (bloqué ou glissant) et l'accélération",
      questions: [
        nombre("fm4-a", "Quelle force minimale faut-il dépasser pour mettre en mouvement ce solide (μ = 0,3, g = 10 m/s²) ?", "N", seuil, `μ m g = 0,3 × 4 × 10 = ${fr(seuil, 1)} N : en dessous, le frottement équilibre exactement la force appliquée.`),
        nombre("fm4-b", "Quelle est l'accélération pour F = 20 N ?", "m/s²", a4, `a = (F − μ m g) / m = (20 − ${fr(seuil, 0)}) / 4 = ${fr(a4, 2)} m/s².`),
        choix("fm4-c", "Pour F = 10 N (inférieure au seuil), le solide…", ["reste immobile, la résultante des forces est nulle", "accélère lentement", "recule"], 0, "Le frottement statique prend la valeur de la force appliquée : la résultante est nulle, donc a = 0."),
      ],
    },
  ];
}

// --- Plan incliné -----------------------------------------------------------------------------------------------------

function brutPlan(): Array<ActiviteBrute<ParamsPlanFrottement>> {
  const b = PLAN_FROTTEMENT_DEFAUT;
  const r1: Partial<ParamsPlanFrottement> = { g: 10, m: 2, alpha: 30, mus: 0, muk: 0, v0: 0, x0: 0.5 };
  const a1 = b.g * Math.sin((30 * Math.PI) / 180);
  const r2: Partial<ParamsPlanFrottement> = { g: 10, m: 2, alpha: 20, mus: 0.6, muk: 0.4, v0: 0, x0: 0.5 };
  const lim = angleLimiteAdherence(0.6);
  const r3: Partial<ParamsPlanFrottement> = { g: 10, m: 2, alpha: 45, mus: 0.6, muk: 0.4, v0: 0, x0: 0.5 };
  const a3 = accelerationDescente({ ...b, ...r3 } as ParamsPlanFrottement);
  const r4: Partial<ParamsPlanFrottement> = { g: 10, m: 2, alpha: 30, mus: 0.4, muk: 0.3, v0: -6, x0: 5.5, L: 8 };
  const a4 = accelerationMontee({ ...b, ...r4 } as ParamsPlanFrottement);
  return [
    {
      id: "sans",
      titre: "Sans frottement : retrouver le cours",
      consigne: "Règle μs = μk = 0 et α = 30° : lance la simulation, puis double la masse.",
      reglages: r1,
      observer: "l'accélération a",
      questions: [
        nombre("pf1-a", "Sans frottement, quelle est l'accélération le long d'un plan incliné de 30° (g = 10 m/s²) ?", "m/s²", a1, `a = g sin α = 10 × sin 30° = ${fr(a1, 2)} m/s².`),
        choix("pf1-b", "Quand on double la masse, l'accélération…", ["double", "reste la même", "est divisée par 2"], 1, "La masse se simplifie : a = g sin α. Seuls le poids P et la réaction N doublent."),
        choix("pf1-c", "La réaction du plan est…", ["perpendiculaire au plan", "verticale", "parallèle au plan"], 0, "Sans frottement, la réaction est normale au plan : N = m g cos α."),
      ],
    },
    {
      id: "equilibre",
      titre: "Rester immobile : l'adhérence",
      consigne: "Règle μs = 0,6 et μk = 0,4. Augmente l'angle lentement jusqu'à ce que le solide se mette à glisser.",
      reglages: r2,
      observer: "l'angle à partir duquel le solide glisse",
      questions: [
        nombre("pf2-a", "Pour μs = 0,6, à partir de quel angle (en degrés) le solide lâché sans vitesse se met-il à glisser ?", "°", lim, `tan α_limite = μs = 0,6, donc α_limite = ${fr(lim, 1)}°.`),
        choix("pf2-b", "À α = 20° (sous la limite), le frottement statique exercé par le plan vaut…", ["mg sin α, il équilibre la composante du poids", "μs N, toujours", "0"], 0, "Au repos, le frottement statique s'ajuste : f = m g sin α, inférieure à sa valeur maximale μs N."),
        choix("pf2-c", "Au-dessus de l'angle limite, le solide glisse. La réaction totale du plan fait alors avec la normale un angle…", ["égal à 45°", "égal à arctan μk (frottement cinétique)", "nul"], 1, "En glissement, f = μk N : tan φ = μk. À l'adhérence limite, tan φ = μs."),
      ],
    },
    {
      id: "glissement",
      titre: "Glisser avec frottement",
      consigne: "Règle α = 45°, μs = 0,6, μk = 0,4 et lance la simulation.",
      reglages: r3,
      observer: "l'accélération a et le frottement cinétique",
      questions: [
        nombre("pf3-a", "Quelle est l'accélération de la descente (g = 10 m/s²) ?", "m/s²", a3, `a = g (sin α − μk cos α) = 10 × (sin 45° − 0,4 cos 45°) = ${fr(a3, 3)} m/s².`),
        choix("pf3-b", "Pourquoi utilise-t-on μk et non μs pendant le glissement ?", ["le frottement cinétique est celui qui s'exerce quand les surfaces glissent l'une sur l'autre", "μs n'existe pas", "μk est toujours plus grand que μs"], 0, "Le seuil de démarrage dépend de μs ; une fois le glissement établi, f = μk N (μk ≤ μs)."),
        choix("pf3-c", "L'accélération est-elle plus petite ou plus grande qu'en l'absence de frottement ?", ["plus petite", "plus grande", "identique"], 0, "Le frottement s'oppose au mouvement : a = g (sin α − μk cos α) < g sin α."),
      ],
    },
    {
      id: "montee",
      titre: "Lancer vers le haut",
      consigne: "Choisis « vers le haut », v₀ = 6 m/s, α = 30°, μs = 0,4, μk = 0,3. Observe l'arrêt puis le sens du mouvement.",
      reglages: r4,
      observer: "l'instant d'arrêt, puis le sens de la vitesse",
      questions: [
        nombre("pf4-a", "Quelle est la valeur de la décélération pendant la montée ?", "m/s²", a4, `a = g (sin α + μk cos α) = 10 × (0,5 + 0,3 × cos 30°) = ${fr(a4, 3)} m/s² : poids et frottement freinent ensemble.`),
        nombre("pf4-b", "Quelle distance parcourt-il vers le haut avant de s'arrêter ?", "m", (6 * 6) / (2 * a4), `d = v₀² / (2a) = 36 / (2 × ${fr(a4, 3)}) = ${fr((6 * 6) / (2 * a4), 2)} m.`),
        choix("pf4-c", "Ici tan 30° = 0,58 > μs = 0,4 : après l'arrêt, le solide…", ["redescend", "reste immobile", "continue de monter"], 0, "Après l'arrêt, le solide ne reste en équilibre que si tan α ≤ μs. Ici ce n'est pas le cas : il redescend (le frottement change de sens)."),
      ],
    },
  ];
}

// --- Quantité de mouvement --------------------------------------------------------------------------------------------

function brutChoc(): Array<ActiviteBrute<ParamsChoc>> {
  const b = CHOC_DEFAUT;
  const r1: Partial<ParamsChoc> = { mode: "collision", m1: 2, m2: 2, v1: 3, v2: 0, e: 1 };
  const b1 = bilanChoc({ ...b, ...r1 } as ParamsChoc);
  const r2: Partial<ParamsChoc> = { mode: "collision", m1: 2, m2: 4, v1: 6, v2: 0, e: 0 };
  const b2 = bilanChoc({ ...b, ...r2 } as ParamsChoc);
  const r3: Partial<ParamsChoc> = { mode: "separation", m1: 4, m2: 2, v1: 0, v2: 0, E: 13.5 };
  const b3 = bilanChoc({ ...b, ...r3 } as ParamsChoc);
  const r4: Partial<ParamsChoc> = { mode: "collision", m1: 2, m2: 4, v1: 3, v2: 0, e: 0 };
  const b4 = bilanChoc({ ...b, ...r4 } as ParamsChoc);
  return [
    {
      id: "elastique",
      titre: "Choc élastique de masses égales",
      consigne: "Règle m₁ = m₂ = 2 kg, v₁ = 3 m/s, v₂ = 0 et e = 1 (choc élastique). Regarde les vitesses avant et après.",
      reglages: r1,
      observer: "les vitesses après le choc",
      questions: [
        nombre("qm1-a", "Quelle est la vitesse du mobile 1 après le choc ?", "m/s", b1.v1apres, "Pour deux masses égales et un choc élastique frontal, les vitesses s'échangent : le mobile 1 s'arrête."),
        nombre("qm1-b", "Quelle est la vitesse du mobile 2 après le choc ?", "m/s", b1.v2apres, `Conservation de p : 2 × 3 = 2 × v₂', donc v₂' = ${fr(b1.v2apres, 2)} m/s.`),
        choix("qm1-c", "Dans ce choc, l'énergie cinétique du système…", ["est conservée", "diminue", "augmente"], 0, "Un choc élastique conserve l'énergie cinétique en plus de la quantité de mouvement."),
      ],
    },
    {
      id: "mou",
      titre: "Choc mou : les mobiles restent collés",
      consigne: "Règle m₁ = 2 kg, m₂ = 4 kg, v₁ = 6 m/s, v₂ = 0 et e = 0.",
      reglages: r2,
      observer: "la vitesse commune après le choc",
      questions: [
        nombre("qm2-a", "Quelle est la quantité de mouvement totale avant le choc ?", "kg·m/s", b2.pAvant, `p = m₁ v₁ + m₂ v₂ = 2 × 6 + 4 × 0 = ${fr(b2.pAvant, 1)} kg·m/s.`),
        nombre("qm2-b", "Quelle est la vitesse commune des deux mobiles après le choc ?", "m/s", b2.v1apres, `p = (m₁ + m₂) v' donc v' = ${fr(b2.pAvant, 1)} / 6 = ${fr(b2.v1apres, 2)} m/s : c'est la vitesse du centre d'inertie.`),
        choix("qm2-c", "Dans un choc parfaitement mou, la quantité de mouvement…", ["se conserve, l'énergie cinétique non", "ne se conserve pas", "se conserve avec l'énergie cinétique"], 0, "Le système est isolé : p se conserve. Une partie de l'énergie cinétique est dissipée (déformation, chaleur)."),
      ],
    },
    {
      id: "separation",
      titre: "Deux mobiles qui se repoussent",
      consigne: "Passe en mode « Séparation » : B = 4 kg à gauche, A = 2 kg à droite, ressort de 13,5 J, au repos.",
      reglages: r3,
      observer: "les vitesses de A et de B après la détente",
      questions: [
        nombre("qm3-a", "Quelle est la vitesse de A (2 kg, à droite) après la détente ?", "m/s", b3.v2apres, `0 = 4 v_B + 2 v_A et ½ × 4 v_B² + ½ × 2 v_A² = 13,5 donnent v_A = ${fr(b3.v2apres, 2)} m/s.`),
        nombre("qm3-b", "Quelle est la vitesse de B (4 kg, à gauche), en valeur algébrique ?", "m/s", b3.v1apres, `v_B = − (m_A / m_B) v_A = −0,5 × 3 = ${fr(b3.v1apres, 2)} m/s.`),
        choix("qm3-c", "Le mobile le plus léger acquiert…", ["la plus grande vitesse", "la plus petite vitesse", "la même vitesse que l'autre"], 0, "p totale nulle : m_A |v_A| = m_B |v_B|, donc le plus léger va le plus vite."),
      ],
    },
    {
      id: "energie",
      titre: "Où passe l'énergie ?",
      consigne: "Reprends m₁ = 2 kg, m₂ = 4 kg, v₁ = 3 m/s, v₂ = 0 avec e = 0, puis avec e = 1, et compare la ligne « Énergie cinétique ».",
      reglages: r4,
      observer: "ΔEc",
      questions: [
        nombre("qm4-a", "Quelle énergie cinétique est perdue dans le choc mou (en valeur absolue) ?", "J", Math.abs(b4.deltaEc), `Ec avant = ½ × 2 × 9 = ${fr(b4.EcAvant, 1)} J ; après, ½ × 6 × 1² = ${fr(b4.EcApres, 1)} J : perte = ${fr(Math.abs(b4.deltaEc), 1)} J.`),
        choix("qm4-b", "Pour e = 1 (choc élastique), la perte d'énergie cinétique vaut…", ["0", "la moitié de l'énergie initiale", "toute l'énergie initiale"], 0, "Le coefficient de restitution e = 1 correspond à un choc sans perte d'énergie cinétique."),
        choix("qm4-c", "Dans tous les cas, la vitesse du centre d'inertie du système…", ["ne change pas", "double", "s'annule"], 0, "Système isolé : p = (m₁ + m₂) v_G est constante, donc v_G aussi."),
      ],
    },
  ];
}

// --- Translation et rotation ------------------------------------------------------------------------------------------

function brutSolide(): Array<ActiviteBrute<ParamsSolide>> {
  const b = SOLIDE_DEFAUT;
  const r1: Partial<ParamsSolide> = { forme: "triangle", vGx: 3, vGy: 0, omega: 0 };
  const e1 = etatSolide({ ...b, ...r1 } as ParamsSolide, 0);
  const r2: Partial<ParamsSolide> = { forme: "triangle", vGx: 0, vGy: 0, omega: 3 };
  const e2 = etatSolide({ ...b, ...r2 } as ParamsSolide, 0);
  const r3: Partial<ParamsSolide> = { forme: "triangle", vGx: 3, vGy: 0, omega: 2 };
  const e3 = etatSolide({ ...b, ...r3 } as ParamsSolide, 0);
  const J = momentInertieG("triangle");
  const M = masseSolide("triangle");
  const e3d = energieCinetiqueDirecte(e3);
  return [
    {
      id: "translation",
      titre: "Translation pure",
      consigne: "Règle v_G = 3 m/s et ω = 0. Observe les vecteurs vitesse de A1, A2 et A3.",
      reglages: r1,
      observer: "les vitesses des trois points",
      questions: [
        nombre("sr1-a", "Quelle est la vitesse du point A1 ?", "m/s", normeVitesse(e1.points[0]), "En translation, tous les points ont à chaque instant le même vecteur vitesse que G : 3 m/s."),
        choix("sr1-b", "Les trajectoires des points A1, A2 et A3 sont…", ["des droites parallèles identiques", "des cercles", "des droites qui se croisent"], 0, "Chaque point effectue le même déplacement : les trajectoires sont superposables."),
        nombre("sr1-c", "Quelle est la quantité de mouvement totale du solide (3 kg) ?", "kg·m/s", M * 3, "p = M v_G = 3 × 3 = 9 kg·m/s."),
      ],
    },
    {
      id: "rotation",
      titre: "Rotation autour de G",
      consigne: "Règle v_G = 0 et ω = 3 rad/s. Le centre d'inertie G reste fixe ; regarde la vitesse des sommets.",
      reglages: r2,
      observer: "la vitesse d'un sommet et celle de G",
      questions: [
        nombre("sr2-a", "Quelle est la vitesse du point A2, situé à GA2 = √(1 + 1/9) ≈ 1,054 m de G ?", "m/s", normeVitesse(e2.points[1]), `v = ω × r = 3 × ${fr(Math.hypot(e2.points[1].rx, e2.points[1].ry), 3)} = ${fr(normeVitesse(e2.points[1]), 2)} m/s.`),
        nombre("sr2-b", "Quelle est la quantité de mouvement totale du solide ?", "kg·m/s", 0, "Σ m_i v_i = M v_G = 0 : les contributions de la rotation se compensent."),
        choix("sr2-c", "Les distances entre A1, A2 et A3 pendant la rotation…", ["restent constantes (solide indéformable)", "augmentent", "oscillent"], 0, "Le solide est indéformable : seul son orientation change."),
      ],
    },
    {
      id: "composition",
      titre: "Translation et rotation ensemble",
      consigne: "Règle v_G = 3 m/s et ω = 2 rad/s (triangle). Observe que chaque point a une vitesse différente alors que p reste égale à M v_G.",
      reglages: r3,
      observer: "v₂ et la quantité de mouvement totale",
      questions: [
        nombre("sr3-a", "Quelle est la vitesse du point A2 à t = 0 (v = v_G + ω ∧ GA2) ?", "m/s", normeVitesse(e3.points[1]), `v₂ = (3 + 2/3 ; 2) = (3,667 ; 2) m/s, donc ‖v₂‖ = ${fr(normeVitesse(e3.points[1]), 3)} m/s.`),
        nombre("sr3-b", "Quelle est la quantité de mouvement totale Σ m_i v_i ?", "kg·m/s", M * 3, "La somme des vitesses dues à la rotation est nulle (G est le centre d'inertie) : p = M v_G = 9 kg·m/s."),
        nombre("sr3-c", "Quelle est l'énergie cinétique totale du solide ?", "J", e3d, `Ec = ½ M v_G² + ½ J ω² = ½ × 3 × 9 + ½ × ${fr(J, 3)} × 4 = ${fr(e3d, 2)} J (théorème de König).`),
      ],
    },
  ];
}

export const activitesForceMasse = () => enrichir(brutForceMasse());
export const activitesPlan = () => enrichir(brutPlan());
export const activitesChoc = () => enrichir(brutChoc());
export const activitesSolide = () => enrichir(brutSolide());

// --- Lancer d'une règle ------------------------------------------------------------------------------------------------

export function activitesRegle(): Array<Activite<ParamsRegle>> {
  const b = REGLE_DEFAUT;
  const r1: Partial<ParamsRegle> = { v0: 8.6, beta: 35.5, omega: 6.28, y0: 0.5 };
  const e1 = etatRegle({ ...b, ...r1 }, 0.5);
  const r2: Partial<ParamsRegle> = { omega: 0 };
  const r3: Partial<ParamsRegle> = { omega: 12.56, theta0: 20, y0: 0.5 };
  const e3 = etatRegle({ ...b, ...r1 }, 0);
  return [
    {
      id: "regle-lancer",
      titre: "Lancer et rotation",
      objectif: TEXTES["regle-lancer"].objectif,
      conclusion: TEXTES["regle-lancer"].conclusion,
      consigne: "Garde les réglages du cours, lance l'animation et active la chronophotographie : suis G, A et B.",
      reglages: r1,
      observer: "la trajectoire de G, celles de A et de B, et la longueur AB",
      questions: [
        nombre("rg1-a", "À t = 0,5 s, quelle est l'abscisse de G (x = v0 cos β × t) ?", "m", e1.G.x, `x = ${fr(b.v0, 1)} × cos 35,5° × 0,5 = ${fr(e1.G.x, 2)} m.`, 0.02),
        nombre("rg1-b", "Quelle est la longueur AB à un instant quelconque ?", "m", e3.AB, "La règle est indéformable : AB = L = 0,70 m à tout instant."),
        choix("rg1-c", "La trajectoire de G est…", ["une parabole", "une droite", "un cercle"], 0, "G n'est soumis qu'à son poids : chute libre, mouvement parabolique, quelle que soit la rotation."),
      ],
    },
    {
      id: "regle-omega",
      titre: "Comparer des vitesses angulaires",
      objectif: TEXTES["regle-omega"].objectif,
      conclusion: TEXTES["regle-omega"].conclusion,
      consigne: "Active « Comparer » : trois règles lancées avec le même centre d'inertie, avec ω = 0, ω et 2 ω.",
      reglages: r2,
      observer: "les trajectoires de G puis celles des extrémités",
      questions: [
        choix("rg2-a", "Les trajectoires de G pour les trois valeurs de ω sont…", ["identiques", "différentes", "identiques seulement pour ω = 0"], 0, "Le mouvement de G ne dépend que de la résultante des forces extérieures (le poids) et des conditions initiales de G."),
        choix("rg2-b", "Les trajectoires de l'extrémité A sont…", ["différentes", "identiques", "rectilignes"], 0, "A combine le mouvement de G et la rotation autour de G : elle change avec ω."),
        choix("rg2-c", "Pour ω = 0, la règle…", ["se translate : A, B et G ont la même vitesse", "tourne", "s'arrête"], 0, "ω = 0 : v = vG pour tous les points, mouvement de translation."),
      ],
    },
    {
      id: "regle-sol",
      titre: "Premier contact avec le sol",
      objectif: TEXTES["regle-sol"].objectif,
      conclusion: TEXTES["regle-sol"].conclusion,
      consigne: "Prends ω = 12,56 rad/s puis ω = 0 et compare l'instant où l'animation s'arrête.",
      reglages: r3,
      observer: "l'instant du premier contact",
      questions: [
        nombre("rg3-a", "À quel instant (en s) la règle touche-t-elle le sol pour ω = 12,56 rad/s et les autres réglages du cours ?", "s", dureeRegle({ ...b, ...r3 }), "Premier instant où l'altitude de l'extrémité la plus basse s'annule ; il se lit sur l'animation et sur le graphe des altitudes.", 0.03),
        choix("rg3-b", "Le contact a lieu en général…", ["avant que G n'atteigne le sol", "exactement quand G atteint le sol", "après que G a atteint le sol"], 0, "L'extrémité la plus basse est en dessous de G : elle touche le sol avant G."),
      ],
    },
  ];
}

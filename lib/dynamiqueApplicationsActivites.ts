/**
 * Activités guidées des applications enrichies du laboratoire de dynamique (phase 2) : ascenseur, poulies, virage, pendule
 * conique. Chaque activité fixe des réglages, demande de manipuler, d'observer puis de conclure. Les réponses attendues sont
 * CALCULÉES par le moteur (`lib/dynamiqueApplications.ts`) à partir des réglages de l'activité : aucune valeur codée en dur.
 */
import { fr } from "@/lib/cinematique";
import type { Question } from "@/lib/dynamiqueExercices";
import type { Activite } from "@/lib/dynamiqueSolideActivites";
import {
  ASCENSEUR_DEFAUT,
  ATWOOD_APP_DEFAUT,
  CHARIOT_DEFAUT,
  PENDULE_APP_DEFAUT,
  VIRAGE_APP_DEFAUT,
  accelerationAtwoodApp,
  accelerationChariotGlissement,
  bilanPendule,
  bilanVirage,
  chariotDemarre,
  etatAscenseur,
  kmhVersMs,
  masseMinimaleSuspendue,
  msVersKmh,
  periodeSelonLongueur,
  phasesAscenseur,
  tensionAtwoodApp,
  trajetChariot,
  type ParamsAscenseur,
  type ParamsAtwoodApp,
  type ParamsChariot,
  type ParamsPenduleApp,
  type ParamsVirageApp,
} from "@/lib/dynamiqueApplications";


const nombre = (id: string, enonce: string, unite: string, attendu: number, explication: string, tol = 0.02): Question => ({ id, type: "nombre", enonce, unite, attendu, tol, explication });
const choix = (id: string, enonce: string, options: string[], attendu: number, explication: string): Question => ({ id, type: "choix", enonce, options, attendu, explication });

const TEXTES: Record<string, { objectif: string; conclusion: string }> = {
  "asc-poids": {
    objectif: "Distinguer le poids réel P = m g et le poids apparent, mesuré par la balance : la réaction normale R_N.",
    conclusion: "R_N = m (g + a_y). À vitesse constante (ou à l'arrêt), a_y = 0 et R_N = m g. La balance indique R_N / g : plus que la masse si a_y > 0 (accélération vers le haut), moins si a_y < 0. Le poids réel P = m g ne change pas.",
  },
  "asc-sens": {
    objectif: "Montrer que le poids apparent dépend de l'accélération, et non directement du sens du déplacement.",
    conclusion: "Seul le signe de a_y compte : monter en accélérant et descendre en freinant donnent a_y > 0, donc le même poids apparent supérieur à m g ; monter en freinant et descendre en accélérant donnent a_y < 0, donc un poids apparent inférieur.",
  },
  "asc-chute": {
    objectif: "Comprendre l'impesanteur apparente d'une chute libre idéale.",
    conclusion: "En chute libre idéale, a_y = −g donc R_N = m (g − g) = 0 : la balance n'indique rien, la personne « flotte » dans la cabine alors que son poids m g n'a pas disparu. La réaction normale ne peut pas être négative : au-delà de a = g la personne quitterait le plancher.",
  },
  "poulie-egales": {
    objectif: "Étudier une machine d'Atwood avec deux masses égales.",
    conclusion: "Pour m1 = m2, a = 0 : le système est en équilibre (ou en mouvement uniforme) et la tension vaut T = m g, c'est-à-dire le poids de chaque masse.",
  },
  "poulie-differentes": {
    objectif: "Comparer deux masses différentes : accélération et sens du mouvement.",
    conclusion: "a = (m2 − m1) g / (m1 + m2) : la masse la plus grande descend, l'accélération est plus petite que g et ne dépend que du rapport des masses. En échangeant m1 et m2, le sens s'inverse et la tension reste la même.",
  },
  "poulie-tension": {
    objectif: "Vérifier que la tension du fil n'est pas nécessairement égale au poids d'une masse.",
    conclusion: "T = 2 m1 m2 g / (m1 + m2) est comprise entre m1 g et m2 g : T < m2 g (la masse qui descend accélère vers le bas) et T > m1 g (la masse qui monte accélère vers le haut). T = m g seulement si m1 = m2.",
  },
  "poulie-chariot": {
    objectif: "Déterminer la condition de mise en mouvement du chariot avec frottement.",
    conclusion: "Au repos, la table retient le chariot si m2 g ≤ μs m1 g, soit m2 ≤ μs m1 (T = m2 g, a = 0). Sinon le chariot glisse : a = (m2 − μc m1) g / (m1 + m2) et T = m1 a + μc m1 g.",
  },
  "poulie-chariot-libre": {
    objectif: "Étudier le chariot et la masse suspendue sans frottement.",
    conclusion: "Sans frottement, a = m2 g / (m1 + m2) < g et T = m1 m2 g / (m1 + m2) < m2 g : le fil n'est pas en équilibre avec le poids de B, qui accélère vers le bas.",
  },
  "virage-vitesse": {
    objectif: "Constater qu'en doublant la vitesse, la force nécessaire est multipliée par quatre.",
    conclusion: "La force horizontale nécessaire F = m v² / R est proportionnelle à v² : doubler la vitesse la multiplie par 4. Elle est fournie par le frottement de la route.",
  },
  "virage-rayon": {
    objectif: "Comparer un virage serré et un virage large.",
    conclusion: "À vitesse égale, a_N = v² / R : diviser le rayon par 2 double la force nécessaire. La vitesse limite sqrt(μs g R) croît comme la racine du rayon.",
  },
  "virage-adherence": {
    objectif: "Étudier l'influence de l'adhérence sur la vitesse limite.",
    conclusion: "La force d'adhérence maximale vaut μs m g : une route mouillée (μs plus petit) abaisse la vitesse limite sqrt(μs g R). Dans ce modèle, au-delà de la limite l'adhérence est insuffisante et le véhicule ne peut plus suivre la trajectoire circulaire.",
  },
  "virage-masse": {
    objectif: "Vérifier que la masse se simplifie dans la vitesse limite du modèle idéal.",
    conclusion: "m v² / R ≤ μs m g donne v ≤ sqrt(μs g R) : la masse disparaît. La vitesse limite est un résultat théorique du modèle, pas une recommandation de conduite.",
  },
  "pendule-masse": {
    objectif: "Étudier l'influence de la masse sur le mouvement du pendule conique.",
    conclusion: "La masse n'intervient ni dans v = sqrt(g R tan α), ni dans la période ; seule la tension T = m g / cos α lui est proportionnelle.",
  },
  "pendule-longueur": {
    objectif: "Étudier l'influence de la longueur du fil.",
    conclusion: "À angle constant, R = L sin α et T_p = 2π sqrt(L cos α / g) : le rayon est proportionnel à L et la période à sqrt(L).",
  },
  "pendule-angle": {
    objectif: "Étudier l'influence de l'angle avec la verticale.",
    conclusion: "Quand α augmente, T = m g / cos α et v augmentent, alors que la période T_p = 2π sqrt(L cos α / g) diminue ; α = 0° et 90° sont exclus.",
  },
  "pendule-vertical": {
    objectif: "Vérifier la compensation verticale des forces.",
    conclusion: "Le solide ne monte ni ne descend : T cos α = m g (composante verticale de la tension égale au poids) ; la composante horizontale T sin α = m v² / R est la force centripète.",
  },
};

// --- Ascenseur ------------------------------------------------------------------------------------------------------------

export function activitesAscenseur(): Array<Activite<ParamsAscenseur>> {
  const b = ASCENSEUR_DEFAUT;
  const r1: Partial<ParamsAscenseur> = { m: 70, a: 2, vmax: 4, sens: 1, tA: 2, tB: 3, tC: 2, g: 10 };
  const p1 = { ...b, ...r1 };
  const ph1 = phasesAscenseur(p1);
  const montee = etatAscenseur(p1, 1, ph1);
  const uniforme = etatAscenseur(p1, 3.5, ph1);
  const freinage = etatAscenseur(p1, 6, ph1);
  const r2: Partial<ParamsAscenseur> = { m: 70, a: 2, vmax: 4, sens: -1, tA: 2, tB: 1, tC: 5, g: 10 };
  const p2 = { ...b, ...r2 };
  const ph2 = phasesAscenseur(p2);
  const descAcc = etatAscenseur(p2, 1, ph2);
  const descFrein = etatAscenseur(p2, 4, ph2);
  const r3: Partial<ParamsAscenseur> = { m: 70, a: 10, vmax: 30, sens: -1, tA: 3, tB: 0, tC: 0, g: 10 };
  const p3 = { ...b, ...r3 };
  const chute = etatAscenseur(p3, 1.5, phasesAscenseur(p3));
  return [
    {
      id: "asc-poids",
      titre: "Poids réel et poids apparent",
      consigne: "Lance l'expérience (m = 70 kg, a = 2 m/s²) et relève la réaction normale pendant l'accélération, à vitesse constante puis pendant le freinage.",
      reglages: r1,
      observer: "la réaction normale R_N et l'indication de la balance dans chaque phase",
      questions: [
        nombre("asc1-a", "Quel est le poids réel P = m g de la personne ?", "N", montee.P, "P = 70 × 10 = 700 N, quelle que soit la phase : le poids ne dépend pas du mouvement."),
        nombre("asc1-b", "Quelle est la réaction normale pendant la montée accélérée (t = 1 s) ?", "N", montee.R, `R_N = m (g + a_y) = 70 × (10 + 2) = ${fr(montee.R, 0)} N.`),
        nombre("asc1-c", "Que vaut R_N à vitesse constante ?", "N", uniforme.R, "a_y = 0, donc R_N = m g = 700 N : la balance indique la vraie masse."),
        nombre("asc1-d", "Quelle masse indique la balance pendant le freinage de la montée (t = 6 s) ?", "kg", freinage.mApparente, `a_y = −2 m/s² donc R_N = 70 × 8 = ${fr(freinage.R, 0)} N et la balance indique R_N / g = ${fr(freinage.mApparente, 0)} kg.`),
      ],
    },
    {
      id: "asc-sens",
      titre: "Montée accélérée et descente freinée",
      consigne: "Compare la montée accélérée (activité précédente) avec une descente : accélération, puis freinage. Relève R_N pendant l'accélération et pendant le freinage de la descente.",
      reglages: r2,
      observer: "le signe de a_y et la valeur de R_N dans chaque phase de la descente",
      questions: [
        nombre("asc2-a", "Quelle est la réaction normale pendant la descente accélérée (t = 1 s) ?", "N", descAcc.R, `a_y = −2 m/s² (vers le bas) : R_N = 70 × (10 − 2) = ${fr(descAcc.R, 0)} N, plus faible que le poids.`),
        nombre("asc2-b", "Quelle est la réaction normale pendant le freinage de la descente (t = 4 s) ?", "N", descFrein.R, `En freinant une descente, l'accélération est dirigée vers le haut (a_y = +2 m/s²) : R_N = 70 × 12 = ${fr(descFrein.R, 0)} N.`),
        choix("asc2-c", "Le poids apparent dépend…", ["du signe de l'accélération a_y", "du sens du déplacement (montée ou descente)", "de la vitesse"], 0, "Descendre en freinant et monter en accélérant donnent le même poids apparent : seul a_y intervient, pas le sens de la vitesse."),
      ],
    },
    {
      id: "asc-chute",
      titre: "Chute libre et impesanteur apparente",
      consigne: "Charge la chute libre idéale (a = g, vers le bas) et observe la réaction normale et la balance.",
      reglages: r3,
      observer: "la réaction normale et l'indication de la balance",
      questions: [
        nombre("asc3-a", "Quelle est la réaction normale en chute libre idéale (a_y = −g) ?", "N", chute.R, "R_N = m (g + a_y) = m (g − g) = 0 : la personne ne s'appuie plus sur la balance."),
        choix("asc3-b", "Le poids m g de la personne est alors…", ["inchangé (700 N)", "nul", "égal à la tension du câble"], 0, "Le poids ne disparaît pas : c'est l'appui du plancher qui s'annule. L'impesanteur est seulement apparente."),
        choix("asc3-c", "Pourquoi n'autorise-t-on pas une accélération vers le bas supérieure à g ?", ["la réaction normale deviendrait négative : la personne quitterait le plancher", "la cabine s'arrêterait", "la masse changerait"], 0, "Un plancher ne peut que pousser : R_N ≥ 0. Au-delà de a = g le contact est perdu et le modèle ne s'applique plus."),
      ],
    },
  ].map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) })) as Array<Activite<ParamsAscenseur>>;
}

// --- Poulies : machine d'Atwood ---------------------------------------------------------------------------------------------

export function activitesAtwood(): Array<Activite<ParamsAtwoodApp>> {
  const b = ATWOOD_APP_DEFAUT;
  const r1: Partial<ParamsAtwoodApp> = { m1: 0.6, m2: 0.6, g: 10 };
  const T1 = tensionAtwoodApp({ ...b, ...r1 });
  const a1 = accelerationAtwoodApp({ ...b, ...r1 });
  const r2: Partial<ParamsAtwoodApp> = { m1: 0.5, m2: 0.8, g: 10 };
  const p2 = { ...b, ...r2 };
  const a2 = accelerationAtwoodApp(p2);
  const a2inv = accelerationAtwoodApp({ ...p2, m1: p2.m2, m2: p2.m1 });
  const r3: Partial<ParamsAtwoodApp> = { m1: 0.3, m2: 0.9, g: 10 };
  const p3 = { ...b, ...r3 };
  const T3 = tensionAtwoodApp(p3);
  return [
    {
      id: "poulie-egales",
      titre: "Deux masses égales",
      consigne: "Prends m1 = m2 = 0,6 kg et lance l'expérience : lis l'accélération et la tension.",
      reglages: r1,
      observer: "l'accélération et la tension du fil",
      questions: [
        nombre("at1-a", "Quelle est l'accélération du système ?", "m/s²", a1, "a = (m2 − m1) g / (m1 + m2) = 0 pour deux masses égales."),
        nombre("at1-b", "Quelle est la tension du fil ?", "N", T1, `T = 2 m1 m2 g / (m1 + m2) = m g = ${fr(T1, 1)} N : le poids de chaque masse.`),
      ],
    },
    {
      id: "poulie-differentes",
      titre: "Deux masses différentes",
      consigne: "Prends m1 = 0,5 kg et m2 = 0,8 kg, puis échange les deux masses : compare le sens du mouvement et la valeur de l'accélération.",
      reglages: r2,
      observer: "le signe de l'accélération et la masse qui descend",
      questions: [
        nombre("at2-a", "Quelle est l'accélération (axe vers le bas pour m2) ?", "m/s²", a2, `a = (0,8 − 0,5) × 10 / 1,3 = ${fr(a2, 2)} m/s².`),
        nombre("at2-b", "Quelle est l'accélération si on échange les deux masses ?", "m/s²", a2inv, `Même module, signe opposé : ${fr(a2inv, 2)} m/s² (m1 devient la masse qui descend).`),
        choix("at2-c", "La masse qui descend est…", ["la plus lourde", "la plus légère", "toujours m1"], 0, "La résultante des poids est dirigée vers la masse la plus grande."),
      ],
    },
    {
      id: "poulie-tension",
      titre: "La tension n'est pas un poids",
      consigne: "Prends m1 = 0,3 kg et m2 = 0,9 kg : compare la tension aux deux poids m1 g et m2 g.",
      reglages: r3,
      observer: "la tension comparée à m1 g et à m2 g",
      questions: [
        nombre("at3-a", "Quelle est la tension du fil ?", "N", T3, `T = 2 × 0,3 × 0,9 × 10 / 1,2 = ${fr(T3, 2)} N.`),
        choix("at3-b", "La tension est…", ["comprise entre m1 g et m2 g", "égale à m2 g", "égale à m1 g"], 0, `m1 g = ${fr(p3.m1 * p3.g, 1)} N < T = ${fr(T3, 2)} N < m2 g = ${fr(p3.m2 * p3.g, 1)} N.`),
      ],
    },
  ].map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) })) as Array<Activite<ParamsAtwoodApp>>;
}

// --- Poulies : chariot et masse suspendue -------------------------------------------------------------------------------------

export function activitesChariot(): Array<Activite<ParamsChariot>> {
  const b = CHARIOT_DEFAUT;
  const r1: Partial<ParamsChariot> = { m1: 0.5, m2: 0.2, mus: 0, muk: 0, g: 10, v0: 0, longueur: 2, hauteur: 1.5 };
  const p1 = { ...b, ...r1 };
  const tr1 = trajetChariot(p1);
  const r2: Partial<ParamsChariot> = { m1: 0.5, m2: 0.2, mus: 0.5, muk: 0.4, g: 10, v0: 0 };
  const p2 = { ...b, ...r2 };
  const r3: Partial<ParamsChariot> = { m1: 0.5, m2: 0.2, mus: 0.2, muk: 0.2, g: 10, v0: 0 };
  const p3 = { ...b, ...r3 };
  const tr3 = trajetChariot(p3);
  return [
    {
      id: "poulie-chariot-libre",
      titre: "Sans frottement",
      consigne: "Garde m1 = 0,5 kg, m2 = 0,2 kg, sans frottement. Lance l'expérience et relève l'accélération et la tension.",
      reglages: r1,
      observer: "l'accélération, la tension et le poids de B",
      questions: [
        nombre("ch1-a", "Quelle est l'accélération du chariot ?", "m/s²", tr1.a(0), `a = m2 g / (m1 + m2) = 0,2 × 10 / 0,7 = ${fr(tr1.a(0), 3)} m/s².`),
        nombre("ch1-b", "Quelle est la tension du fil ?", "N", tr1.T(0), `T = m1 m2 g / (m1 + m2) = ${fr(tr1.T(0), 3)} N, inférieure au poids de B (${fr(p1.m2 * p1.g, 1)} N).`),
      ],
    },
    {
      id: "poulie-chariot",
      titre: "Le chariot démarre-t-il ?",
      consigne: "Avec μs = 0,5 et μc = 0,4 (m1 = 0,5 kg, m2 = 0,2 kg), lance l'expérience. Puis diminue μs jusqu'à 0,2 (μc = 0,2) : qu'observes-tu ?",
      reglages: r2,
      observer: "l'état (maintenu au repos ou glissement), la tension et le frottement",
      questions: [
        nombre("ch2-a", "Quelle masse minimale (en kg) de B faut-il dépasser pour mettre le chariot en mouvement (μs = 0,5) ?", "kg", masseMinimaleSuspendue(p2), "Condition de mise en mouvement : m2 g > μs m1 g, donc m2 > μs m1 = 0,5 × 0,5 = 0,25 kg."),
        choix("ch2-b", "Avec m2 = 0,2 kg et μs = 0,5, le chariot…", ["reste immobile : T = m2 g", "glisse avec a = g", "glisse avec a = m2 g / (m1 + m2)"], chariotDemarre(p2) ? 1 : 0, "m2 = 0,2 kg < 0,25 kg : le frottement statique équilibre la tension, a = 0 et T = m2 g = 2 N."),
        nombre("ch2-c", "Avec μs = μc = 0,2, quelle est l'accélération du glissement vers la poulie ?", "m/s²", tr3.a(0.5), `a = (m2 − μc m1) g / (m1 + m2) = (0,2 − 0,1) × 10 / 0,7 = ${fr(accelerationChariotGlissement(p3), 3)} m/s².`),
      ],
    },
  ].map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) })) as Array<Activite<ParamsChariot>>;
}

// --- Virage ----------------------------------------------------------------------------------------------------------------------

export function activitesVirage(): Array<Activite<ParamsVirageApp>> {
  const b = VIRAGE_APP_DEFAUT;
  const r1: Partial<ParamsVirageApp> = { m: 1000, v: kmhVersMs(36), R: 50, mu: 0.7, g: 10 };
  const p1 = { ...b, ...r1 };
  const b1 = bilanVirage(p1);
  const b1x2 = bilanVirage({ ...p1, v: p1.v * 2 });
  const r2: Partial<ParamsVirageApp> = { m: 1000, v: kmhVersMs(54), R: 100, mu: 0.7, g: 10 };
  const p2 = { ...b, ...r2 };
  const b2 = bilanVirage(p2);
  const b2s = bilanVirage({ ...p2, R: 50 });
  const r3: Partial<ParamsVirageApp> = { m: 1000, v: kmhVersMs(54), R: 50, mu: 0.3, g: 10 };
  const p3 = { ...b, ...r3 };
  const b3 = bilanVirage(p3);
  const b3sec = bilanVirage({ ...p3, mu: 0.7 });
  const r4: Partial<ParamsVirageApp> = { m: 500, v: kmhVersMs(54), R: 50, mu: 0.7, g: 10 };
  const p4 = { ...b, ...r4 };
  const b4a = bilanVirage(p4);
  const b4b = bilanVirage({ ...p4, m: 2000 });
  return [
    {
      id: "virage-vitesse",
      titre: "Si la vitesse double…",
      consigne: "Prends v = 36 km/h puis v = 72 km/h (R = 50 m, μs = 0,7) et compare la force nécessaire.",
      reglages: r1,
      observer: "la force horizontale nécessaire et la force maximale d'adhérence",
      questions: [
        nombre("vi1-a", "Quelle est la force horizontale nécessaire à 36 km/h ?", "N", b1.Fnec, `v = 10 m/s : F = m v² / R = 1000 × 100 / 50 = ${fr(b1.Fnec, 0)} N.`),
        nombre("vi1-b", "Et à 72 km/h ?", "N", b1x2.Fnec, `v = 20 m/s : F = ${fr(b1x2.Fnec, 0)} N, soit quatre fois plus : la force est proportionnelle à v².`),
        choix("vi1-c", "À 72 km/h, l'adhérence est…", ["suffisante (état à 72 km/h : " + (b1x2.etat === "insuffisante" ? "insuffisante" : "suffisante") + ")", "toujours suffisante", "jamais atteinte"].slice(0, 0).concat(["suffisante", "insuffisante", "exactement à la limite"]), b1x2.etat === "suffisante" ? 0 : b1x2.etat === "insuffisante" ? 1 : 2, `F_nec = ${fr(b1x2.Fnec, 0)} N pour F_max = ${fr(b1x2.Fmax, 0)} N.`),
      ],
    },
    {
      id: "virage-rayon",
      titre: "Virage serré, virage large",
      consigne: "À 54 km/h, compare R = 100 m et R = 50 m : force nécessaire et vitesse limite.",
      reglages: r2,
      observer: "la force nécessaire et la vitesse limite pour les deux rayons",
      questions: [
        nombre("vi2-a", "Force nécessaire pour R = 100 m ?", "N", b2.Fnec, `F = m v² / R = 1000 × 225 / 100 = ${fr(b2.Fnec, 0)} N.`),
        nombre("vi2-b", "Force nécessaire pour R = 50 m ?", "N", b2s.Fnec, `Rayon divisé par 2, force doublée : ${fr(b2s.Fnec, 0)} N.`),
        nombre("vi2-c", "Vitesse limite (en km/h) pour R = 100 m ?", "km/h", b2.vlimKmh, `v_lim = sqrt(μs g R) = sqrt(0,7 × 10 × 100) = ${fr(b2.vlim, 2)} m/s = ${fr(b2.vlimKmh, 1)} km/h.`),
      ],
    },
    {
      id: "virage-adherence",
      titre: "Influence de l'adhérence",
      consigne: "À 54 km/h dans un virage de 50 m, passe de μs = 0,7 (route sèche) à μs = 0,3 (route mouillée).",
      reglages: r3,
      observer: "l'indicateur d'adhérence et la vitesse limite",
      questions: [
        nombre("vi3-a", "Vitesse limite (en km/h) pour μs = 0,3 ?", "km/h", b3.vlimKmh, `v_lim = sqrt(0,3 × 10 × 50) = ${fr(b3.vlim, 2)} m/s = ${fr(b3.vlimKmh, 1)} km/h : inférieure à 54 km/h.`),
        choix("vi3-b", "À 54 km/h avec μs = 0,3, l'adhérence est…", ["suffisante", "insuffisante", "exactement à la limite"], b3.etat === "suffisante" ? 0 : b3.etat === "insuffisante" ? 1 : 2, `F_nec = ${fr(b3.Fnec, 0)} N > F_max = ${fr(b3.Fmax, 0)} N : le véhicule ne peut plus suivre la trajectoire circulaire.`),
        nombre("vi3-c", "Vitesse limite (en km/h) pour μs = 0,7 ?", "km/h", b3sec.vlimKmh, `v_lim = sqrt(0,7 × 10 × 50) = ${fr(b3sec.vlim, 2)} m/s = ${fr(b3sec.vlimKmh, 1)} km/h.`),
      ],
    },
    {
      id: "virage-masse",
      titre: "La masse se simplifie",
      consigne: "Compare m = 500 kg et m = 2000 kg (54 km/h, R = 50 m, μs = 0,7) : force nécessaire, force maximale et vitesse limite.",
      reglages: r4,
      observer: "la vitesse limite pour deux masses différentes",
      questions: [
        nombre("vi4-a", "Vitesse limite pour m = 500 kg ?", "km/h", b4a.vlimKmh, `v_lim = sqrt(μs g R) = ${fr(b4a.vlimKmh, 1)} km/h.`),
        nombre("vi4-b", "Vitesse limite pour m = 2000 kg ?", "km/h", b4b.vlimKmh, "Identique : m v² / R ≤ μs m g, la masse se simplifie."),
        nombre("vi4-c", "Rapport F_nec / F_max pour m = 500 kg ?", "", b4a.rapport, `Le rapport ${fr(b4a.rapport, 3)} est le même pour 2000 kg : ${fr(b4b.rapport, 3)}.`),
      ],
    },
  ].map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) })) as Array<Activite<ParamsVirageApp>>;
}

// --- Pendule conique ---------------------------------------------------------------------------------------------------------------

export function activitesPendule(): Array<Activite<ParamsPenduleApp>> {
  const b = PENDULE_APP_DEFAUT;
  const r1: Partial<ParamsPenduleApp> = { m: 0.1, L: 0.5, alpha: 30, g: 10 };
  const p1 = { ...b, ...r1 };
  const b1 = bilanPendule(p1);
  const b1m = bilanPendule({ ...p1, m: 0.4 });
  const r2: Partial<ParamsPenduleApp> = { m: 0.1, L: 0.5, alpha: 30, g: 10 };
  const b2 = bilanPendule({ ...b, ...r2, L: 2 });
  const r3: Partial<ParamsPenduleApp> = { m: 0.1, L: 1, alpha: 20, g: 10 };
  const p3 = { ...b, ...r3 };
  const b3a = bilanPendule(p3);
  const b3b = bilanPendule({ ...p3, alpha: 60 });
  const r4: Partial<ParamsPenduleApp> = { m: 0.2, L: 0.8, alpha: 45, g: 10 };
  const p4 = { ...b, ...r4 };
  const b4 = bilanPendule(p4);
  return [
    {
      id: "pendule-masse",
      titre: "Influence de la masse",
      consigne: "Prends m = 0,1 kg puis m = 0,4 kg (L = 0,5 m, α = 30°) : compare la tension, la vitesse et la période.",
      reglages: r1,
      observer: "la tension, la vitesse et la période pour les deux masses",
      questions: [
        nombre("pe1-a", "Quelle est la tension pour m = 0,1 kg ?", "N", b1.T, `T = m g / cos α = 1 / cos 30° = ${fr(b1.T, 3)} N.`),
        nombre("pe1-b", "Quelle est la tension pour m = 0,4 kg ?", "N", b1m.T, `Masse × 4, tension × 4 : ${fr(b1m.T, 3)} N.`),
        nombre("pe1-c", "Quelle est la vitesse dans les deux cas ?", "m/s", b1.v, `v = sqrt(g R tan α) = ${fr(b1.v, 3)} m/s : indépendante de la masse.`),
      ],
    },
    {
      id: "pendule-longueur",
      titre: "Influence de la longueur du fil",
      consigne: "À α = 30°, prends L = 0,5 m puis L = 2 m : compare le rayon et la période.",
      reglages: r2,
      observer: "le rayon du cercle et la période",
      questions: [
        nombre("pe2-a", "Période pour L = 0,5 m ?", "s", bilanPendule({ ...b, ...r2 }).periode, `T_p = 2π sqrt(L cos α / g) = ${fr(bilanPendule({ ...b, ...r2 }).periode, 3)} s.`),
        nombre("pe2-b", "Période pour L = 2 m ?", "s", b2.periode, `L × 4, période × 2 : ${fr(b2.periode, 3)} s = ${fr(periodeSelonLongueur(2, 10, 30), 3)} s.`),
        nombre("pe2-c", "Rayon du cercle pour L = 2 m ?", "m", b2.R, `R = L sin α = 2 × 0,5 = ${fr(b2.R, 2)} m.`),
      ],
    },
    {
      id: "pendule-angle",
      titre: "Influence de l'angle",
      consigne: "Avec L = 1 m, compare α = 20° et α = 60° : tension, vitesse et période.",
      reglages: r3,
      observer: "la tension, la vitesse et la période pour les deux angles",
      questions: [
        nombre("pe3-a", "Tension pour α = 20° ?", "N", b3a.T, `T = 0,1 × 10 / cos 20° = ${fr(b3a.T, 3)} N.`),
        nombre("pe3-b", "Tension pour α = 60° ?", "N", b3b.T, `T = 1 / cos 60° = ${fr(b3b.T, 3)} N : elle augmente avec l'angle.`),
        choix("pe3-c", "Quand α augmente, la période…", ["diminue", "augmente", "ne change pas"], b3b.periode < b3a.periode ? 0 : 1, `T_p passe de ${fr(b3a.periode, 3)} s à ${fr(b3b.periode, 3)} s.`),
      ],
    },
    {
      id: "pendule-vertical",
      titre: "Compensation verticale",
      consigne: "Prends m = 0,2 kg, L = 0,8 m, α = 45° et lis les composantes de la tension : verticale et radiale.",
      reglages: r4,
      observer: "les composantes de la tension et le poids",
      questions: [
        nombre("pe4-a", "Composante verticale de la tension T cos α ?", "N", b4.Tz, `T cos α = m g = ${fr(b4.P, 2)} N : elle compense le poids.`),
        nombre("pe4-b", "Composante radiale T sin α ?", "N", b4.Tr, `T sin α = m g tan α = ${fr(b4.Tr, 2)} N, égale à m v² / R : c'est la force centripète.`),
      ],
    },
  ].map((a) => ({ ...a, ...(TEXTES[a.id] ?? { objectif: a.titre, conclusion: "" }) })) as Array<Activite<ParamsPenduleApp>>;
}

export { msVersKmh };

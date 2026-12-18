/**
 * Questions du mode « S'exercer » du laboratoire des oscillateurs : générées à partir des paramètres COURANTS,
 * réponses calculées par le moteur physique (lib/oscillateurs.ts). Tolérance relative de 2 % par défaut.
 */
import { fr } from "@/lib/cinematique";
import type { Question } from "@/lib/dynamiqueExercices";
import {
  EPS,
  allongementStatique,
  amortissementCritique,
  amplitude,
  bilanVertical,
  elongation,
  energieElastique,
  energieMecanique,
  etatAssociation,
  forceRappel,
  frequencePropre,
  instantsExtremes,
  lambdaAmortissement,
  longueurEquilibre,
  longueurRessort,
  omega0,
  passagesEquilibre,
  periodePropre,
  phaseInitiale,
  pseudoPulsation,
  raideurEquivalente,
  regime,
  vitesse,
  vitesseMaximale,
  accelerationMaximale,
  type Amorti,
  type Libre,
  type Montage,
  type Regime,
  type Vertical,
} from "@/lib/oscillateurs";
import type { ParamsAssociation, ParamsHooke } from "@/lib/laboOscillateurs";

const nombre = (id: string, enonce: string, unite: string, attendu: number, explication: string, tol = 0.02): Question => ({ id, type: "nombre", enonce, unite, attendu, tol, explication });
const choix = (id: string, enonce: string, options: string[], attendu: number, explication: string): Question => ({ id, type: "choix", enonce, options, attendu, explication });
const ok = (qs: Array<Question | null>): Question[] => qs.filter((q): q is Question => q !== null && (q.type !== "nombre" || Number.isFinite(q.attendu)));
const f = (x: number, d = 3) => fr(x, d);

export function questionsHooke(p: ParamsHooke): Question[] {
  const xq = Math.abs(p.x) > 1e-9 ? p.x : 0.05;
  const Fq = forceRappel(p.k, xq);
  return ok([
    nombre("h-longueur", `Le ressort de longueur à vide ${f(p.l0)} m est déformé de x = ${f(p.x)} m. Quelle est sa longueur instantanée ℓ ?`, "m", longueurRessort(p.l0, p.x), "ℓ = ℓ₀ + x, où x est la déformation algébrique (négative en compression)."),
    nombre("h-force", `Pour k = ${f(p.k, 1)} N/m et x = ${f(xq)} m, calcule la force algébrique F_x = −k x (avec son signe).`, "N", Fq, "F_x = −k x : elle est de signe opposé à la déformation, c'est une force de rappel."),
    choix("h-sens", `Le ressort est ${xq > 0 ? "étiré" : "comprimé"} (x ${xq > 0 ? ">" : "<"} 0). Dans quel sens la force exercée par le ressort sur le solide est-elle orientée ?`, ["Dans le sens de l'axe x (F_x > 0)", "Dans le sens opposé à l'axe x (F_x < 0)", "Elle est nulle"], xq > 0 ? 1 : 0, "La force de rappel s'oppose toujours à la déformation : elle tend à ramener le ressort à sa longueur à vide."),
    nombre("h-energie", `Calcule l'énergie potentielle élastique E_p = ½ k x² pour k = ${f(p.k, 1)} N/m et x = ${f(xq)} m.`, "J", energieElastique(p.k, xq), "E_p = ½ k x² est toujours positive ou nulle : elle ne dépend pas du signe de x."),
    nombre("h-raideur", `On mesure une force d'intensité |F| = ${f(p.k * 0.03, 2)} N pour une déformation de 0,030 m. Déduis la raideur k.`, "N/m", p.k, "k = |F| / |x| : c'est la valeur absolue du coefficient directeur de la droite F_x(x)."),
    nombre("h-pente", `Quel est le coefficient directeur (pente) de la droite F_x = f(x) pour ce ressort (k = ${f(p.k, 1)} N/m) ?`, "N/m", -p.k, "La droite passe par l'origine et sa pente est négative : F_x = −k x, donc pente = −k."),
  ]);
}

export function questionsHorizontal(p: Libre): Question[] {
  const w = omega0(p.m, p.k);
  const A = amplitude(p);
  return ok([
    nombre("o-omega", `Calcule la pulsation propre ω₀ = √(k/m) pour m = ${f(p.m, 2)} kg et k = ${f(p.k, 1)} N/m.`, "rad/s", w, "ω₀ = √(k/m) ; elle ne dépend que de la masse et de la raideur."),
    nombre("o-periode", `Calcule la période propre T₀ = 2π√(m/k).`, "s", periodePropre(p.m, p.k), "T₀ = 2π/ω₀ ; elle ne dépend pas de l'amplitude."),
    nombre("o-frequence", `Calcule la fréquence propre f₀ = 1/T₀.`, "Hz", frequencePropre(p.m, p.k), "f₀ = 1/T₀ = ω₀/(2π)."),
    A > EPS ? nombre("o-amplitude", `Avec x₀ = ${f(p.x0)} m et v₀ = ${f(p.v0)} m/s, calcule l'amplitude A = √(x₀² + v₀²/ω₀²).`, "m", A, "A est la valeur maximale de |x(t)| ; elle est fixée par les conditions initiales.") : null,
    nombre("o-force", `Quelle est la force de rappel F_x = −k x à la date t = 0 (x₀ = ${f(p.x0)} m) ?`, "N", forceRappel(p.k, p.x0), "F_x = −k x ; en x₀ > 0 elle est négative, en x₀ < 0 elle est positive."),
    nombre("o-accel", `Calcule l'accélération à t = 0 : a(0) = −ω₀² x₀.`, "m/s²", -w * w * p.x0, "Par le théorème du centre d'inertie, m a = −k x, donc a = −(k/m) x = −ω₀² x."),
    choix("o-vmax", "À quel endroit la vitesse est-elle maximale en valeur absolue ?", ["Aux positions extrêmes x = ±A", "Au passage par la position d'équilibre x = 0", "Elle est constante"], 1, "En x = 0, toute l'énergie est cinétique : v_max = A ω₀."),
  ]);
}

export function questionsVertical(p: Vertical): Question[] {
  const dle = allongementStatique(p);
  const A = amplitude({ m: p.m, k: p.k, x0: p.x0, v0: p.v0 });
  const T = periodePropre(p.m, p.k);
  const b0 = bilanVertical(p, p.x0);
  return ok([
    nombre("v-statique", `À l'équilibre, le poids est compensé par la force du ressort. Calcule l'allongement statique Δℓₑ = m g / k (m = ${f(p.m, 2)} kg, k = ${f(p.k, 1)} N/m, g = ${f(p.g, 1)} N/kg).`, "m", dle, "À l'équilibre : m g = k Δℓₑ."),
    nombre("v-longueur", `Quelle est la longueur du ressort à l'équilibre statique (ℓ₀ = ${f(p.l0)} m) ?`, "m", longueurEquilibre(p), "ℓₑ = ℓ₀ + Δℓₑ."),
    nombre("v-force0", `Quelle est l'intensité de la force exercée par le ressort à l'équilibre statique ?`, "N", p.m * p.g, "Elle est égale au poids m g (la résultante est nulle)."),
    nombre("v-force", `Le solide est écarté de x = ${f(p.x0)} m vers le bas depuis l'équilibre. Calcule l'intensité de la force du ressort : k (Δℓₑ + x).`, "N", Math.abs(b0.rappel), "Le ressort est allongé de Δℓₑ + x : sa force vaut k (Δℓₑ + x)."),
    nombre("v-resultante", `Pour x = ${f(p.x0)} m, calcule la résultante des forces selon l'axe vers le bas : m g − k (Δℓₑ + x).`, "N", b0.resultante, "La résultante se réduit à −k x : c'est ce qui rend le mouvement harmonique autour de l'équilibre."),
    nombre("v-periode", `Calcule la période propre T₀ de l'oscillateur vertical.`, "s", T, "T₀ = 2π√(m/k) : la pesanteur n'intervient pas."),
    choix("v-lune", "Le même dispositif est transporté sur la Lune (g plus petit). Que devient la période propre ?", ["Elle augmente", "Elle ne change pas", "Elle diminue"], 1, "T₀ = 2π√(m/k) ne contient pas g : la pesanteur déplace seulement la position d'équilibre (Δℓₑ = m g / k)."),
    A > EPS ? nombre("v-lmax", `Calcule la longueur maximale du ressort pendant les oscillations (amplitude A = ${f(A)} m).`, "m", longueurEquilibre(p) + A, "ℓ_max = ℓₑ + A.") : null,
  ]);
}

export function questionsConditions(p: Libre): Question[] {
  const w = omega0(p.m, p.k);
  const A = amplitude(p);
  const phi = phaseInitiale(p);
  const t1 = periodePropre(p.m, p.k) / 8;
  return ok([
    A > EPS ? nombre("c-amplitude", `Calcule l'amplitude A = √(x₀² + v₀²/ω₀²) (x₀ = ${f(p.x0)} m, v₀ = ${f(p.v0)} m/s, ω₀ = ${f(w, 2)} rad/s).`, "m", A, "A = √(x₀² + (v₀/ω₀)²).") : null,
    nombre("c-omega", `Calcule la pulsation propre ω₀ (m = ${f(p.m, 2)} kg, k = ${f(p.k, 1)} N/m).`, "rad/s", w, "ω₀ = √(k/m) : elle ne dépend pas des conditions initiales."),
    phi !== null ? nombre("c-phase", `Calcule la phase initiale φ ∈ ]−π ; π] avec φ = atan2(−v₀/ω₀ ; x₀).`, "rad", phi, "cos φ = x₀/A et sin φ = −v₀/(A ω₀) : atan2 donne le bon quadrant.", 0.02) : null,
    nombre("c-vmax", `Calcule la vitesse maximale v_max = A ω₀.`, "m/s", vitesseMaximale(p), "v_max = A ω₀, atteinte au passage par la position d'équilibre."),
    nombre("c-x", `Calcule l'élongation x à l'instant t = ${f(t1, 3)} s.`, "m", elongation(p, t1), "x(t) = x₀ cos ω₀t + (v₀/ω₀) sin ω₀t."),
    nombre("c-v", `Calcule la vitesse v à l'instant t = ${f(t1, 3)} s.`, "m/s", vitesse(p, t1), "v(t) = −x₀ ω₀ sin ω₀t + v₀ cos ω₀t."),
    choix("c-nulle", "Que peut-on dire de la phase initiale quand x₀ = 0 et v₀ = 0 ?", ["φ = 0", "Elle n'est pas définie : le solide ne bouge pas", "φ = π"], 1, "Avec A = 0 il n'y a pas d'oscillation : la phase n'a aucun sens physique."),
  ]);
}

export function questionsCinematique(p: Libre): Question[] {
  const T = periodePropre(p.m, p.k);
  const w = omega0(p.m, p.k);
  const A = amplitude(p);
  const eq = passagesEquilibre(p, 2 * T);
  const ext = instantsExtremes(p, 2 * T).filter((t) => t > EPS);
  return ok([
    A > EPS ? nombre("k-amp", `Lis l'amplitude des oscillations (calcule A = √(x₀² + v₀²/ω₀²)).`, "m", A, "A est la valeur maximale de x(t).") : null,
    nombre("k-periode", `Calcule la période T₀ du mouvement.`, "s", T, "T₀ = 2π√(m/k) ; c'est aussi l'intervalle entre deux maxima successifs de x(t)."),
    eq.length ? nombre("k-eq", `À quelle date (t > 0 ou t = 0) le solide passe-t-il pour la première fois par la position d'équilibre ?`, "s", eq[0], "Le solide passe par x = 0 quand cos(ω₀t + φ) = 0.", 0.02) : null,
    ext.length ? nombre("k-ext", `À quelle date t > 0 le solide atteint-il sa première position extrême ?`, "s", ext[0], "Aux extrémités, v = 0 et |x| = A ; deux extrémités successives sont séparées de T₀/2.") : null,
    nombre("k-vmax", `Calcule la valeur maximale de la vitesse v_max = A ω₀.`, "m/s", vitesseMaximale(p), "v_max = A ω₀."),
    nombre("k-amax", `Calcule la valeur maximale de l'accélération a_max = A ω₀².`, "m/s²", accelerationMaximale(p), "a_max = A ω₀², atteinte aux positions extrêmes."),
    choix("k-dephasage", "Quel est le déphasage de la vitesse v(t) par rapport à l'élongation x(t) ?", ["v est en avance de π/2", "v est en retard de π/2", "v et x sont en opposition de phase"], 0, "v = x'(t) = −A ω₀ sin(ω₀t + φ) = A ω₀ cos(ω₀t + φ + π/2)."),
    choix("k-opposition", "Quelle relation lie l'accélération a(t) à l'élongation x(t) ?", ["a = −ω₀² x : en opposition de phase", "a = ω₀² x : en phase", "a = −ω₀ x : en quadrature"], 0, `a = x''(t) = −ω₀² x avec ω₀² = ${f(w * w, 1)} s⁻².`),
  ]);
}

export function questionsEnergie(p: Libre, vertical: { g: number; l0: number } | null): Question[] {
  const A = amplitude(p);
  const Em = energieMecanique(p);
  const vmax = vitesseMaximale(p);
  return ok([
    nombre("e-em", `Calcule l'énergie mécanique E_m = ½ k A² (k = ${f(p.k, 1)} N/m, A = ${f(A)} m).`, "J", Em, "E_m = E_c + E_p reste constante en l'absence de frottement."),
    nombre("e-ep0", `Calcule E_p à l'instant initial (x₀ = ${f(p.x0)} m) : E_p = ½ k x₀².`, "J", energieElastique(p.k, p.x0), vertical ? "Relative à l'équilibre, l'énergie potentielle totale (élastique + pesanteur) vaut ½ k x²." : "E_p = ½ k x² avec x = 0 à la longueur à vide."),
    nombre("e-ec0", `Calcule E_c à l'instant initial (v₀ = ${f(p.v0)} m/s) : E_c = ½ m v₀².`, "J", 0.5 * p.m * p.v0 * p.v0, "E_c = ½ m v²."),
    nombre("e-vmax", `Utilise la conservation de l'énergie pour trouver la vitesse maximale (au passage par x = 0) : v_max = √(2 E_m / m).`, "m/s", vmax, "En x = 0, E_p = 0 donc E_c = E_m."),
    A > EPS ? nombre("e-egal", `Pour quelle valeur absolue de l'élongation a-t-on E_c = E_p ? (|x| = A/√2)`, "m", A / Math.SQRT2, "E_c = E_p = E_m/2 donne ½ k x² = ¼ k A².") : null,
    choix("e-extremite", "Que devient l'énergie aux positions extrêmes ?", ["Elle est entièrement cinétique", "Elle est entièrement potentielle", "Elle est nulle"], 1, "Aux extrémités v = 0 : E_c = 0 et E_p = E_m."),
    vertical ? choix("e-vertical", "Pour le montage vertical, quelle est l'énergie potentielle totale (élastique + pesanteur) relative à l'équilibre ?", ["½ k (Δℓₑ + x)²", "½ k x²", "m g x"], 1, "E_p,él + E_p,pes − ½ k Δℓₑ² = ½ k x² car k Δℓₑ = m g.") : null,
  ]);
}

export function questionsAssociations(p: ParamsAssociation): Question[] {
  const { montage, k1, k2, m } = p;
  const keq = raideurEquivalente(montage, k1, k2);
  const xq = Math.abs(p.x0) > 1e-9 ? p.x0 : 0.05;
  const e = etatAssociation(montage, k1, k2, xq);
  const T = (mt: Montage) => periodePropre(m, raideurEquivalente(mt, k1, k2));
  const nom = montage === "serie" ? "en série" : montage === "parallele" ? "en parallèle" : "opposés (de part et d'autre du solide)";
  const formule = montage === "serie" ? "1/k_eq = 1/k₁ + 1/k₂" : "k_eq = k₁ + k₂";
  return ok([
    nombre("a-keq", `Les deux ressorts (k₁ = ${f(k1, 1)} N/m, k₂ = ${f(k2, 1)} N/m) sont montés ${nom}. Calcule la raideur équivalente k_eq.`, "N/m", keq, `Montage ${nom} : ${formule}.`),
    nombre("a-periode", `Calcule la période propre T₀ = 2π√(m/k_eq) pour m = ${f(m, 2)} kg.`, "s", T(montage), "La période se calcule avec la raideur équivalente."),
    nombre("a-force", `Le solide est déplacé de x = ${f(xq)} m. Calcule l'intensité de la force résultante.`, "N", Math.abs(e.resultante), "La résultante vaut −k_eq x."),
    montage === "serie"
      ? nombre("a-d1", `En série, quel est l'allongement du ressort 1 pour un déplacement total x = ${f(xq)} m ?`, "m", e.d1, "Les deux ressorts exercent la même force : k₁ d₁ = k₂ d₂ et d₁ + d₂ = x.")
      : nombre("a-f1", `Quelle est l'intensité de la force exercée par le ressort 1 pour x = ${f(xq)} m ?`, "N", Math.abs(e.F1), "Chaque ressort exerce la force k_i |d_i| avec |d_i| = |x|."),
    nombre("a-ep", `Calcule l'énergie potentielle totale emmagasinée dans les deux ressorts pour x = ${f(xq)} m.`, "J", e.epTotale, "Ep = ½ k₁ d₁² + ½ k₂ d₂² = ½ k_eq x²."),
    choix("a-compare", `Pour ces valeurs de k₁ et k₂, quel montage donne la plus grande période propre ?`, ["Les ressorts en série", "Les ressorts en parallèle", "Les ressorts opposés"], T("serie") >= T("parallele") ? 0 : 1, "La période est d'autant plus grande que la raideur équivalente est petite : la raideur équivalente la plus faible est celle du montage en série."),
  ]);
}

const NOM_REGIME: Record<Regime, string> = { "non-amorti": "sans amortissement", "pseudo-periodique": "pseudo-périodique", critique: "critique", suramorti: "suramorti (apériodique)" };

export function questionsAmortissement(p: Amorti): Question[] {
  const bc = amortissementCritique(p.m, p.k);
  const lam = lambdaAmortissement(p);
  const w = pseudoPulsation(p);
  const regimes = ["Sans amortissement", "Pseudo-périodique", "Critique", "Suramorti (apériodique)"];
  const r = regime(p);
  const idx = r === "non-amorti" ? 0 : r === "pseudo-periodique" ? 1 : r === "critique" ? 2 : 3;
  return ok([
    nombre("m-w0", `Calcule la pulsation propre ω₀ = √(k/m) (m = ${f(p.m, 2)} kg, k = ${f(p.k, 1)} N/m).`, "rad/s", omega0(p.m, p.k), "ω₀ est la pulsation de l'oscillateur non amorti."),
    nombre("m-bc", `Calcule le coefficient d'amortissement critique b_c = 2√(k m).`, "kg/s", bc, "L'amortissement est critique quand b = b_c, c'est-à-dire λ = ω₀."),
    nombre("m-lambda", `Calcule le coefficient λ = b / (2m) pour b = ${f(p.b, 2)} kg/s.`, "s⁻¹", lam, "λ mesure la rapidité de la décroissance de l'enveloppe e^(−λt)."),
    choix("m-regime", `Avec b = ${f(p.b, 2)} kg/s et b_c = ${f(bc, 2)} kg/s, quel est le régime ?`, regimes, idx, `Régime ${NOM_REGIME[r]} : on compare b à b_c = 2√(k m) (ou λ à ω₀).`),
    w !== null ? nombre("m-pseudo", `Calcule la pseudo-pulsation ω = √(ω₀² − λ²).`, "rad/s", w, "En régime pseudo-périodique, ω < ω₀ : la pseudo-période est plus grande que la période propre.") : nombre("m-tau", `Calcule la durée caractéristique 1/λ de la décroissance (λ = b/(2m)).`, "s", lam > 0 ? 1 / lam : Number.NaN, "Au bout de 1/λ, l'enveloppe est multipliée par e⁻¹ ≈ 0,37."),
    choix("m-energie", "Comment évolue l'énergie mécanique du système avec b > 0 ?", ["Elle reste constante", "Elle diminue (dissipée par les frottements)", "Elle augmente"], p.b > 0 ? 1 : 0, p.b > 0 ? "dE_m/dt = −b v² ≤ 0 : l'énergie est dissipée sous forme de chaleur." : "Avec b = 0, l'énergie mécanique est conservée : dE_m/dt = 0."),
  ]);
}

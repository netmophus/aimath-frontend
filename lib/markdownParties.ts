/**
 * Découpage de texte Markdown pour l'administration : édition par PARTIES (sections « ## ») et aperçu PROGRESSIF (blocs).
 *
 * Garantie centrale : le découpage est SANS PERTE — `parties.map(p => p.texte).join("") === texte`, caractère pour caractère
 * (y compris les retours à la ligne), donc modifier une partie puis recomposer ne peut ni perdre ni réordonner du contenu.
 */

export interface Partie {
  /** Titre de la section (« ## … » sans les dièses), ou « Introduction » pour ce qui précède le premier « ## ». */
  titre: string;
  texte: string;
}

const BARRIERE = /^\s{0,3}(`{3,}|~{3,})/;

/** Lignes du texte AVEC leur fin de ligne ; l'état « dans un bloc de code » est connu pour chacune. */
function* lignes(texte: string): Generator<{ ligne: string; dansCode: boolean }> {
  let pos = 0;
  let barriere: string | null = null;
  while (pos < texte.length) {
    const fin = texte.indexOf("\n", pos);
    const stop = fin === -1 ? texte.length : fin + 1;
    const ligne = texte.slice(pos, stop);
    const m = BARRIERE.exec(ligne);
    let dansCode = barriere !== null;
    if (m) {
      const car = m[1][0];
      if (barriere === null) {
        barriere = car.repeat(m[1].length);
        dansCode = true;
      } else if (car === barriere[0] && m[1].length >= barriere.length && ligne.trim() === m[1]) {
        barriere = null; // la ligne de fermeture fait encore partie du bloc
      }
    }
    yield { ligne, dansCode };
    pos = stop;
  }
}

export function decouperParties(texte: string): Partie[] {
  const parties: Partie[] = [];
  let titre = "Introduction";
  let courant = "";
  for (const { ligne, dansCode } of lignes(texte)) {
    if (!dansCode && /^## (?!#)/.test(ligne)) {
      if (courant !== "") parties.push({ titre, texte: courant });
      titre = ligne.replace(/^##\s+/, "").replace(/\s+$/, "") || "(sans titre)";
      courant = ligne;
    } else {
      courant += ligne;
    }
  }
  if (courant !== "" || parties.length === 0) parties.push({ titre, texte: courant });
  return parties;
}

export function recomposer(parties: readonly { texte: string }[]): string {
  return parties.map((p) => p.texte).join("");
}

/**
 * Recomposition pour l'ÉDITION : comme `recomposer`, mais une section qui ne finit plus par un retour à la ligne (l'utilisateur a
 * effacé le dernier) en reçoit un, sinon le « ## » de la section suivante se retrouverait au milieu d'une ligne et deux sections
 * fusionneraient. Sur des sections intactes le résultat est identique à `recomposer`.
 */
export function recomposerPourEdition(parties: readonly { texte: string }[]): string {
  return parties.map((p, i) => (i < parties.length - 1 && p.texte !== "" && !p.texte.endsWith("\n") ? p.texte + "\n" : p.texte)).join("");
}

/** Seuils : au-delà, une rubrique est éditée partie par partie. */
export const SEUIL_PARTIES = 20_000;

/** Une rubrique est-elle éditée par parties ? Les démonstrations le sont dès qu'elles ont plusieurs sections (catalogue). */
export function doitEtreDecoupee(champ: string, texte: string): boolean {
  const n = decouperParties(texte).length;
  if (n < 2) return false;
  if (champ === "demonstrations") return true;
  return texte.length > SEUIL_PARTIES && n >= 3;
}

/**
 * Blocs d'aperçu : coupe aux lignes vides (jamais dans un bloc de code ni dans un bloc « $$ … $$ »), avant un titre une fois
 * `min` caractères atteints, ou dès `max` caractères. Sans perte : la concaténation redonne le texte d'origine.
 */
export function decouperApercu(texte: string, min = 1_000, max = 2_200): string[] {
  const blocs: string[] = [];
  let courant = "";
  let dansMaths = false;
  let precedenteVide = false;
  for (const { ligne, dansCode } of lignes(texte)) {
    const vide = ligne.trim() === "";
    const titre = !dansCode && !dansMaths && /^#{1,3} /.test(ligne);
    const peutCouper = !dansCode && !dansMaths && courant !== "";
    if (peutCouper && ((titre && courant.length >= min) || (precedenteVide && !vide && courant.length >= max))) {
      blocs.push(courant);
      courant = "";
    }
    courant += ligne;
    if (!dansCode && ligne.trim() === "$$") dansMaths = !dansMaths;
    precedenteVide = vide;
  }
  if (courant !== "" || blocs.length === 0) blocs.push(courant);
  return blocs;
}

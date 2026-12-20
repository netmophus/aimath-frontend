/**
 * Découpage d'une rubrique volumineuse en PARTIES (titres de niveau 2 « ## »), pour ne rendre — formules, images,
 * simulations — que la partie choisie par l'élève. Une partie contient ses sous-sections « ### » : le rendu en cartes
 * (CarteSection) les découpe ensuite comme avant.
 *
 * Même garde que decouperSections : fins de ligne normalisées, et aucun titre reconnu à l'intérieur d'un bloc de code.
 * Fonction pure, testée (lib/lecon/__tests__/parties.test.ts).
 */

export interface PartieMarkdown {
  /** null : texte d'introduction avant le premier « ## ». */
  titre: string | null;
  /** Markdown de la partie SANS la ligne de titre « ## » (le titre est rendu par l'interface). */
  contenu: string;
  /** Premier paragraphe utile (texte brut, formules conservées), pour une carte de catalogue. */
  extrait: string;
}

const MOTIF_H2 = /^##\s+(.+?)\s*#*\s*$/;
const MOTIF_H3 = /^###\s+(.+?)\s*#*\s*$/;
const MOTIF_BORDURE_FENCE = /^(`{3,}|~{3,})/;
const MOTIF_TITRE_ENONCE = /énoncé|propriété|résultat|théorème|définition/i;

/** Coupe au mot près, sans jamais laisser une formule « $…$ » ouverte. */
export function raccourcir(texte: string, max: number): string {
  const propre = texte.replace(/\s+/g, " ").trim();
  if (propre.length <= max) return propre;
  let coupe = propre.slice(0, max);
  coupe = coupe.slice(0, Math.max(coupe.lastIndexOf(" "), 40));
  if ((coupe.match(/\$/g) ?? []).length % 2 === 1) coupe = coupe.slice(0, coupe.lastIndexOf("$"));
  return `${coupe.trimEnd()} …`;
}

function premierParagraphe(lignes: string[]): string {
  const paragraphes: string[] = [];
  let courant: string[] = [];
  let dansCode = false;
  let dansBloc = false;
  for (const ligne of lignes) {
    const brut = ligne.trim();
    if (MOTIF_BORDURE_FENCE.test(brut)) {
      dansCode = !dansCode;
      continue;
    }
    if (dansCode) continue;
    if (brut === "$$") {
      dansBloc = !dansBloc;
      continue;
    }
    if (dansBloc) continue;
    if (!brut) {
      if (courant.length) paragraphes.push(courant.join(" "));
      courant = [];
      continue;
    }
    if (/^(#{1,6}\s|\||!\[)/.test(brut)) continue;
    courant.push(brut.replace(/^>\s*/, "").replace(/^(?:[-*]|\d+\.)\s+/, ""));
  }
  if (courant.length) paragraphes.push(courant.join(" "));
  return paragraphes.find((p) => p.replace(/[*_`>\s]/g, "").length > 12) ?? paragraphes[0] ?? "";
}

/** Extrait d'une partie : le premier paragraphe de la sous-section « Énoncé / Propriété… » si elle existe, sinon du début. */
export function extraitDePartie(lignes: string[]): string {
  let debut = -1;
  for (let i = 0; i < lignes.length; i++) {
    const m = lignes[i].match(MOTIF_H3);
    if (m && MOTIF_TITRE_ENONCE.test(m[1])) {
      debut = i + 1;
      break;
    }
  }
  const source = debut >= 0 ? lignes.slice(debut) : lignes;
  // Les termes de glossaire [[slug|texte]] deviennent du texte simple : l'extrait vit dans un bouton (pas de lien imbriqué).
  const texte = premierParagraphe(source).replace(/\*\*|__/g, "").replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/gi, "$1").replace(/\[\[([a-z0-9-]+)\]\]/gi, "$1");
  return raccourcir(texte, 230);
}

export function decouperParties(markdown: string): PartieMarkdown[] {
  const texte = (markdown ?? "").replace(/\r\n?/g, "\n").trim();
  if (!texte) return [];
  const parties: PartieMarkdown[] = [];
  let titre: string | null = null;
  let tampon: string[] = [];
  let dansCode = false;

  const cloturer = () => {
    const contenu = tampon.join("\n").trim();
    if (contenu || titre !== null) {
      if (contenu || titre) parties.push({ titre, contenu, extrait: extraitDePartie(tampon) });
    }
    tampon = [];
  };

  for (const ligne of texte.split("\n")) {
    if (MOTIF_BORDURE_FENCE.test(ligne.trim())) {
      dansCode = !dansCode;
      tampon.push(ligne);
      continue;
    }
    const m = !dansCode ? ligne.match(MOTIF_H2) : null;
    if (m) {
      cloturer();
      titre = m[1].trim();
    } else tampon.push(ligne);
  }
  cloturer();
  return parties;
}

/** Numéro lisible d'une partie (« Démonstration 12. … » → 12, « IV. … » → « IV », « A. … » → « A »), sinon null. */
export function numeroDePartie(titre: string | null): string | null {
  if (!titre) return null;
  const m = titre.match(/^(?:Démonstration|Partie|Chapitre|Exercice)\s+(\d+)\b/i) ?? titre.match(/^([IVXLC]+|[A-Z]|\d+)[.)]\s/);
  return m ? m[1] : null;
}

/** Titre d'une partie sans son préfixe de numérotation (« Démonstration 12. Titre » → « Titre »). */
export function titreSansNumero(titre: string): string {
  return titre.replace(/^(?:(?:Démonstration|Partie|Chapitre|Exercice)\s+\d+\s*[.:)—-]\s*|(?:[IVXLC]+|[A-Z]|\d+)[.)]\s+)/i, "").trim() || titre;
}

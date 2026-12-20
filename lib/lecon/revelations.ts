/**
 * Défis à indices : un contenu Markdown est découpé aux titres `#### Indice N` et `#### Correction…` (hors blocs de code).
 * La partie avant le premier titre réservé (énoncé) reste visible ; chaque bloc réservé n'est rendu qu'après un clic de l'élève.
 */

export interface BlocRevelation {
  /** « Indice 1 », « Correction détaillée »… */
  titre: string;
  contenu: string;
  type: "indice" | "correction";
}

export interface ContenuAvecRevelations {
  visible: string;
  blocs: BlocRevelation[];
}

const MOTIF = /^####\s+(Indice\b.*|Correction\b.*?)\s*$/i;

export function separerRevelations(contenu: string): ContenuAvecRevelations {
  const lignes = contenu.split("\n");
  const visible: string[] = [];
  const blocs: BlocRevelation[] = [];
  let courant: { titre: string; type: "indice" | "correction"; lignes: string[] } | null = null;
  let enCode = false;
  for (const ligne of lignes) {
    if (/^\s*(```|~~~)/.test(ligne)) enCode = !enCode;
    const m = !enCode ? MOTIF.exec(ligne) : null;
    if (m) {
      if (courant) blocs.push({ titre: courant.titre, type: courant.type, contenu: courant.lignes.join("\n").trim() });
      const titre = m[1].trim();
      courant = { titre, type: /^indice/i.test(titre) ? "indice" : "correction", lignes: [] };
      continue;
    }
    // Un autre titre de niveau ≤ 4 ferme le bloc réservé (retour au texte visible).
    if (!enCode && courant && /^#{1,4}\s/.test(ligne)) {
      blocs.push({ titre: courant.titre, type: courant.type, contenu: courant.lignes.join("\n").trim() });
      courant = null;
    }
    (courant ? courant.lignes : visible).push(ligne);
  }
  if (courant) blocs.push({ titre: courant.titre, type: courant.type, contenu: courant.lignes.join("\n").trim() });
  return { visible: visible.join("\n").trim(), blocs };
}

/** Titre de carte d'un défi (« Défi 3 — Les récipients »). */
export const estTitreDefi = (titre: string): boolean => /^D[ée]fi\s+\d+/i.test(titre.trim());

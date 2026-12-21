/**
 * Rubrique « Sujet d'examen » à plusieurs sujets : le texte brut contient, dans cet ordre,
 *   (introduction) ## Sujet 1 … ## Sujet 2 …   [énoncés, gratuits]
 *   ## Corrigé du sujet 1 … ## Corrigé du sujet 2 …   [corrigés, Premium]
 * Le serveur coupe à la première ligne « Corrigé » : un élève non abonné ne reçoit que les énoncés.
 * Ces fonctions découpent chaque partie sans toucher au texte (aucune reformulation).
 */

const FENCE = /^(`{3,}|~{3,})/;

export interface MetaSujet {
  duree: string | null;
  note: string | null;
  niveau: string | null;
}

export interface SujetEnonce {
  numero: number;
  titre: string;
  meta: MetaSujet;
  contenu: string;
}

export interface PartieCorrigee {
  titre: string;
  contenu: string;
}

function lignesHorsCode(texte: string, motif: RegExp): number[] {
  const idx: number[] = [];
  let code = false;
  texte.replace(/\r\n?/g, "\n").split("\n").forEach((l, i) => {
    if (FENCE.test(l.trim())) { code = !code; return; }
    if (!code && motif.test(l)) idx.push(i);
  });
  return idx;
}

function couper(texte: string, motif: RegExp): { avant: string; parties: { ligne: string; corps: string }[] } {
  const lignes = texte.replace(/\r\n?/g, "\n").split("\n");
  const idx = lignesHorsCode(texte, motif);
  if (idx.length === 0) return { avant: texte, parties: [] };
  const parties = idx.map((d, k) => ({ ligne: lignes[d], corps: lignes.slice(d + 1, k + 1 < idx.length ? idx[k + 1] : lignes.length).join("\n").trim() }));
  return { avant: lignes.slice(0, idx[0]).join("\n").trim(), parties };
}

function lireMeta(texte: string): MetaSujet {
  const prendre = (re: RegExp) => texte.match(re)?.[1]?.trim() ?? null;
  return {
    duree: prendre(/Durée indicative\s*:?\**\s*([^·\n|]+)/i),
    note: prendre(/Note maximale\s*:?\**\s*([^·\n|]+)/i),
    niveau: prendre(/Niveau\s*:?\**\s*([^·\n|]+)/i),
  };
}

/** Énoncés : titres « ## Sujet N … ». Renvoie [] si le texte n'a pas cette forme (ancien format à un seul sujet). */
export function extraireSujets(enonce: string): { introduction: string; sujets: SujetEnonce[] } {
  const { avant, parties } = couper(enonce, /^##\s+Sujet\s+\d+/i);
  const sujets = parties.map((p) => {
    const m = p.ligne.match(/^##\s+Sujet\s+(\d+)\s*[—–:-]*\s*(.*)$/i);
    return { numero: Number(m?.[1] ?? 0), titre: (m?.[2] ?? "").trim(), meta: lireMeta(p.corps.slice(0, 800)), contenu: p.corps };
  });
  return { introduction: avant, sujets };
}

/** Corrigés : le serveur a retiré la première ligne « ## Corrigé du sujet 1 » ; les suivantes sont conservées. */
export function extraireCorriges(corrige: string): Record<number, string> {
  const { avant, parties } = couper(corrige, /^##\s*Corrig[ée]s?\s+du\s+sujet\s+\d+/i);
  const r: Record<number, string> = { 1: avant };
  for (const p of parties) {
    const n = Number(p.ligne.match(/sujet\s+(\d+)/i)?.[1] ?? 0);
    if (n) r[n] = p.corps;
  }
  return r;
}

/** Navigation du corrigé : une partie par titre de niveau 4 (« #### Exercice K … », « #### Bilan … »). */
export function decouperCorrige(corrige: string): PartieCorrigee[] {
  const { avant, parties } = couper(corrige, /^####\s+(?!#)/);
  const res: PartieCorrigee[] = parties.map((p) => ({ titre: p.ligne.replace(/^####\s+/, "").trim(), contenu: p.corps }));
  if (avant) res.unshift({ titre: "Présentation", contenu: avant });
  return res;
}

export function libelleCourt(titre: string): string {
  const m = titre.match(/^(Exercice\s+\d+)/i);
  return m ? m[1] : titre.length > 28 ? titre.slice(0, 26) + "…" : titre;
}

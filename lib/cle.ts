/** Parsing et calculs du bloc ```cle (voir docs/syntaxe-cle.md) : clés de contrôle EAN-13, Luhn et exemple pédagogique. Module isomorphe. */
import { SimSyntaxeError, lireCles } from "./simArith";

export type TypeCle = "ean13" | "luhn" | "pedagogique";

export interface CleData {
  type: TypeCle;
  nombre: string;
  verifier?: string;
}

export const CLE_LONGUEUR_MAX = 30;

export const NOMBRE_DEFAUT: Record<TypeCle, string> = {
  ean13: "400638133393",
  luhn: "7992739871",
  pedagogique: "12345678",
};

/** Seuls EAN-13 et Luhn sont des algorithmes normalisés ; la clé pédagogique est un exemple d'enseignement. */
export function estNormalise(type: TypeCle): boolean {
  return type !== "pedagogique";
}

export interface EtapeCle {
  chiffre: number;
  /** Position depuis la gauche (1, 2, …) pour ean13 et pedagogique ; depuis la droite pour luhn. */
  position: number;
  /** Poids (ean13, pedagogique) ; 2 ou 1 (luhn). */
  poids: number;
  /** Produit chiffre × poids ; pour Luhn, le double éventuellement réduit de 9. */
  produit: number;
  /** Luhn seulement : double brut avant retranchement de 9. */
  doubleBrut?: number;
}

export interface CalculCle {
  etapes: EtapeCle[];
  somme: number;
  modulo: 10 | 11;
  reste: number;
  /** Clé sous forme de texte ("X" pour 10 dans l'exemple pédagogique). */
  cle: string;
}

export type ResultatCalcul = { ok: true; calcul: CalculCle } | { ok: false; message: string };

export function calculerCle(type: TypeCle, nombre: string): ResultatCalcul {
  if (!/^\d+$/.test(nombre)) return { ok: false, message: "Le nombre ne doit contenir que des chiffres (0 à 9)." };
  if (nombre.length > CLE_LONGUEUR_MAX) return { ok: false, message: `Au plus ${CLE_LONGUEUR_MAX} chiffres.` };
  const chiffres = [...nombre].map(Number);
  const n = chiffres.length;
  if (type === "ean13") {
    if (n !== 12) return { ok: false, message: `L'EAN-13 se calcule sur 12 chiffres, sans la clé (reçu ${n}).` };
    const etapes = chiffres.map((chiffre, i) => ({ chiffre, position: i + 1, poids: i % 2 === 0 ? 1 : 3, produit: chiffre * (i % 2 === 0 ? 1 : 3) }));
    const somme = etapes.reduce((s, e) => s + e.produit, 0);
    const reste = somme % 10;
    return { ok: true, calcul: { etapes, somme, modulo: 10, reste, cle: String((10 - reste) % 10) } };
  }
  if (type === "luhn") {
    const etapes = chiffres.map((chiffre, i) => {
      const depuisDroite = n - i; // 1 pour le dernier chiffre du nombre sans clé
      const double = depuisDroite % 2 === 1;
      const brut = double ? chiffre * 2 : chiffre;
      return { chiffre, position: depuisDroite, poids: double ? 2 : 1, produit: double && brut > 9 ? brut - 9 : brut, doubleBrut: brut };
    });
    const somme = etapes.reduce((s, e) => s + e.produit, 0);
    const reste = somme % 10;
    return { ok: true, calcul: { etapes, somme, modulo: 10, reste, cle: String((10 - reste) % 10) } };
  }
  const etapes = chiffres.map((chiffre, i) => ({ chiffre, position: i + 1, poids: i + 1, produit: chiffre * (i + 1) }));
  const somme = etapes.reduce((s, e) => s + e.produit, 0);
  const reste = somme % 11;
  return { ok: true, calcul: { etapes, somme, modulo: 11, reste, cle: reste === 10 ? "X" : String(reste) } };
}

export type ResultatVerification =
  | { ok: false; message: string }
  | { ok: true; valide: boolean; corps: string; cleLue: string; calcul: CalculCle };

/** Vérifie un nombre complet : la dernière position est la clé. */
export function verifierNombre(type: TypeCle, complet: string): ResultatVerification {
  const t = complet.trim().toUpperCase();
  if (t.length < 2) return { ok: false, message: "Saisis le nombre complet, clé comprise (au moins 2 caractères)." };
  const corps = t.slice(0, -1);
  const cleLue = t.slice(-1);
  if (type === "ean13" && t.length !== 13) return { ok: false, message: `Un EAN-13 complet compte 13 chiffres (reçu ${t.length}).` };
  if (type === "pedagogique" ? !/^[0-9X]$/.test(cleLue) : !/^\d$/.test(cleLue)) {
    return { ok: false, message: type === "pedagogique" ? "La clé (dernier caractère) est un chiffre ou X." : "La clé (dernier caractère) doit être un chiffre." };
  }
  const r = calculerCle(type, corps);
  if (!r.ok) return r;
  return { ok: true, valide: r.calcul.cle === cleLue, corps, cleLue, calcul: r.calcul };
}

export function parserBlocCle(source: string): CleData {
  const cles = lireCles(source, ["type", "nombre", "verifier"]);
  const type = (cles.type ?? "ean13").toLowerCase();
  if (type !== "ean13" && type !== "luhn" && type !== "pedagogique") {
    throw new SimSyntaxeError(`"type:" doit valoir ean13, luhn ou pedagogique (reçu « ${cles.type} »).`);
  }
  const nombre = (cles.nombre ?? NOMBRE_DEFAUT[type]).replace(/\s/g, "");
  const calcul = calculerCle(type, nombre);
  if (!calcul.ok) throw new SimSyntaxeError(`"nombre:" invalide : ${calcul.message}`);
  let verifier: string | undefined;
  if (cles.verifier !== undefined) {
    verifier = cles.verifier.replace(/\s/g, "");
    const v = verifierNombre(type, verifier);
    if (!v.ok) throw new SimSyntaxeError(`"verifier:" invalide : ${v.message}`);
  }
  return { type, nombre, verifier };
}

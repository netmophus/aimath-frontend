import { NextResponse, type NextRequest } from "next/server";
import { appliquerAccesRecette, appliquerHoteBackend } from "@/lib/accesRecette";
import { requeteAvecHote } from "@/lib/relaisHote";

/**
 * Relais manuel de /api/* vers le backend Django local — TEST NGROK
 * (réversible, voir next.config.ts et .env.local).
 *
 * Choisi à la place d'un `rewrites()` classique : constaté empiriquement que
 * le rewrite-vers-URL-externe de Next 16 retire le slash final AVANT l'appel
 * sortant, y compris avec une destination 100% statique portant le `/` en
 * dur (donc indépendamment de :path* et de skipTrailingSlashRedirect) — or
 * Django l'exige sur chacun de ses endpoints. Ce relais construit lui-même
 * la chaîne cible, sans passer par cette normalisation.
 *
 * Ne fait AUCUNE mise en cache et transmet le corps/les en-têtes tels
 * quels (dont Authorization) — ce n'est qu'un tuyau, pas une logique métier.
 */

/**
 * URL du backend Django, lue côté serveur uniquement (jamais exposée au navigateur).
 * Ordre : BACKEND_API_URL, puis NEXT_PUBLIC_API_URL si elle est absolue. En production il n'existe AUCUN repli
 * local : 127.0.0.1 n'est jamais joignable depuis Heroku. Le repli 127.0.0.1:8001 ne sert qu'au développement.
 */
function urlBackend(): string | null {
  const candidates = [process.env.BACKEND_API_URL, process.env.NEXT_PUBLIC_API_URL];
  for (const c of candidates) {
    const v = (c ?? "").trim().replace(/\/+$/, "");
    if (/^https?:\/\//.test(v)) return v;
  }
  return process.env.NODE_ENV === "production" ? null : "http://127.0.0.1:8001";
}

function erreurPasserelle(status: number, detail: string) {
  return NextResponse.json({ detail }, { status });
}

async function relayer(request: NextRequest, contexte: { params: Promise<{ chemin: string[] }> }) {
  const BACKEND = urlBackend();
  if (!BACKEND) return erreurPasserelle(503, "Service temporairement indisponible.");
  const { chemin } = await contexte.params;
  const url = new URL(request.url);
  const cible = `${BACKEND}/api/${chemin.join("/")}/${url.search}`;

  const entetes = new Headers(request.headers);
  entetes.delete("host");
  entetes.delete("content-length");
  appliquerHoteBackend(entetes, process.env.BACKEND_HOST_HEADER);
  appliquerAccesRecette(entetes, process.env.BACKEND_ACCESS_KEY);

  const aUnCorps = !["GET", "HEAD"].includes(request.method);

  const hoteImpose = (process.env.BACKEND_HOST_HEADER ?? "").trim() !== "" && entetes.has("host");
  const corpsRequete = aUnCorps ? await request.arrayBuffer() : undefined;

  let status: number;
  let typeContenu: string | null;
  let corps: ArrayBuffer;
  try {
    if (hoteImpose) {
      // Réseau interne + Host public : `fetch` ignore Host, on passe par node:http (voir lib/relaisHote.ts).
      ({ status, contentType: typeContenu, corps } = await requeteAvecHote(cible, request.method, entetes, corpsRequete));
    } else {
      const reponse = await fetch(cible, { method: request.method, headers: entetes, body: corpsRequete, redirect: "manual" });
      status = reponse.status;
      typeContenu = reponse.headers.get("content-type");
      corps = await reponse.arrayBuffer();
    }
  } catch {
    // Backend injoignable : réponse propre (plus d'exception non gérée ni de 500 générique).
    return erreurPasserelle(502, "Service temporairement indisponible.");
  }

  // On ne repasse pas tous les en-têtes de la réponse Django tels quels :
  // `fetch` a déjà décompressé un éventuel gzip, donc renvoyer un
  // `content-encoding`/`content-length` d'origine ferait planter le
  // décodage côté client. Content-Type suffit pour que le front interprète
  // correctement le JSON.
  const enTetesReponse = new Headers();
  if (typeContenu) enTetesReponse.set("content-type", typeContenu);

  // Un statut "null body" (204/205/304, cas fréquent d'un DELETE réussi) ne
  // peut PAS porter de corps, même vide : `new NextResponse(corps, ...)`
  // lève sinon une TypeError ("Response with null body status cannot have
  // body"), que Next.js transforme en 500 générique côté navigateur — alors
  // que Django avait bien répondu 204. D'où un DELETE qui semble échouer
  // alors qu'il a réussi côté backend.
  const STATUTS_SANS_CORPS = new Set([101, 103, 204, 205, 304]);
  const corpsReponse = STATUTS_SANS_CORPS.has(status) ? null : corps;

  return new NextResponse(corpsReponse, { status, headers: enTetesReponse });
}

export { relayer as GET, relayer as POST, relayer as PUT, relayer as PATCH, relayer as DELETE };

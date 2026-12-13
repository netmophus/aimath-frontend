import { NextResponse, type NextRequest } from "next/server";
import { CHEMIN_ACCES, NOM_COOKIE, decider } from "@/lib/portailRecette";

/**
 * 1) Portail de recette : si `RECETTE_MOT_DE_PASSE` est défini (runtime), tout le site exige le cookie
 *    d'accès (voir lib/portailRecette.ts). Sans cette variable, aucun effet.
 *
 * 2) Laboratoire GeoGebra (prototype privé, 8B.1) : hors développement local, la route répond par une VRAIE réponse
 *    HTTP 404 avant tout rendu. Le contrôle `notFound()` de la page ne suffit pas : la page est diffusée en streaming
 *    (statut 200 déjà envoyé quand `notFound()` s'exécute, voir la doc Next.js « not-found »). La page garde son
 *    propre contrôle en seconde barrière.
 */
const LABO = "/eleve/labo-geogebra";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const decision = await decider(
    pathname,
    request.method,
    request.cookies.get(NOM_COOKIE)?.value,
    process.env.RECETTE_MOT_DE_PASSE,
  );
  if (decision === "connexion") {
    // Next exige une URL absolue ; derrière Traefik, celle du navigateur vient des en-têtes transmis.
    const hote = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
    const schema = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
    const reponse = NextResponse.redirect(new URL(CHEMIN_ACCES, `${schema}://${hote}`), 307);
    reponse.headers.set("Cache-Control", "no-store");
    return reponse;
  }
  if (decision === "refuser") {
    return NextResponse.json({ detail: "Accès restreint." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  if (pathname === LABO || pathname.startsWith(`${LABO}/`)) {
    if (process.env.NODE_ENV === "development") return NextResponse.next();
    // Réécriture vers une URL qui n'existe pas : le site affiche sa page « introuvable » habituelle, statut 404.
    return NextResponse.rewrite(new URL("/introuvable-labo", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

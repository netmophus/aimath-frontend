import { NextResponse, type NextRequest } from "next/server";
import { LONGUEUR_MINIMALE, NOM_COOKIE, egalConstant, jetonRecette } from "@/lib/portailRecette";

/** Formulaire du portail de recette (voir lib/portailRecette.ts). 404 tant que le portail n'est pas configuré. */
export const dynamic = "force-dynamic";

function page(erreur: boolean, statut: number) {
  const corps = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Accès à la recette</title>
<style>body{font-family:system-ui,sans-serif;background:#f4f6fb;display:grid;place-items:center;min-height:100vh;margin:0}
form{background:#fff;padding:28px;border-radius:14px;box-shadow:0 4px 24px #0002;width:min(360px,90vw)}
h1{font-size:18px;margin:0 0 6px}p{color:#555;font-size:14px;margin:0 0 16px}
input{width:100%;box-sizing:border-box;padding:10px;font-size:16px;border:1px solid #bbb;border-radius:8px}
button{margin-top:12px;width:100%;padding:10px;font-size:16px;border:0;border-radius:8px;background:#1f4fd8;color:#fff;cursor:pointer}
.e{color:#b00020;font-size:14px;margin-top:10px}</style></head><body>
<form method="post" action="/acces-recette"><h1>FAHIMTA — recette</h1><p>Accès réservé à l'équipe de test.</p>
<label for="m" hidden>Mot de passe</label><input id="m" name="mot_de_passe" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Entrer</button>${erreur ? '<div class="e" role="alert">Mot de passe incorrect.</div>' : ""}</form></body></html>`;
  return new NextResponse(corps, {
    status: statut,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

function motDePasseConfigure(): string | null {
  const m = process.env.RECETTE_MOT_DE_PASSE;
  return m && m.length >= LONGUEUR_MINIMALE ? m : null;
}

export async function GET() {
  if (!motDePasseConfigure()) return new NextResponse(null, { status: 404 });
  return page(false, 200);
}

export async function POST(request: NextRequest) {
  const attendu = motDePasseConfigure();
  if (!attendu) return new NextResponse(null, { status: 404 });
  const saisi = String((await request.formData()).get("mot_de_passe") ?? "");
  const [a, b] = await Promise.all([jetonRecette(saisi), jetonRecette(attendu)]);
  if (!egalConstant(a, b)) {
    await new Promise((r) => setTimeout(r, 1000)); // freine les essais en série
    return page(true, 401);
  }
  const reponse = new NextResponse(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
  reponse.cookies.set(NOM_COOKIE, b, {
    httpOnly: true,
    secure: request.headers.get("x-forwarded-proto") === "https",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return reponse;
}

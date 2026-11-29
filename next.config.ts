import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pas de rewrites() ni de proxy ici : le relais /api/* vers Django est le
  // route handler app/api/[...chemin]/route.ts (il reconstruit lui-même l'URL
  // cible avec son slash final, ce qu'un rewrites() vers une URL externe
  // retirait). Cette option évite un aller-retour de redirection inutile
  // (même origine, donc sans casse) entre /api/xxx/ et /api/xxx avant ce relais.
  skipTrailingSlashRedirect: true,

  // sw.js ne doit JAMAIS être servi depuis le cache HTTP du navigateur :
  // sinon celui-ci peut continuer à voir l'ancienne version indéfiniment et
  // la mise à jour (voir components/PwaServiceWorker.tsx) ne se déclenche
  // jamais. Content-Type explicite car public/ le sert normalement en
  // text/javascript, mais mieux vaut ne pas en dépendre.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;

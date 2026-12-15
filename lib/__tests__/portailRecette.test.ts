import { describe, expect, it } from "vitest";
import { cheminExempte, decider, egalConstant, jetonRecette } from "../portailRecette";

const MDP = "mot-de-passe-de-recette-0123456789";

describe("portail de recette", () => {
  it("n'a aucun effet sans mot de passe configuré", async () => {
    expect(await decider("/eleve", "GET", undefined, undefined)).toBe("passer");
    expect(await decider("/api/x", "POST", undefined, "")).toBe("passer");
  });

  it("redirige les pages et refuse l'API sans cookie", async () => {
    expect(await decider("/eleve", "GET", undefined, MDP)).toBe("connexion");
    expect(await decider("/api/comptes/moi/", "GET", undefined, MDP)).toBe("refuser");
    expect(await decider("/api/comptes/connexion/", "POST", undefined, MDP)).toBe("refuser");
    expect(await decider("/eleve", "POST", undefined, MDP)).toBe("refuser");
  });

  it("refuse un cookie incorrect ou le mot de passe lui-même", async () => {
    expect(await decider("/api/x", "GET", "faux", MDP)).toBe("refuser");
    expect(await decider("/api/x", "GET", MDP, MDP)).toBe("refuser");
  });

  it("laisse passer avec le bon cookie", async () => {
    const cookie = await jetonRecette(MDP);
    expect(cookie).toMatch(/^[0-9a-f]{64}$/);
    expect(cookie).not.toContain(MDP);
    expect(await decider("/api/x", "POST", cookie, MDP)).toBe("passer");
  });

  it("exempte seulement formulaire, statiques et repli des images", () => {
    for (const c of ["/acces-recette", "/_next/static/a.js", "/images/svt/a.png", "/favicon.ico", "/fahimta.png", "/eleves/eleve1.jpg", "/eleves-cercles/eleve5.jpg", "/cycles/lycee.jpg", "/connexion/lyceens.jpg", "/icons/icon-192.png", "/apple-touch-icon.png", "/manifest.webmanifest", "/sw.js"]) expect(cheminExempte(c)).toBe(true);
    for (const c of ["/", "/api/x", "/imagesx", "/_next/data/a.json", "/acces-recette/../api", "/elevesx", "/eleve", "/icons", "/fahimta.png.map", "/api/fahimta.png", "/connexion", "/connexion/", "/connexion/page", "/media/x.png", "/manifest.json"]) expect(cheminExempte(c)).toBe(false);
  });

  it("compare en temps constant", () => {
    expect(egalConstant("abc", "abc")).toBe(true);
    expect(egalConstant("abc", "abd")).toBe(false);
    expect(egalConstant("abc", "abcd")).toBe(false);
  });
});

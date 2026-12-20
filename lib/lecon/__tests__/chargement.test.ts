import { beforeEach, describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api";
import { charger, erreurAffichable, estAnnulation, lireCache, viderCache } from "../chargement";

beforeEach(() => viderCache());

describe("charger", () => {
  it("met en cache puis sert sans nouvelle requête", async () => {
    let appels = 0;
    const req = async () => (++appels, "contenu");
    expect(await charger("a", req)).toBe("contenu");
    expect(await charger("a", req)).toBe("contenu");
    expect(appels).toBe(1);
    expect(lireCache("a")).toBe("contenu");
  });

  it("dédoublonne les requêtes concurrentes de la même clé", async () => {
    let appels = 0;
    const req = () => new Promise<string>((r) => setTimeout(() => (++appels, r("x")), 10));
    const [a, b] = await Promise.all([charger("b", req), charger("b", req)]);
    expect([a, b, appels]).toEqual(["x", "x", 1]);
  });

  it("n'abandonne la requête réseau que quand tous les demandeurs ont annulé", async () => {
    let signalReseau: AbortSignal | undefined;
    const req = (s: AbortSignal) => new Promise<string>((_, rej) => {
      signalReseau = s;
      s.addEventListener("abort", () => rej(new DOMException("x", "AbortError")));
    });
    const c1 = new AbortController();
    const c2 = new AbortController();
    const p1 = charger("c", req, c1.signal);
    const p2 = charger("c", req, c2.signal);
    c1.abort();
    await expect(p1).rejects.toSatisfy(estAnnulation);
    expect(signalReseau?.aborted).toBe(false);
    c2.abort();
    await expect(p2).rejects.toSatisfy(estAnnulation);
    expect(signalReseau?.aborted).toBe(true);
  });

  it("ne met jamais une erreur en cache : la relance refait la requête", async () => {
    let appels = 0;
    const req = async () => {
      appels += 1;
      if (appels === 1) throw new ApiError(500, "boum", null);
      return "ok";
    };
    await expect(charger("d", req)).rejects.toBeInstanceOf(ApiError);
    expect(await charger("d", req)).toBe("ok");
    expect(appels).toBe(2);
  });

  it("viderCache(prefixe) ne supprime que les clés concernées", async () => {
    await charger("u1:a", async () => 1);
    await charger("u2:a", async () => 2);
    viderCache("u1:");
    expect(lireCache("u1:a")).toBeUndefined();
    expect(lireCache("u2:a")).toBe(2);
  });
});

describe("erreurAffichable", () => {
  it("distingue délai, réseau, 401, 403, 404 et 500", () => {
    expect(erreurAffichable(new ApiError(0, "", { delai: true }))).toMatchObject({ reessayable: true, statut: 0 });
    expect(erreurAffichable(new ApiError(0, "", { reseau: true })).message).toMatch(/Connexion impossible/);
    expect(erreurAffichable(new ApiError(401, "", null))).toMatchObject({ reessayable: false, statut: 401 });
    expect(erreurAffichable(new ApiError(403, "", null)).message).toMatch(/abonnés/);
    expect(erreurAffichable(new ApiError(404, "", null)).reessayable).toBe(false);
    expect(erreurAffichable(new ApiError(503, "", null)).reessayable).toBe(true);
    expect(erreurAffichable(new Error("?")).reessayable).toBe(true);
  });
});

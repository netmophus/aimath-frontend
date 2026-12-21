import { describe, expect, it } from "vitest";

import {
  EXEMPLES_DIVS,
  analyserCas,
  comparerOrdres,
  diviser,
  essayerDivision,
  etatInitial,
  genererDefiDivs,
  lireDecomposition,
  lireNombreDivs,
  ordrePremiers,
  presetDivs,
  saisieEstDecomposition,
  sequenceDivisions,
  termine,
  texEgalite,
  verifierDefiDivs,
} from "@/lib/laboArith/npdivs";
import { facteursPremiers } from "@/lib/premiers";

describe("npdivs : divisions successives", () => {
  it("360 = 2^3 × 3^2 × 5 par divisions successives", () => {
    const s = sequenceDivisions(360, ordrePremiers(360, "croissant"));
    expect(s.map((x) => x.p)).toEqual([2, 2, 2, 3, 3, 5]);
    expect(s.map((x) => x.quotient)).toEqual([180, 90, 45, 15, 5, 1]);
    expect(texEgalite(360, facteursPremiers(360))).toBe("360=2^{3}\\times 3^{2}\\times 5");
  });
  it("−84 = −1 × 2^2 × 3 × 7 (signe séparé)", () => {
    expect(analyserCas(-84)).toEqual({ type: "ok", signe: -1, abs: 84 });
    expect(texEgalite(-84, facteursPremiers(84))).toBe("-84=-1\\times 2^{2}\\times 3\\times 7");
    expect(saisieEstDecomposition("−1 × 2^2 × 3 × 7", -84).ok).toBe(true);
    expect(saisieEstDecomposition("2^2 × 3 × 7", -84).ok).toBe(false);
  });
  it("2310 = 2·3·5·7·11 ; 97 est premier", () => {
    expect(facteursPremiers(2310).map((f) => f.p)).toEqual([2, 3, 5, 7, 11]);
    expect(sequenceDivisions(97, ordrePremiers(97, "croissant"))).toEqual([{ dividende: 97, p: 97, quotient: 1 }]);
    expect(essayerDivision(97, 7).reste).toBe(6);
  });
  it("cas 0, 1, −1 : pas de décomposition", () => {
    for (const n of [0, 1, -1]) expect(analyserCas(n).type).toBe("special");
    expect(analyserCas(2).type).toBe("ok");
    expect(saisieEstDecomposition("2", 1).ok).toBe(false);
  });
  it("lecture bornée à 1 000 000", () => {
    expect(lireNombreDivs("1000000").ok).toBe(true);
    expect(lireNombreDivs("-1000000").ok).toBe(true);
    expect(lireNombreDivs("1000001").ok).toBe(false);
    expect(lireNombreDivs("3,5").ok).toBe(false);
    expect(lireNombreDivs("").ok).toBe(false);
  });
  it("division qui échoue : reste et quotient entier expliqués", () => {
    const e = essayerDivision(360, 7);
    expect(e).toMatchObject({ genre: "reste", quotient: 51, reste: 3 });
    expect(e.message).toContain("360 = 7 × 51 + 3");
    expect(essayerDivision(360, 4).genre).toBe("nonPremier");
    expect(essayerDivision(360, 1).genre).toBe("invalide");
    expect(essayerDivision(360, 5).genre).toBe("ok");
  });
  it("mode manuel : l'état n'avance que sur une division exacte", () => {
    let e = etatInitial(360);
    const raté = diviser(e, 7);
    expect(raté.etat).toBe(e);
    e = diviser(e, 5).etat;
    expect(e.courant).toBe(72);
    for (const p of [2, 2, 2, 3, 3]) e = diviser(e, p).etat;
    expect(termine(e)).toBe(true);
    expect(e.pas.length).toBe(6);
    expect(diviser(e, 2).essai.genre).toBe("invalide");
  });
  it("comparer deux ordres : même décomposition, quotients différents", () => {
    const c = comparerOrdres(360);
    expect(c.memeFacteurs).toBe(true);
    expect(c.quotientsA).not.toEqual(c.quotientsB);
    expect(c.croissant.length).toBe(c.decroissant.length);
    for (let m = 2; m <= 2000; m++) expect(comparerOrdres(m).memeFacteurs).toBe(true);
  });
  it("lecture d'une décomposition saisie, tolérante", () => {
    expect(lireDecomposition("2^3 x 3² * 5")).toEqual({ ok: true, signe: 1, facteurs: [{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }] });
    expect(lireDecomposition("2*2*2*3*3*5").ok).toBe(true);
    expect(lireDecomposition("-1 × 7 × 2")).toMatchObject({ ok: true, signe: -1 });
    expect(lireDecomposition("1 × 2").ok).toBe(false);
    expect(lireDecomposition("abc").ok).toBe(false);
    expect(lireDecomposition("").ok).toBe(false);
  });
  it("exemples prédéfinis", () => {
    expect(EXEMPLES_DIVS.length).toBeGreaterThanOrEqual(3);
    for (const e of EXEMPLES_DIVS) expect(presetDivs(e.id).n).toBe(e.n);
    expect(presetDivs("zzz")).toBe(EXEMPLES_DIVS[0]);
  });
  it("défis : 5 genres, 40 graines, bonne réponse acceptée, fausse refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiDivs(g);
      genres.add(d.genre);
      expect(genererDefiDivs(g)).toEqual(d);
      expect(d.explication.length).toBeGreaterThan(5);
      expect(verifierDefiDivs(d, d.reponse).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiDivs(d, ` ${Number(d.reponse)} `).ok).toBe(true);
        expect(verifierDefiDivs(d, String(Number(d.reponse) + 1)).ok).toBe(false);
      } else if (d.type === "choix") {
        expect(verifierDefiDivs(d, d.reponse === "Oui" ? "Non" : "Oui").ok).toBe(false);
      } else {
        expect(verifierDefiDivs(d, "2 × 2 × 2 × 2 × 2 × 2 × 2 × 2").ok).toBe(false);
        expect(verifierDefiDivs(d, d.reponse.replace(/-/g, "−").replace(/ × /g, "x")).ok).toBe(true);
      }
    }
    expect(genres.size).toBe(5);
  });
});

"use client";

import { useState, type ReactNode } from "react";

import {
  LIMITE_PB,
  bornesLiaisons,
  compositionFragment,
  formaterNombre,
  lireEntier,
  proportionsDepuisGC,
  resoudreProblemeInverse,
  verifierProposition,
  type CompositionFragment,
  type Lecture,
} from "@/lib/adn/chargaff";
import { COULEURS_BASES } from "@/lib/adn/sequences";
import { QUESTIONS } from "@/lib/adn/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, Sub, type PropsActivite } from "./ui";

type Mode = "proportions" | "fragment" | "inverse" | "coherence";
const MODES: ReadonlyArray<{ id: Mode; nom: string; consigne: string }> = [
  { id: "proportions", nom: "1. Proportions des bases", consigne: "Déplace le curseur pour modifier la teneur en GC et observe les proportions des quatre bases." },
  { id: "fragment", nom: "2. Composition d'un fragment", consigne: "Choisis le nombre de paires de bases et de paires G-C, puis lis les caractéristiques du fragment." },
  { id: "inverse", nom: "3. Problème inverse", consigne: "À partir du nombre de paires et de liaisons hydrogène, propose x et y, puis vérifie." },
  { id: "coherence", nom: "4. Cohérence des données", consigne: "Teste des données volontairement incompatibles et lis la condition de cohérence." },
];

function Champ({ etiquette, valeur, onChange, lecture, description }: { etiquette: string; valeur: string; onChange: (v: string) => void; lecture: Lecture; description?: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
      <span className="font-semibold">{etiquette}</span>
      <input
        inputMode="numeric"
        autoComplete="off"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!lecture.ok}
        className={`min-h-11 w-full min-w-0 rounded-lg border bg-white px-3 text-base ${lecture.ok ? "border-[#c9d8f5]" : "border-red-500"}`}
      />
      {description && <span className="text-xs text-[#102A66]/70">{description}</span>}
      {!lecture.ok && (
        <span role="alert" className="text-xs font-semibold text-red-700">
          {lecture.message}
        </span>
      )}
    </label>
  );
}

function Carte({ base, valeur }: { base: "A" | "T" | "G" | "C"; valeur: string }) {
  const noms = { A: "Adénine", T: "Thymine", G: "Guanine", C: "Cytosine" } as const;
  return (
    <li style={{ listStyle: "none", backgroundColor: COULEURS_BASES[base] }} className="flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-white">
      <span className="text-2xl font-extrabold leading-none">{base}</span>
      <span className="text-xs">{noms[base]}</span>
      <span className="text-base font-bold">{valeur}</span>
    </li>
  );
}

function Barre({ base, pct }: { base: "A" | "T" | "G" | "C"; pct: number }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-[#102A66]">
      <span className="w-4 shrink-0 font-bold">{base}</span>
      <div className="h-5 min-w-0 flex-1 rounded bg-[#E2E8F0]">
        <div className="h-5 rounded" style={{ width: `${pct}%`, backgroundColor: COULEURS_BASES[base] }} />
      </div>
      <span className="w-14 shrink-0 text-right font-semibold">{formaterNombre(pct)} %</span>
    </div>
  );
}

function Resultats({ c }: { c: CompositionFragment }) {
  const lignes: Array<[ReactNode, string]> = [
    [<>Paires A-T (n<Sub>AT</Sub>)</>, formaterNombre(c.pairesAT, 0)],
    [<>Paires G-C (n<Sub>GC</Sub>)</>, formaterNombre(c.pairesGC, 0)],
    [<>Nucléotides (N)</>, formaterNombre(c.nucleotides, 0)],
    [<>Adénines</>, formaterNombre(c.A, 0)],
    [<>Thymines</>, formaterNombre(c.T, 0)],
    [<>Guanines</>, formaterNombre(c.G, 0)],
    [<>Cytosines</>, formaterNombre(c.C, 0)],
    [<>A = T</>, `${formaterNombre(c.pctA)} %`],
    [<>G = C</>, `${formaterNombre(c.pctG)} %`],
    [<>Teneur en GC</>, `${formaterNombre(c.pctGC)} %`],
    [<>Liaisons hydrogène (N<Sub>H</Sub>)</>, formaterNombre(c.liaisonsH, 0)],
    [<>Longueur estimée</>, `${formaterNombre(c.longueurNm)} nm`],
    [<>Nombre approximatif de tours</>, formaterNombre(c.tours)],
  ];
  return (
    <ul style={{ listStyle: "none" }} className="m-0 grid min-w-0 list-none grid-cols-1 gap-1.5 p-0 @md:grid-cols-2">
      {lignes.map(([l, v], i) => (
        <li key={i} style={{ listStyle: "none" }} className="flex min-w-0 items-baseline justify-between gap-2 rounded-lg border border-[#dbe7ff] bg-white px-3 py-1.5 text-sm text-[#102A66]">
          <span className="min-w-0">{l}</span>
          <span className="shrink-0 font-bold">{v}</span>
        </li>
      ))}
    </ul>
  );
}

function Proportions() {
  const [gc, setGc] = useState(40);
  const p = proportionsDepuisGC(gc);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <label className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
        <span className="font-semibold">Teneur en GC : {gc} %</span>
        <input type="range" min={0} max={100} step={1} value={gc} onChange={(e) => setGc(Number(e.target.value))} aria-label="Teneur totale en GC (de 0 à 100 %)" className="h-11 w-full accent-[#2563EB]" />
      </label>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-2 gap-2 p-0 @2xl:grid-cols-4">
        <Carte base="A" valeur={`${formaterNombre(p.A)} %`} />
        <Carte base="T" valeur={`${formaterNombre(p.T)} %`} />
        <Carte base="G" valeur={`${formaterNombre(p.G)} %`} />
        <Carte base="C" valeur={`${formaterNombre(p.C)} %`} />
      </ul>
      <div className="flex min-w-0 flex-col gap-1.5" role="img" aria-label={`Graphique : A ${formaterNombre(p.A)} %, T ${formaterNombre(p.T)} %, G ${formaterNombre(p.G)} %, C ${formaterNombre(p.C)} %`}>
        {(["A", "T", "G", "C"] as const).map((b) => (
          <Barre key={b} base={b} pct={p[b]} />
        ))}
      </div>
      <div className="min-w-0">
        <p className="m-0 mb-1 text-xs font-semibold text-[#102A66]">Répartition totale (100 %)</p>
        <div className="flex h-7 w-full overflow-hidden rounded" role="img" aria-label="Barre de répartition totale à 100 %">
          {(["A", "T", "G", "C"] as const).map((b) => (
            <div key={b} style={{ width: `${p[b]}%`, backgroundColor: COULEURS_BASES[b] }} className="flex items-center justify-center text-xs font-bold text-white">
              {p[b] >= 8 ? b : ""}
            </div>
          ))}
        </div>
      </div>
      <Panneau titre="Égalités de Chargaff" ton="resultat">
        <p className="m-0 text-sm text-[#102A66]">A = T = {formaterNombre(p.A)} % · G = C = {formaterNombre(p.G)} % · A + T + G + C = 100 %</p>
        <p className="m-0 text-sm text-[#102A66]">Purines (A + G) : {formaterNombre(p.purines)} % · Pyrimidines (T + C) : {formaterNombre(p.pyrimidines)} %</p>
        <p className="m-0 text-[0.8rem] text-[#102A66]/80">Ces valeurs sont des proportions théoriques continues : ce ne sont pas des nombres exacts de nucléotides d&apos;un fragment de longueur fixée.</p>
      </Panneau>
    </div>
  );
}

function Fragment() {
  const [npb, setNpb] = useState("800");
  const [ngc, setNgc] = useState("320");
  const ln = lireEntier(npb, 1, LIMITE_PB, "Nombre total de paires");
  const lg = lireEntier(ngc, 0, ln.ok ? ln.valeur : LIMITE_PB, "Nombre de paires G-C");
  const changerNpb = (v: string) => {
    setNpb(v);
    const nouveau = lireEntier(v, 1, LIMITE_PB, "");
    const actuel = lireEntier(ngc, 0, LIMITE_PB, "");
    // le domaine autorisé des paires G-C suit le nombre total de paires : jamais plus de G-C que de paires
    if (nouveau.ok && actuel.ok && actuel.valeur > nouveau.valeur) setNgc(String(nouveau.valeur));
  };
  const c = ln.ok && lg.ok ? compositionFragment(ln.valeur, lg.valeur) : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3 @md:grid-cols-2">
        <Champ etiquette="Nombre total de paires de bases" valeur={npb} onChange={changerNpb} lecture={ln} description={`De 1 à ${LIMITE_PB}.`} />
        <Champ etiquette="Nombre de paires G-C" valeur={ngc} onChange={setNgc} lecture={lg} description={ln.ok ? `De 0 à ${ln.valeur}.` : undefined} />
      </div>
      <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
        <span className="font-semibold">Curseur : paires G-C</span>
        <input
          type="range"
          min={0}
          max={ln.ok ? ln.valeur : 0}
          step={1}
          disabled={!ln.ok}
          value={lg.ok ? lg.valeur : 0}
          onChange={(e) => setNgc(e.target.value)}
          aria-label="Nombre de paires G-C"
          className="h-11 w-full accent-[#2563EB]"
        />
      </label>
      {c ? (
        <Resultats c={c} />
      ) : (
        <p role="status" className="m-0 rounded-lg border border-dashed border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900">Corrige les valeurs signalées : aucun résultat n&apos;est calculé avec des données invalides.</p>
      )}
      <p className="m-0 text-[0.8rem] text-[#102A66]/80">
        n<Sub>AT</Sub> = N<Sub>pb</Sub> − n<Sub>GC</Sub> ; N = 2 × N<Sub>pb</Sub> ; N<Sub>H</Sub> = 2n<Sub>AT</Sub> + 3n<Sub>GC</Sub> ; L ≈ 0,34 × N<Sub>pb</Sub> (nm) ; tours ≈ N<Sub>pb</Sub> / 10. La longueur et le nombre de tours sont des estimations.
      </p>
    </div>
  );
}

function Inverse() {
  const [npb, setNpb] = useState("1000");
  const [nh, setNh] = useState("2450");
  const [x, setX] = useState("");
  const [y, setY] = useState("");
  const [verifie, setVerifie] = useState(false);
  const [methode, setMethode] = useState(false);
  const ln = lireEntier(npb, 1, LIMITE_PB, "Nombre de paires");
  const lh = lireEntier(nh, 0, 3 * LIMITE_PB, "Nombre de liaisons hydrogène");
  const lx = lireEntier(x, 0, LIMITE_PB, "x");
  const ly = lireEntier(y, 0, LIMITE_PB, "y");
  const donnees = ln.ok && lh.ok ? { npb: ln.valeur, nh: lh.valeur } : null;
  const sol = donnees ? resoudreProblemeInverse(donnees.npb, donnees.nh) : null;
  const retour = verifie && donnees && lx.ok && ly.ok ? verifierProposition(donnees.npb, donnees.nh, lx.valeur, ly.valeur) : null;
  const reset = (f: () => void) => {
    f();
    setVerifie(false);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3 @md:grid-cols-2">
        <Champ etiquette="Nombre total de paires de bases" valeur={npb} onChange={(v) => reset(() => setNpb(v))} lecture={ln} />
        <Champ etiquette="Nombre total de liaisons hydrogène" valeur={nh} onChange={(v) => reset(() => setNh(v))} lecture={lh} />
      </div>
      {donnees && (
        <Panneau titre="Le système à résoudre" ton="neutre">
          <p className="m-0 text-sm text-[#102A66]">x : nombre de paires A-T ; y : nombre de paires G-C.</p>
          <div className="min-w-0 rounded-lg bg-white px-3 py-2 text-base font-semibold text-[#102A66]">
            <p className="m-0">x + y = {donnees.npb}</p>
            <p className="m-0">2x + 3y = {donnees.nh}</p>
          </div>
        </Panneau>
      )}
      {sol && !sol.coherent && (
        <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          Ces données sont incompatibles avec un ADN entièrement constitué de paires A-T et G-C : pour {donnees!.npb} paires, le nombre de liaisons hydrogène doit être compris entre {sol.bornes.min} et {sol.bornes.max}.
        </p>
      )}
      {sol?.coherent && (
        <>
          <div className="grid min-w-0 gap-3 @md:grid-cols-2">
            <Champ etiquette="Ta proposition : x (paires A-T)" valeur={x} onChange={(v) => reset(() => setX(v))} lecture={x === "" || verifie ? lx : { ok: true, valeur: 0 }} />
            <Champ etiquette="Ta proposition : y (paires G-C)" valeur={y} onChange={(v) => reset(() => setY(v))} lecture={y === "" || verifie ? ly : { ok: true, valeur: 0 }} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={x.trim() === "" || y.trim() === ""}>Vérifier</Bouton>
            <Bouton onClick={() => setMethode((m) => !m)} pressed={methode}>Voir la méthode</Bouton>
          </div>
          {retour && (
            <div role="status" className={`min-w-0 rounded-lg px-3 py-2 text-sm ${retour.exact ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-950"}`}>
              {retour.exact ? (
                <p className="m-0 font-bold">Bravo : x et y sont corrects.</p>
              ) : (
                <>
                  <p className="m-0 font-bold">Ta proposition n&apos;est pas la bonne.</p>
                  <p className="m-0">{retour.somme ? "x + y donne bien le nombre de paires." : "x + y ne donne pas le nombre de paires."} {retour.liaisons ? "2x + 3y donne bien le nombre de liaisons." : "2x + 3y ne donne pas le nombre de liaisons."}</p>
                </>
              )}
            </div>
          )}
          {methode && (
            <Panneau titre="Méthode détaillée" ton="explication">
              <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-[#102A66]">
                <li>On pose x = n<Sub>AT</Sub> et y = n<Sub>GC</Sub>.</li>
                <li>Les paires sont toutes A-T ou G-C : x + y = {donnees!.npb}.</li>
                <li>Une paire A-T a 2 liaisons hydrogène, une paire G-C en a 3 : 2x + 3y = {donnees!.nh}.</li>
                <li>On multiplie la première équation par 2 : 2x + 2y = {2 * donnees!.npb}.</li>
                <li>On soustrait : y = {donnees!.nh} − {2 * donnees!.npb} = {sol.pairesGC}.</li>
                <li>On en déduit x = {donnees!.npb} − {sol.pairesGC} = {sol.pairesAT}.</li>
                <li>Vérification : {sol.pairesAT} + {sol.pairesGC} = {sol.pairesAT + sol.pairesGC} et 2 × {sol.pairesAT} + 3 × {sol.pairesGC} = {2 * sol.pairesAT + 3 * sol.pairesGC}.</li>
              </ol>
              <p className="m-0 text-xs text-[#102A66]/80">Relations directes : n<Sub>GC</Sub> = N<Sub>H</Sub> − 2N<Sub>pb</Sub> et n<Sub>AT</Sub> = 3N<Sub>pb</Sub> − N<Sub>H</Sub>.</p>
            </Panneau>
          )}
          {(methode || retour?.exact) && <Resultats c={sol.composition} />}
        </>
      )}
    </div>
  );
}

function Coherence() {
  const [npb, setNpb] = useState("1000");
  const [nh, setNh] = useState("3100");
  const ln = lireEntier(npb, 1, LIMITE_PB, "Nombre de paires");
  const lh = lireEntier(nh, 0, 3 * LIMITE_PB, "Nombre de liaisons hydrogène");
  const d = ln.ok && lh.ok ? { npb: ln.valeur, nh: lh.valeur } : null;
  const b = d ? bornesLiaisons(d.npb) : null;
  const sol = d ? resoudreProblemeInverse(d.npb, d.nh) : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3 @md:grid-cols-2">
        <Champ etiquette="Nombre total de paires de bases" valeur={npb} onChange={setNpb} lecture={ln} />
        <Champ etiquette="Nombre total de liaisons hydrogène" valeur={nh} onChange={setNh} lecture={lh} />
      </div>
      <Groupe legende="Exemples à tester">
        <Pastille actif={nh === "3100" && npb === "1000"} onClick={() => { setNpb("1000"); setNh("3100"); }}>3100 liaisons (trop)</Pastille>
        <Pastille actif={nh === "1900" && npb === "1000"} onClick={() => { setNpb("1000"); setNh("1900"); }}>1900 liaisons (pas assez)</Pastille>
        <Pastille actif={nh === "2450" && npb === "1000"} onClick={() => { setNpb("1000"); setNh("2450"); }}>2450 liaisons (compatible)</Pastille>
      </Groupe>
      <Panneau titre="Condition de cohérence" ton="neutre">
        <p className="m-0 text-base font-semibold text-[#102A66]">2N<Sub>pb</Sub> ≤ N<Sub>H</Sub> ≤ 3N<Sub>pb</Sub></p>
        {b && d && (
          <p className="m-0 text-sm text-[#102A66]">Pour {d.npb} paires : minimum {b.min}, maximum {b.max}. Valeur proposée : {d.nh}.</p>
        )}
      </Panneau>
      {sol && (
        <div role="status" className={`min-w-0 rounded-lg px-3 py-2 text-sm ${sol.coherent ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-950"}`}>
          {sol.coherent ? (
            <p className="m-0">Les données sont compatibles : n<Sub>GC</Sub> = {sol.pairesGC} et n<Sub>AT</Sub> = {sol.pairesAT}.</p>
          ) : sol.verdict === "sur-maximum" ? (
            <p className="m-0">{d!.nh} est supérieur à {sol.bornes.max}. Les données sont incompatibles avec un ADN entièrement constitué de paires A-T et G-C : même avec uniquement des paires G-C (3 liaisons chacune), il n&apos;y aurait que {sol.bornes.max} liaisons.</p>
          ) : (
            <p className="m-0">{d!.nh} est inférieur à {sol.bornes.min}. Les données sont incompatibles avec un ADN entièrement constitué de paires A-T et G-C : même avec uniquement des paires A-T (2 liaisons chacune), il y aurait déjà {sol.bornes.min} liaisons.</p>
          )}
          {!sol.coherent && <p className="m-0 mt-1 text-[0.8rem]">Un nombre négatif de paires n&apos;a aucun sens biologique : il signale une incohérence des données.</p>}
        </div>
      )}
    </div>
  );
}

export default function DnaCompositionCalculator({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const [mode, setMode] = useState<Mode>("proportions");
  const info = MODES.find((m) => m.id === mode)!;
  return (
    <CadreActivite
      titre="Calculateur de Chargaff"
      objectif="exploiter les relations de Chargaff et les propriétés structurales de l'ADN pour calculer proportions, nombres de nucléotides, paires de bases, liaisons hydrogène et dimensions approximatives."
      introduction={
        <>
          <p>La complémentarité des bases impose certaines relations entre les quantités d&apos;adénine, de thymine, de guanine et de cytosine dans un ADN à deux brins entièrement appariés.</p>
          <p>Modifie les données proposées et observe les conséquences sur la composition et la structure de l&apos;ADN.</p>
        </>
      }
      consigne={info.consigne}
      selecteur={
        <Groupe legende="Mode de calcul">
          {MODES.map((m) => (
            <Pastille key={m.id} actif={mode === m.id} onClick={() => setMode(m.id)}>{m.nom}</Pastille>
          ))}
        </Groupe>
      }
      corps={
        <div className="@container min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-3">
          {mode === "proportions" && <Proportions />}
          {mode === "fragment" && <Fragment />}
          {mode === "inverse" && <Inverse />}
          {mode === "coherence" && <Coherence />}
        </div>
      }
      questions={QUESTIONS.calcul}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Les relations utilisées supposent un ADN à deux brins entièrement apparié, constitué uniquement de paires A-T et G-C (modèle scolaire de l&apos;ADN de forme B).</p>
          <p>Les longueurs et nombres de tours sont des estimations (0,34 nm par paire de bases ; environ 10 paires par tour). Les nombres de nucléotides et de liaisons hydrogène sont des entiers dans ce modèle.</p>
          <p>Les valeurs sont limitées à {LIMITE_PB} paires de bases pour la simulation.</p>
        </>
      }
    />
  );
}

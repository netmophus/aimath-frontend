"use client";

import { useState } from "react";

import { saisieEstDecomposition } from "@/lib/laboArith/npdivs";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  BORNE_ARBRES,
  EXEMPLES_ARBRES,
  comparerArbres,
  composesRestants,
  construireAuto,
  couplesProposes,
  creerArbre,
  decomposerNoeud,
  etatArbre,
  genererDefiArbres,
  lireFacteurArbre,
  lireNombreArbre,
  placerArbre,
  presetArbres,
  produitFacteurs,
  suggestion,
  texPuissances,
  texteProduitFacteurs,
  verifierDefiArbres,
} from "@/lib/laboArith/nparbres";
import type { Noeud } from "@/lib/premiers";
import type { LectureEntier } from "@/lib/arithmetique";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  type DefiGenere,
  type GuideDef,
} from "./commun";

type Onglet = "A" | "B";

function defiArbres(graine: number): DefiGenere {
  const d = genererDefiArbres(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiArbres(d, rep) };
}

const fr = (n: number) => n.toLocaleString("fr-FR");
const versLecture = (l: ReturnType<typeof lireFacteurArbre>): LectureEntier => (l.ok ? { ok: true, valeur: BigInt(l.valeur) } : { ok: false, erreur: l.erreur });

function ArbreSvg({ arbre, selection, onChoisir, nom }: { arbre: Noeud; selection: string | null; onChoisir: (id: string) => void; nom: string }) {
  const { noeuds, liens, nbFeuilles, profondeur } = placerArbre(arbre);
  const pasX = 68;
  const pasY = 74;
  const W = Math.max(nbFeuilles * pasX, 136);
  const H = (profondeur + 1) * pasY + 20;
  const pos = (n: { x: number; niveau: number }) => ({ cx: (n.x + 0.5) * (W / nbFeuilles), cy: 36 + n.niveau * pasY });
  const parId = new Map(noeuds.map((n) => [n.id, n]));
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Arbre ${nom} : ${noeuds.length} nombres`} className="mx-auto block h-auto w-full max-w-full" style={{ minWidth: Math.min(W, 480) }}>
        {liens.map((l) => {
          const a = pos(parId.get(l.de)!);
          const b = pos(parId.get(l.vers)!);
          return <line key={`${l.de}-${l.vers}`} x1={a.cx} y1={a.cy + 18} x2={b.cx} y2={b.cy - 18} stroke="#94a3b8" strokeWidth={2} />;
        })}
        {noeuds.map((n) => {
          const { cx, cy } = pos(n);
          const composeFeuille = n.feuille && !n.premier;
          const choisi = selection === n.id;
          const txt = fr(n.valeur).replace(/ | /g, " ");
          const etiquette = n.premier ? `${n.valeur}, premier` : n.feuille ? `${n.valeur}, composé à décomposer${choisi ? ", sélectionné" : ""}` : `${n.valeur}, déjà décomposé`;
          return (
            <g
              key={n.id}
              role={composeFeuille ? "button" : "img"}
              aria-label={etiquette}
              tabIndex={composeFeuille ? 0 : undefined}
              onClick={composeFeuille ? () => onChoisir(n.id) : undefined}
              onKeyDown={composeFeuille ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChoisir(n.id); } } : undefined}
              style={composeFeuille ? { cursor: "pointer" } : undefined}
            >
              {n.premier ? (
                <circle cx={cx} cy={cy} r={22} fill="#d1fae5" stroke={Palette.vert} strokeWidth={3} />
              ) : composeFeuille ? (
                <rect x={cx - 27} y={cy - 18} width={54} height={36} rx={8} fill={choisi ? "#ffedd5" : "#fff7ed"} stroke={Palette.orange} strokeWidth={choisi ? 4 : 2.5} />
              ) : (
                <rect x={cx - 27} y={cy - 18} width={54} height={36} rx={8} fill="#f1f5f9" stroke={Palette.gris} strokeWidth={2} strokeDasharray="5 3" />
              )}
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize={txt.length > 5 ? 12 : 15} fontWeight={800} fill={n.premier ? "#065f46" : composeFeuille ? "#9a3412" : "#475569"}>
                {txt}
              </text>
              {n.premier && <text x={cx + 22} y={cy - 14} textAnchor="middle" fontSize={13} fontWeight={800} fill={Palette.vert} aria-hidden="true">✓</text>}
              {choisi && <text x={cx} y={cy + 34} textAnchor="middle" fontSize={11} fontWeight={800} fill={Palette.orange} aria-hidden="true">▲ choisi</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ExpNpArbres({ exemple }: { exemple?: string }) {
  const initial = presetArbres(exemple);
  const [tN, setTN] = useState(String(initial.n));
  const [n, setN] = useState(initial.n);
  const [histo, setHisto] = useState<Record<Onglet, Noeud[]>>({ A: [creerArbre(initial.n)], B: [creerArbre(initial.n)] });
  const [onglet, setOnglet] = useState<Onglet>("A");
  const [sel, setSel] = useState<Record<Onglet, string | null>>({ A: null, B: null });
  const [ta, setTa] = useState("");
  const [tb, setTb] = useState("");
  const [msg, setMsg] = useState<{ type: "info" | "erreur" | "ok"; texte: string } | null>(null);
  const [aide, setAide] = useState(false);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_ARBRES.some((e) => e.id === exemple) ? exemple : null);

  const lecN = lireNombreArbre(tN);
  const arbre = histo[onglet][histo[onglet].length - 1];
  const etat = etatArbre(arbre);
  const restants = composesRestants(arbre);
  const noeudChoisi = restants.find((x) => x.id === sel[onglet]) ?? restants[0] ?? null;
  const proposes = noeudChoisi ? couplesProposes(noeudChoisi.valeur) : [];
  const sug = suggestion(arbre);
  const arbreA = histo.A[histo.A.length - 1];
  const arbreB = histo.B[histo.B.length - 1];
  const cmp = comparerArbres(arbreA, arbreB);
  const lecTa = lireFacteurArbre(ta);
  const lecTb = lireFacteurArbre(tb);

  const charger = (nn: number, a: Noeud | null, b: Noeud | null, o: Onglet, fa = "", fb = "", id: string | null = null) => {
    setTN(String(nn));
    setN(nn);
    setHisto({ A: [a ?? creerArbre(nn)], B: [b ?? creerArbre(nn)] });
    setOnglet(o);
    setSel({ A: null, B: null });
    setTa(fa);
    setTb(fb);
    setMsg(null);
    setAide(false);
    setExempleActif(id);
  };
  const saisirN = (v: string) => {
    setTN(v);
    setExempleActif(null);
    const l = lireNombreArbre(v);
    if (l.ok) charger(l.valeur, null, null, onglet);
    setTN(v);
  };
  const appliquer = (a: number, b: number) => {
    if (!noeudChoisi) {
      setMsg({ type: "info", texte: "Tous les facteurs sont premiers : l'arbre est terminé." });
      return;
    }
    const r = decomposerNoeud(arbre, noeudChoisi.id, a, b);
    if (!r.ok) {
      setMsg({ type: "erreur", texte: r.erreur });
      return;
    }
    setHisto((h) => ({ ...h, [onglet]: [...h[onglet], r.arbre] }));
    setSel((s) => ({ ...s, [onglet]: null }));
    setMsg({ type: "ok", texte: `Coupure acceptée : ${noeudChoisi.valeur} = ${a} × ${b}.` });
    setTa("");
    setTb("");
    setAide(false);
  };
  const coupeSaisie = () => {
    if (!lecTa.ok) return setMsg({ type: "erreur", texte: `Facteur a : ${lecTa.erreur}` });
    if (!lecTb.ok) return setMsg({ type: "erreur", texte: `Facteur b : ${lecTb.erreur}` });
    appliquer(lecTa.valeur, lecTb.valeur);
  };
  const annuler = () => {
    setHisto((h) => (h[onglet].length > 1 ? { ...h, [onglet]: h[onglet].slice(0, -1) } : h));
    setSel((s) => ({ ...s, [onglet]: null }));
    setMsg(null);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetArbres(exempleActif) : initial;
    charger(p.n, null, null, "A", "", "", exempleActif);
  };
  const lireEtat = (o: Onglet) => etatArbre(histo[o][histo[o].length - 1]);

  const verifDecomp = (nn: number, ok: string) => (saisie: string) => {
    const r = saisieEstDecomposition(saisie, nn);
    if (r.erreur) return { ok: false, message: r.erreur, saisieInvalide: true };
    return r.ok ? { ok: true, message: ok } : { ok: false, message: "Ce n'est pas la bonne décomposition : vérifie que le produit vaut bien le nombre de départ." };
  };
  const verifNombre = (attendu: number, ok: string) => (saisie: string) => {
    const l = lireReponseEntier(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: ok } : { ok: false, message: "Ce n'est pas la valeur attendue : relis les feuilles de l'arbre." };
  };
  const nbF = (nn: number, s: "petit" | "grand" | "milieu") => etatArbre(construireAuto(nn, s)).nbFeuilles;

  const guides: GuideDef[] = [
    {
      id: "g360",
      titre: "Premier arbre de 360",
      consigne: <>On construit l&apos;arbre de 360 en coupant toujours par le plus petit premier. Observe les feuilles vertes (rondes) : ce sont des nombres premiers.</>,
      essayer: () => charger(360, construireAuto(360, "petit"), null, "A", "", "", "a360"),
      question: <>Écris la décomposition de 360 en facteurs premiers avec des puissances.</>,
      reponse: <>360 = 2³ × 3² × 5 : les feuilles sont 2, 2, 2, 3, 3, 5 ; on regroupe les feuilles égales en puissances et le produit redonne 360.</>,
      verifier: verifDecomp(360, "Exact : 360 = 2^3 × 3^2 × 5."),
    },
    {
      id: "deux",
      titre: "Deux arbres, une même décomposition",
      consigne: <>L&apos;arbre A coupe 360 par le plus petit premier, l&apos;arbre B par les deux facteurs les plus proches. Compare leurs formes (onglets A et B).</>,
      essayer: () => charger(360, construireAuto(360, "petit"), construireAuto(360, "milieu"), "B", "", "", "a360"),
      question: <>Combien de feuilles premières ont l&apos;arbre A et l&apos;arbre B ? (une seule valeur si elle est la même)</>,
      reponse: <>Les deux arbres ont {nbF(360, "petit")} feuilles (2, 2, 2, 3, 3, 5), alors que leurs formes diffèrent. Les décompositions coïncident : on observe l&apos;unicité sur cet exemple, sans la démontrer.</>,
      verifier: verifNombre(nbF(360, "petit"), "Exact : 6 feuilles dans chaque arbre."),
    },
    {
      id: "g1001",
      titre: "1 001 : trois premiers distincts",
      consigne: <>Construis l&apos;arbre de 1 001 (par exemple 7 × 143 puis 143 = 11 × 13).</>,
      essayer: () => charger(1001, construireAuto(1001, "petit"), null, "A", "", "", "a1001"),
      question: <>Quelle est la décomposition de 1 001 ?</>,
      reponse: <>1 001 = 7 × 11 × 13 : trois premiers distincts, tous d&apos;exposant 1. Aucune puissance n&apos;apparaît.</>,
      verifier: verifDecomp(1001, "Exact : 1001 = 7 × 11 × 13."),
    },
    {
      id: "refus",
      titre: "Une coupure refusée",
      consigne: <>Pour 84, les champs sont remplis avec 6 et 15 : clique sur « Couper ».</>,
      essayer: () => charger(84, null, null, "A", "6", "15", "a84"),
      question: <>Quel est le produit 6 × 15 ? Pourquoi l&apos;arbre refuse-t-il la coupure ?</>,
      reponse: <>6 × 15 = 90, et non 84 : le produit des deux facteurs doit être exactement le nombre coupé. Essaie ensuite 6 × 14 = 84. De même, 1 × 84 est refusé car les facteurs doivent être supérieurs ou égaux à 2.</>,
      verifier: verifNombre(90, "Exact : 6 × 15 = 90 ≠ 84."),
    },
    {
      id: "g420",
      titre: "420 : une puissance",
      consigne: <>Construis l&apos;arbre de 420 avec la stratégie de ton choix.</>,
      essayer: () => charger(420, construireAuto(420, "milieu"), null, "A", "", "", "a420"),
      question: <>Combien de fois le facteur 2 apparaît-il parmi les feuilles ?</>,
      reponse: <>420 = 2² × 3 × 5 × 7 : le facteur 2 apparaît 2 fois, on l&apos;écrit 2².</>,
      verifier: verifNombre(2, "Exact : 420 = 2^2 × 3 × 5 × 7."),
    },
  ];

  const pA = placerArbre(arbreA);
  const pB = placerArbre(arbreB);

  return (
    <PanneauExperience
      titre="Arbres de factorisation interactifs"
      observe={`Tu saisis un entier de 2 à ${fr(BORNE_ARBRES)}, puis tu coupes les nombres composés en deux facteurs (au moins 2, de produit exact) jusqu'à n'avoir que des nombres premiers. Avec deux arbres différents du même entier, tu constates la même décomposition.`}
      exemples={<ExemplesPredefinis exemples={EXEMPLES_ARBRES} actif={exempleActif} onChoisir={(id) => charger(presetArbres(id).n, null, null, "A", "", "", id)} />}
      outils={
        <BarreOutils onReinitialiser={reinitialiser}>
          <Bouton onClick={annuler} disabled={histo[onglet].length <= 1}>Annuler la dernière coupure</Bouton>
          <Bouton onClick={() => setAide((a) => !a)} variante={aide ? "plein" : "contour"}>Aide</Bouton>
        </BarreOutils>
      }
      resultats={
        <Resultats>
          <p className="m-0 leading-relaxed">
            <strong>Arbre {onglet}</strong> de {fr(n)} : {etat.termine ? <strong style={{ color: Palette.vert }}>terminé, toutes les feuilles sont premières.</strong> : <>{etat.composes.length} facteur{etat.composes.length > 1 ? "s" : ""} composé{etat.composes.length > 1 ? "s" : ""} restant{etat.composes.length > 1 ? "s" : ""} : {etat.composes.map(fr).join(", ")}.</>}
          </p>
          <p className="m-0 leading-relaxed">Premiers obtenus : {etat.premiers.length ? etat.premiers.join(", ") : "aucun pour l'instant"}.</p>
          {etat.facteurs.length > 0 && (
            <div className="flex min-w-0 flex-col gap-1">
              <span>Regroupement en puissances{etat.termine ? "" : " (premiers déjà obtenus)"} :</span>
              <Tex expr={texPuissances(etat.facteurs)} bloc />
            </div>
          )}
          <p className="m-0 leading-relaxed">
            Vérification : produit de toutes les feuilles = {etat.produit.toString()} {etat.produit === BigInt(n) ? "= " + n + " ✓" : "≠ " + n + " ✗"}.
            {etat.termine && <> Avec les puissances : {texteProduitFacteurs(etat.facteurs)} = {produitFacteurs(etat.facteurs).toString()} ✓.</>}
          </p>
          <div className={`rounded-lg border px-3 py-2 ${cmp.memes ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
            <p className="m-0 text-sm font-bold">Comparer A et B</p>
            <p className="m-0 text-sm leading-relaxed">
              Arbre A : {lireEtat("A").termine ? texteProduitFacteurs(lireEtat("A").facteurs) : "en cours"} (profondeur {pA.profondeur}) · Arbre B : {lireEtat("B").termine ? texteProduitFacteurs(lireEtat("B").facteurs) : "en cours"} (profondeur {pB.profondeur}).
            </p>
            <p className="m-0 text-sm leading-relaxed" role="status">{cmp.message}</p>
          </div>
          <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
            Ces exemples illustrent l&apos;unicité de la décomposition ; ils ne remplacent pas la démonstration (existence et unicité de la décomposition en facteurs premiers).
          </p>
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiArbres} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[8rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Entier n à décomposer (2 à ${fr(BORNE_ARBRES)})`} valeur={tN} onChange={saisirN} lecture={lecN.ok ? { ok: true, valeur: BigInt(lecN.valeur) } : { ok: false, erreur: lecN.erreur }} />
        </div>
      </div>
      <div role="tablist" aria-label="Arbres A et B" className="flex flex-wrap gap-2">
        {(["A", "B"] as const).map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={onglet === o}
            onClick={() => {
              setOnglet(o);
              setMsg(null);
              setAide(false);
            }}
            className={`min-h-11 min-w-24 rounded-xl border px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${onglet === o ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            Arbre {o}
            {lireEtat(o).termine ? " ✓" : ""}
          </button>
        ))}
      </div>
      <ArbreSvg arbre={arbre} selection={noeudChoisi?.id ?? null} onChoisir={(id) => setSel((s) => ({ ...s, [onglet]: id }))} nom={onglet} />
      <LegendePalette
        items={[
          { couleur: Palette.vert, libelle: "cercle vert ✓ : nombre premier (feuille terminée)", forme: "rond" },
          { couleur: Palette.orange, libelle: "carré orange : composé à décomposer (clique pour le choisir)", forme: "carre" },
          { couleur: Palette.gris, libelle: "carré pointillé gris : déjà décomposé", forme: "carre" },
        ]}
      />
      {noeudChoisi ? (
        <Zone titre={`Couper le nombre ${fr(noeudChoisi.valeur)}`} ton="neutre">
          <p className="m-0 text-sm text-fh-ardoise">
            Choisis deux facteurs a et b, supérieurs ou égaux à 2, tels que a × b = {fr(noeudChoisi.valeur)} (nombre choisi : {fr(noeudChoisi.valeur)}).
          </p>
          <div className="flex flex-wrap items-start gap-3">
            <ChampEntier etiquette="Facteur a" valeur={ta} onChange={setTa} lecture={ta === "" ? { ok: true, valeur: BigInt(0) } : versLecture(lecTa)} />
            <ChampEntier etiquette="Facteur b" valeur={tb} onChange={setTb} lecture={tb === "" ? { ok: true, valeur: BigInt(0) } : versLecture(lecTb)} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Bouton onClick={coupeSaisie} variante="plein" disabled={ta.trim() === "" || tb.trim() === ""}>Couper</Bouton>
            {proposes.slice(0, 12).map(([a, b]) => (
              <Bouton key={`${a}-${b}`} onClick={() => appliquer(a, b)}>
                {a} × {b}
              </Bouton>
            ))}
          </div>
          {proposes.length > 12 && <p className="m-0 text-xs text-fh-ardoise/70">Les 12 premiers couples sont proposés ; tu peux saisir les autres.</p>}
        </Zone>
      ) : (
        <Message type="ok">L&apos;arbre {onglet} est terminé : il ne reste que des nombres premiers. Passe à l&apos;autre arbre et coupe différemment pour comparer.</Message>
      )}
      {aide && (
        <Zone titre="Aide : pas guidé" ton="explication">
          {sug ? (
            <>
              <p className="m-0 text-sm leading-relaxed">
                Un bon réflexe : prends un facteur composé et cherche son plus petit diviseur premier. Ici, {fr(restants.find((x) => x.id === sug.id)?.valeur ?? 0)} = {sug.a} × {fr(sug.b)} ({sug.a} est premier).
              </p>
              <div><Bouton onClick={() => { setSel((s) => ({ ...s, [onglet]: sug.id })); setTa(String(sug.a)); setTb(String(sug.b)); }} variante="plein">Remplir les champs avec ce pas</Bouton></div>
            </>
          ) : (
            <p className="m-0 text-sm">Il n&apos;y a plus rien à couper dans cet arbre.</p>
          )}
        </Zone>
      )}
      {msg && <Message type={msg.type}>{msg.texte}</Message>}
    </PanneauExperience>
  );
}

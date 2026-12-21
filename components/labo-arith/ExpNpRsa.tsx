"use client";

import { useId, useState, type ReactNode } from "react";

import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  EXEMPLES_RSA,
  PREMIERS_RSA,
  ROLES_RSA,
  bilanMessage,
  chiffrer,
  detailBezout,
  dechiffrer,
  etapesRsa,
  exposantParDefaut,
  exposantsValides,
  factoriserParDivisions,
  genererCles,
  genererDefiRsa,
  lireMessage,
  lireNombreRsa,
  motifRefusE,
  presetRsa,
  testerTousLesMessages,
  verifierDefiRsa,
  verifierPremiers,
  type ClesRsa,
} from "@/lib/laboArith/nprsa";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Zone,
  ZoneEtapes,
  useLecture,
  useValeurAnimee,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { traceExponentiation, type TraceExponentiation } from "@/lib/laboArith/npfermat";

function defiRsa(graine: number): DefiGenere {
  const d = genererDefiRsa(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiRsa(d, rep) };
}

const CLES_PAR_DEFAUT = genererCles(5, 11, 3) as ClesRsa;

function TableCarres({ t, titre }: { t: TraceExponentiation; titre: string }) {
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <table className="w-full min-w-[340px] border-collapse text-center text-sm" aria-label={titre}>
        <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">
          {t.e} = ({t.binaire})₂ : carrés successifs de {t.a} modulo {t.n}, on multiplie quand le bit vaut 1.
        </caption>
        <thead>
          <tr>
            <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">i</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">bit</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">{t.a}^(2^i) mod {t.n}</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">partiel</th>
          </tr>
        </thead>
        <tbody>
          {t.lignes.map((l) => (
            <tr key={l.i} className="border-t border-sky-100">
              <td className="px-2 py-1">{l.i}</td>
              <td className="px-2 py-1 font-bold" style={{ color: l.bit ? Palette.vert : Palette.gris }}>{l.bit ? "1 ■" : "0 □"}</td>
              <td className="px-2 py-1">{l.base}</td>
              <td className="px-2 py-1 font-bold">{l.partiel}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="m-0 px-2 py-1 text-left text-sm font-semibold text-fh-bleu">Résultat : {t.resultat}</p>
    </div>
  );
}

/** Animation m → c → m' : un jeton glisse d'une boîte à l'autre selon l'étape. */
function Transformation({ m, c, mp, progres, n, e, d }: { m: number; c: number; mp: number; progres: number; n: number; e: number; d: number }) {
  const x = useValeurAnimee(progres, 700);
  const pos = (i: number) => 20 + i * 150;
  return (
    <svg viewBox="0 0 360 120" role="img" aria-label={`Transformation du message : m = ${m}, puis c = ${progres >= 1 ? c : "?"}, puis m' = ${progres >= 2 ? mp : "?"}`} className="mx-auto block h-auto w-full max-w-[420px]">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={pos(i)} y={34} width={70} height={46} rx={10} fill={i === 0 ? "#eef2ff" : i === 1 ? "#fff7ed" : "#ecfdf5"} stroke={i === 0 ? Palette.bleu : i === 1 ? Palette.orange : Palette.vert} strokeWidth={2} />
          <text x={pos(i) + 35} y={26} textAnchor="middle" fontSize={13} fontWeight={800} fill={i === 0 ? Palette.bleu : i === 1 ? Palette.orange : Palette.vert}>
            {i === 0 ? "m" : i === 1 ? "c" : "m'"}
          </text>
          <text x={pos(i) + 35} y={63} textAnchor="middle" fontSize={18} fontWeight={800} fill="#1e2b6a">
            {i === 0 ? m : i === 1 ? (progres >= 1 ? c : "?") : progres >= 2 ? mp : "?"}
          </text>
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <line x1={pos(i) + 74} y1={57} x2={pos(i + 1) - 4} y2={57} stroke="#64748b" strokeWidth={2} />
          <polygon points={`${pos(i + 1) - 4},57 ${pos(i + 1) - 12},52 ${pos(i + 1) - 12},62`} fill="#64748b" />
          <text x={(pos(i) + 74 + pos(i + 1) - 4) / 2} y={50} textAnchor="middle" fontSize={9} fill="#334155">
            {i === 0 ? `^${e}` : `^${d}`}
          </text>
          <text x={(pos(i) + 74 + pos(i + 1) - 4) / 2} y={76} textAnchor="middle" fontSize={9} fill="#334155">
            mod {n}
          </text>
        </g>
      ))}
      <polygon points={`${pos(0) + 35 + x * 150},96 ${pos(0) + 27 + x * 150},108 ${pos(0) + 43 + x * 150},108`} fill={Palette.orange} />
      <text x={pos(0) + 35 + x * 150} y={119} textAnchor="middle" fontSize={9} fill="#334155">
        étape
      </text>
    </svg>
  );
}

function ListeChoix({ etiquette, valeur, onChange, couleur }: { etiquette: string; valeur: number; onChange: (v: number) => void; couleur: string }) {
  const id = useId();
  return (
    <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: couleur }}>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-fh-ardoise/80">
        {etiquette}
      </label>
      <select id={id} value={valeur} onChange={(e) => onChange(Number(e.target.value))} className="min-h-11 w-full rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu focus-visible:outline-3 focus-visible:outline-fh-bleu-vif">
        {PREMIERS_RSA.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ExpNpRsa({ exemple }: { exemple?: string }) {
  const initial = presetRsa(exemple);
  const [p, setP] = useState(initial.p);
  const [q, setQ] = useState(initial.q);
  const [tE, setTE] = useState(String(initial.e));
  const [tM, setTM] = useState(String(initial.m));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [balayage, setBalayage] = useState(false);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_RSA.some((x) => x.id === exemple) ? exemple : null);

  const vp = verifierPremiers(p, q);
  const phi = (p - 1) * (q - 1);
  const le = lireNombreRsa(tE);
  const motifE = !vp.ok ? null : le.ok ? motifRefusE(le.valeur, phi) : le.erreur;
  const cles = vp.ok && le.ok && motifE === null ? genererCles(p, q, le.valeur) : null;
  const n = p * q;
  const lm = lireMessage(tM, vp.ok ? n : CLES_PAR_DEFAUT.n);
  const complet = cles !== null && lm.ok;
  const C = cles ?? CLES_PAR_DEFAUT;
  const M = complet ? lm.valeur : 0;

  const etapes = etapesRsa(C, M);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);
  const B = bilanMessage(M, C);
  const fz = factoriserParDivisions(C.n);
  const tousM = balayage && complet ? testerTousLesMessages(C) : null;

  const appliquer = (pp: number, qq: number, e: number, m: number, id: string | null) => {
    lecture.arreter();
    setP(pp);
    setQ(qq);
    setTE(String(e));
    setTM(String(m));
    setEtape(null);
    setBalayage(false);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const x = exempleActif ? presetRsa(exempleActif) : initial;
    appliquer(x.p, x.q, x.e, x.m, exempleActif);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const modifier = (f: () => void) => {
    lecture.arreter();
    f();
    setEtape(null);
    setBalayage(false);
    setExempleActif(null);
  };

  const progres = courante >= 6 ? 2 : courante >= 5 ? 1 : 0;
  const rolesActifs = new Set(etapes[courante].roles);
  const valides = vp.ok ? exposantsValides(phi) : [];

  const nb = (attendu: number, ok: ReactNode, ko: ReactNode) => (saisie: string) => {
    const l = lireNombreRsa(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: ok } : { ok: false, message: ko };
  };
  const k55 = genererCles(5, 11, 3) as ClesRsa;
  const c8 = chiffrer(8, 3, 55);
  const c10 = chiffrer(10, 3, 55);
  const f55 = factoriserParDivisions(55);

  const guides: GuideDef[] = [
    {
      id: "phi",
      titre: "Fabriquer n et φ(n)",
      consigne: <>Règle p = 5, q = 11 et lis les étapes 1 et 2.</>,
      essayer: () => appliquer(5, 11, 3, 8, "r5-11"),
      question: <>n = 5×11 = 55. Que vaut φ(n) = (p − 1)(q − 1) ?</>,
      verifier: nb(k55.phi, <>Oui : 4×10 = 40.</>, <>Non. Calcule (5 − 1) × (11 − 1).</>),
      reponse: <>φ(55) = 4×10 = 40. Retiens : pour le calculer il faut connaître p et q ; connaître seulement n = 55 oblige à factoriser.</>,
    },
    {
      id: "d",
      titre: "L'exposant privé par Bézout",
      consigne: <>Garde p = 5, q = 11, e = 3 : regarde le détail d&apos;Euclide étendu pour 3 et 40.</>,
      essayer: () => appliquer(5, 11, 3, 8, "r5-11"),
      question: <>Quel entier d de 1 à 39 vérifie 3d ≡ 1 (mod 40) ?</>,
      verifier: nb(k55.d, <>Oui : 3×27 = 81 = 40×2 + 1.</>, <>Non. Vérifie en calculant 3×d modulo 40 : le reste doit valoir 1.</>),
      reponse: <>Bézout : 3×(−13) + 40×1 = 1, donc d ≡ −13 ≡ 27 (mod 40). Vérification : 3×27 = 81 = 40×2 + 1.</>,
    },
    {
      id: "chiffrer",
      titre: "Chiffrer m = 8",
      consigne: <>Règle p = 5, q = 11, e = 3 et m = 8, puis regarde l&apos;étape 6.</>,
      essayer: () => appliquer(5, 11, 3, 8, "r5-11"),
      question: <>Quel est le reste de 8³ = 512 modulo 55 ?</>,
      verifier: nb(c8, <>Oui : 512 = 55×9 + 17, donc c = 17.</>, <>Non. Divise 512 par 55 et garde le reste.</>),
      reponse: <>512 = 55×9 + 17 : c = 17. Au déchiffrement, 17²⁷ mod 55 redonne 8 (les carrés successifs évitent d&apos;écrire 17²⁷).</>,
    },
    {
      id: "pas-premier",
      titre: "Un message qui n'est pas premier avec n",
      consigne: <>Règle p = 5, q = 11, m = 10 (5 divise 10). Compare m et m&apos; à l&apos;étape 8.</>,
      essayer: () => appliquer(5, 11, 3, 10, "r5-11-m10"),
      question: <>Après chiffrement (c = {c10}) puis déchiffrement, quel message m&apos; retrouve-t-on ?</>,
      verifier: nb(10, <>Oui : on retrouve 10 alors que PGCD(10 ; 55) = 5 ≠ 1.</>, <>Non. Applique m&apos; = c^27 mod 55 avec les carrés successifs.</>),
      reponse: <>On retrouve m&apos; = {dechiffrer(c10, 27, 55)} = 10. Le déchiffrement marche aussi quand p ou q divise m : le bouton « Tester tous les messages » le vérifie pour les 55 valeurs de m. Ici c&apos;est une constatation par le calcul, pas une démonstration.</>,
    },
    {
      id: "fact",
      titre: "Factoriser n : la clé de la sécurité",
      consigne: <>Regarde la zone « Factorisation de n » pour n = 55.</>,
      essayer: () => appliquer(5, 11, 3, 8, "r5-11"),
      question: <>Quel est le plus petit diviseur de 55 supérieur à 1 ? (c&apos;est un des deux nombres secrets)</>,
      verifier: nb(f55.facteur, <>Oui : {f55.tests.length} divisions d&apos;essai suffisent pour n = 55.</>, <>Non. Divise 55 par 2, 3, 4, 5… jusqu&apos;à trouver un reste nul.</>),
      reponse: <>55 = {f55.facteur} × {f55.cofacteur}, trouvé après {f55.tests.length} divisions. Avec n de plusieurs centaines de chiffres, cette recherche est hors de portée : c&apos;est ce qui protège la clé privée dans le vrai RSA.</>,
    },
    {
      id: "refus",
      titre: "Un exposant e refusé",
      consigne: <>Règle p = 5, q = 11 et e = 4 : le laboratoire refuse e et explique pourquoi.</>,
      essayer: () => appliquer(5, 11, 4, 8, null),
      question: <>Que vaut PGCD(4 ; 40) ? Pourquoi e = 4 n&apos;a-t-il pas d&apos;inverse modulo 40 ?</>,
      verifier: nb(4, <>Oui : PGCD(4 ; 40) = 4 ≠ 1, donc 4 n&apos;est pas inversible modulo 40 et il n&apos;existerait aucune clé privée d.</>, <>Non. Calcule le PGCD de 4 et 40 par l&apos;algorithme d&apos;Euclide.</>),
      reponse: <>PGCD(4 ; 40) = 4 : l&apos;équation 4d ≡ 1 (mod 40) n&apos;a pas de solution car 4d − 40y est un multiple de 4. Il faut e premier avec φ(n).</>,
    },
  ];

  return (
    <PanneauExperience
      titre="RSA pédagogique (approfondissement)"
      observe="Tu fabriques une paire de clés RSA avec deux petits premiers, tu chiffres un message numérique puis tu le déchiffres, et tu vois le rôle des nombres premiers, du PGCD, de Bézout, de l'inverse modulaire et des puissances modulaires."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_RSA} actif={exempleActif} onChoisir={(id) => appliquer(presetRsa(id).p, presetRsa(id).q, presetRsa(id).e, presetRsa(id).m, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={complet ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={complet ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        complet ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed" role="status">
                <strong>Clé publique</strong> (n ; e) = ({C.n} ; {C.e}) · <strong>clé privée</strong> (n ; d) = ({C.n} ; {C.d}) · message m = {M} · chiffré c = <strong>{B.c}</strong> · déchiffré m&apos; = <strong style={{ color: B.ok ? Palette.vert : Palette.rose }}>{B.retrouve}</strong>{" "}
                {B.ok ? "= m ✓" : "≠ m ✗"}
              </p>
              {B.pgcdMn !== 1 && (
                <p className="m-0 text-sm leading-relaxed" style={{ color: Palette.ambre }}>
                  m n&apos;est pas premier avec n (PGCD({M} ; {C.n}) = {B.pgcdMn}) : p ou q divise m. Le déchiffrement fonctionne quand même ; la raison n&apos;est pas démontrée ici, mais le test de tous les messages (ci-dessous) le vérifie par le calcul.
                </p>
              )}
              <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-xs leading-relaxed text-fh-ardoise">
                Approfondissement : ces exemples illustrent le principe ; ils ne remplacent pas la démonstration du théorème d&apos;Euler ni celle de la validité de RSA.
              </p>
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: `${x.titre}. ${x.explication}` }))} courante={courante} onChoisir={aller} titre="Les 8 étapes de RSA" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiRsa} />}
    >
      <p role="note" className="m-0 rounded-lg border-2 border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold leading-relaxed text-rose-900">
        ⚠ Avertissement : petites clés et RSA sans mécanismes de protection (aucun remplissage) = usage uniquement pédagogique. N&apos;utilise jamais ces clés ni ce schéma pour protéger de vraies données.
      </p>
      <div className="flex flex-wrap items-start gap-3">
        <ListeChoix etiquette="Premier p (< 100)" valeur={p} onChange={(v) => modifier(() => setP(v))} couleur={Palette.bleu} />
        <ListeChoix etiquette="Premier q (< 100, différent de p)" valeur={q} onChange={(v) => modifier(() => setQ(v))} couleur={Palette.violet} />
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
          <ChampEntier etiquette="Exposant public e" valeur={tE} onChange={(v) => modifier(() => setTE(v))} lecture={versLectureEntier(le)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.vert }}>
          <ChampEntier etiquette={`Message m (0 à ${vp.ok ? n - 1 : "n−1"})`} valeur={tM} onChange={(v) => modifier(() => setTM(v))} lecture={versLectureEntier(lm)} />
        </div>
      </div>
      {!vp.ok && (
        <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {vp.erreur}
        </p>
      )}
      {vp.ok && motifE !== null && (
        <div className="flex min-w-0 flex-col gap-2">
          <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            e = {tE} est refusé : {motifE}
          </p>
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Exposants valides proposés">
            <span className="text-xs font-bold text-fh-ardoise/70">e valides pour φ(n) = {phi} :</span>
            {valides.slice(0, 12).map((e) => (
              <button key={e} type="button" onClick={() => modifier(() => setTE(String(e)))} className="min-h-11 min-w-11 rounded-lg border border-sky-200 bg-sky-50 px-2 text-sm font-bold text-fh-bleu-vif hover:bg-sky-100">
                {e}
              </button>
            ))}
            <span className="text-xs text-fh-ardoise/70">… ({valides.length} au total ; suggestion : {exposantParDefaut(phi)})</span>
          </div>
        </div>
      )}
      {complet && (
        <>
          <Transformation m={M} c={B.c} mp={B.retrouve} progres={progres} n={C.n} e={C.e} d={C.d} />
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-2">
              <p className="m-0 text-xs font-bold uppercase tracking-wide text-emerald-800">Clé publique (à partager) ■</p>
              <p className="m-0 text-base font-extrabold text-fh-ardoise">(n ; e) = ({C.n} ; {C.e})</p>
            </div>
            <div className="min-w-0 rounded-xl border-2 border-rose-300 bg-rose-50 px-3 py-2">
              <p className="m-0 text-xs font-bold uppercase tracking-wide text-rose-800">Clé privée (secrète) ●</p>
              <p className="m-0 text-base font-extrabold text-fh-ardoise">{courante >= 3 ? `(n ; d) = (${C.n} ; ${C.d})` : "(n ; d) : calculée à l'étape 4"}</p>
            </div>
          </div>
          <Zone titre="Exposants publics valides" ton="neutre">
            <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
              1 &lt; e &lt; φ(n) = {C.phi} et PGCD(e ; {C.phi}) = 1 : {exposantsValides(C.phi).length} valeur{exposantsValides(C.phi).length > 1 ? "s" : ""} possible{exposantsValides(C.phi).length > 1 ? "s" : ""}.{" "}
              {exposantsValides(C.phi).slice(0, 30).join(", ")}
              {exposantsValides(C.phi).length > 30 ? ", …" : ""}. Les autres sont refusés avec leur motif (essaie e = 4 avec p = 5 et q = 11).
            </p>
          </Zone>
          {courante >= 3 && <ZoneEtapes etapes={detailBezout(C.e, C.phi).map((x) => ({ tex: x.tex, texte: x.explication }))} courante={detailBezout(C.e, C.phi).length - 1} titre={`Euclide étendu détaillé : ${C.e}u + ${C.phi}v = 1`} />}
          {courante >= 4 && (
            <Zone titre="Factorisation de n par divisions" ton="neutre">
              <div className="flex min-w-0 flex-col gap-2">
                <ul className="m-0 flex list-none flex-wrap gap-1 p-0 text-xs" aria-label="Divisions d'essai de n">
                  {fz.tests.map((t) => (
                    <li key={t.d} className={`rounded border px-1.5 py-0.5 font-semibold ${t.reste === 0 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-600"}`}>
                      {C.n} ÷ {t.d} : reste {t.reste} {t.reste === 0 ? "✓" : "✗"}
                    </li>
                  ))}
                </ul>
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                  {C.n} = {fz.facteur} × {fz.cofacteur} après {fz.tests.length} divisions : avec la factorisation, on calcule φ(n) puis d, donc on casse le code. La sécurité de RSA repose sur la difficulté de factoriser un très grand n (des centaines de chiffres) ; pour n = {C.n}, c&apos;est instantané.
                </p>
              </div>
            </Zone>
          )}
          {courante >= 5 && <TableCarres t={traceExponentiation(M, C.e, C.n)} titre={`Chiffrement ${M}^${C.e} mod ${C.n}`} />}
          {courante >= 6 && <TableCarres t={traceExponentiation(B.c, C.d, C.n)} titre={`Déchiffrement ${B.c}^${C.d} mod ${C.n}`} />}
          <Zone titre="Rôle des notions" ton="neutre">
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-fh-ardoise" aria-label="Rôle des notions du cours dans RSA">
              {ROLES_RSA.map((r) => (
                <li key={r.role} className={`rounded-lg border px-2 py-1 ${rolesActifs.has(r.role) ? "border-orange-400 bg-orange-50 font-semibold" : "border-transparent"}`}>
                  <span aria-hidden="true">{rolesActifs.has(r.role) ? "▶ " : "▷ "}</span>
                  {r.libelle}
                </li>
              ))}
            </ul>
          </Zone>
          <Zone titre="Tous les messages de 0 à n−1" ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <div>
                <Bouton onClick={() => setBalayage((b) => !b)} variante="plein">
                  {balayage ? "Masquer le test" : "Tester tous les messages"}
                </Bouton>
              </div>
              {tousM && (
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise" role="status">
                  Sur les {tousM.total} messages m de 0 à {C.n - 1}, {tousM.reussis} sont retrouvés après chiffrement puis déchiffrement
                  {tousM.echecs.length === 0 ? " : aucun échec." : ` ; échecs : ${tousM.echecs.slice(0, 10).join(", ")}.`} Parmi eux, {tousM.nonPremiersAvecN} messages ne sont pas premiers avec n (multiples de {p} ou de {q}, dont 0) et {tousM.reussisNonPremiers} sont retrouvés. Vérifié par le calcul, non démontré ici.
                </p>
              )}
            </div>
          </Zone>
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "m : message (carré bleu)", forme: "carre" },
              { couleur: Palette.orange, libelle: "c : chiffré (carré orange)", forme: "carre" },
              { couleur: Palette.vert, libelle: "m' : déchiffré, ✓ si m' = m", forme: "carre" },
              { couleur: Palette.rose, libelle: "clé privée (secrète) / ✗ erreur", forme: "rond" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}

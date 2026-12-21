"use client";

import { useMemo, useState } from "react";

import {
  BORNE_MAX,
  BORNE_MIN,
  EXEMPLES_CRIBLE,
  colonnesGrille,
  construireCrible,
  essaiSelection,
  genererDefiCrible,
  indiceEtape,
  pourquoiCarre,
  premierCourant,
  presetCrible,
  verifierDefiCrible,
  verifierNombreCrible,
  type EtatCase,
} from "@/lib/laboArith/npcrible";
import {
  BarreOutils,
  Curseur,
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
  ZoneEtapes,
  useEcranLarge,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiCrible(graine: number): DefiGenere {
  const d = genererDefiCrible(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiCrible(d, rep) };
}

const STYLE: Record<EtatCase, { classe: string; glyphe: string; nom: string; couleur: string }> = {
  non: { classe: "border-slate-300 bg-white text-slate-800", glyphe: "○", nom: "non examiné", couleur: "#94a3b8" },
  exclu: { classe: "border-slate-300 bg-slate-100 text-slate-500", glyphe: "—", nom: "exclu (1 n'est pas premier)", couleur: Palette.gris },
  selection: { classe: "border-orange-600 bg-orange-500 text-white ring-2 ring-orange-300", glyphe: "★", nom: "premier sélectionné", couleur: Palette.orange },
  enCours: { classe: "border-amber-500 bg-amber-200 text-amber-950", glyphe: "÷", nom: "multiple en cours d'élimination", couleur: Palette.ambre },
  compose: { classe: "border-rose-200 bg-rose-50 text-rose-700 line-through", glyphe: "✗", nom: "composé éliminé", couleur: Palette.rose },
  premier: { classe: "border-emerald-600 bg-emerald-600 text-white", glyphe: "✓", nom: "premier confirmé", couleur: Palette.vert },
};

export default function ExpNpCrible({ exemple }: { exemple?: string }) {
  const initial = presetCrible(exemple);
  const [borne, setBorne] = useState(initial.borne);
  const [etape, setEtape] = useState(0);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_CRIBLE.some((e) => e.id === exemple) ? exemple : null);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);
  const large = useEcranLarge();

  const h = useMemo(() => construireCrible(borne), [borne]);
  const nbEt = h.etapes.length;
  const courante = Math.min(Math.max(etape, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (n) => setEtape(n), vitesse);
  const etats = h.etats[courante];
  const info = h.etapes[courante];
  const cols = large ? colonnesGrille(borne) : Math.min(colonnesGrille(borne), 10);
  const pc = premierCourant(h, courante);
  const confirmes: number[] = [];
  for (let k = 2; k <= borne; k++) if (etats[k] === "premier") confirmes.push(k);
  const termine = courante === nbEt - 1;

  const aller = (i: number) => {
    lecture.arreter();
    setRetour(null);
    setEtape(Math.max(0, Math.min(nbEt - 1, i)));
  };
  const appliquer = (N: number, id: string | null, e = 0) => {
    lecture.arreter();
    setBorne(N);
    setEtape(e);
    setExempleActif(id);
    setRetour(null);
  };
  const clic = (k: number) => {
    lecture.arreter();
    const r = essaiSelection(h, courante, k);
    setRetour({ ok: r.accepte, texte: r.message });
    if (r.accepte && r.cible !== undefined) setEtape(r.cible);
  };

  const guides: GuideDef[] = [
    {
      id: "compter",
      titre: "Les premiers sélectionnés pour N = 100",
      consigne: <>Règle N = 100 et va à la dernière étape du crible.</>,
      essayer: () => appliquer(100, "c100", construireCrible(100).etapes.length - 1),
      question: <>Combien de nombres premiers p ont été sélectionnés (puis leurs multiples éliminés) avant l&apos;arrêt ? Et combien de premiers reste-t-il ?</>,
      reponse: <>Les premiers sélectionnés sont {construireCrible(100).crible.etapes.map((e) => e.p).join(", ")} ({construireCrible(100).crible.etapes.length} au total) ; on s&apos;arrête car 11² = 121 &gt; 100. Il reste {construireCrible(100).crible.premiers.length} nombres premiers.</>,
      verifier: (s) => verifierNombreCrible(s, construireCrible(100).crible.etapes.length, "Oui : 2, 3, 5 et 7, car 7² = 49 ⩽ 100 mais 11² = 121 > 100.", "Cherche les premiers p tels que p² ⩽ 100."),
    },
    {
      id: "carre",
      titre: "Pourquoi commencer à p²",
      consigne: <>Règle N = 100 et va à l&apos;étape « Multiples de 7 à partir de 7² ».</>,
      essayer: () => {
        const hh = construireCrible(100);
        appliquer(100, "c100", indiceEtape(hh, "marquer", 7));
      },
      question: <>Quel est le premier multiple de 7 éliminé pour la première fois ? Pourquoi 14, 21, 28, 35, 42 ne sont-ils pas nouveaux ?</>,
      reponse: <>C&apos;est 49 = 7². {pourquoiCarre(7)}</>,
      verifier: (s) => verifierNombreCrible(s, 49, "Oui : 49 = 7², les multiples plus petits ont déjà disparu.", "Regarde les cases orange foncé / ambre : quel est le plus petit nombre en cours d'élimination ?"),
    },
    {
      id: "manuel",
      titre: "Choisir soi-même le prochain premier",
      consigne: <>Règle N = 100 après l&apos;élimination des multiples de 2. Clique sur 4, puis sur 5, puis sur 3 dans la grille et lis chaque message.</>,
      essayer: () => {
        const hh = construireCrible(100);
        appliquer(100, "c100", indiceEtape(hh, "eliminer", 2));
      },
      question: <>Lequel de ces trois nombres (3, 4, 5) la grille accepte-t-elle ?</>,
      reponse: <>3 : c&apos;est le plus petit nombre non éliminé après 2. 4 est déjà éliminé (multiple de 2). 5 est non éliminé mais 3 est plus petit : en sautant 3, les multiples de 3 comme 9 resteraient.</>,
      verifier: (s) => verifierNombreCrible(s, 3, "Oui : 3 est le plus petit non éliminé après 2.", "Essaie en cliquant : un seul des trois est accepté."),
    },
    {
      id: "arret",
      titre: "Quand s'arrêter (N = 50)",
      consigne: <>Règle N = 50 et va à la dernière étape.</>,
      essayer: () => appliquer(50, "c50", construireCrible(50).etapes.length - 1),
      question: <>Quel est le premier suivant qui provoque l&apos;arrêt (son carré dépasse 50) ?</>,
      reponse: <>{construireCrible(50).etapes[construireCrible(50).etapes.length - 1].texte}</>,
      verifier: (s) => {
        const hh = construireCrible(50);
        const dernier = hh.crible.etapes[hh.crible.etapes.length - 1].p;
        return verifierNombreCrible(s, hh.crible.premiers.find((x) => x > dernier) as number, "Oui : 11² = 121 > 50.", "Le dernier p traité est 7 (7² = 49 ⩽ 50). Quel est le premier suivant ?");
      },
    },
  ];

  return (
    <PanneauExperience
      titre="Le crible d'Ératosthène"
      observe="Tu fais disparaître, étape par étape, les multiples des premiers successifs. Les nombres qui ne sont jamais éliminés sont premiers. On arrête quand p² dépasse la borne."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CRIBLE} actif={exempleActif} onChoisir={(id) => appliquer(presetCrible(id).borne, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={() => appliquer(exempleActif ? presetCrible(exempleActif).borne : initial.borne, exempleActif)}
          pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <p className="m-0 font-semibold">
              {info.titre}
              {info.p !== undefined && ` (p = ${info.p})`}
            </p>
            <p className="m-0 leading-relaxed">{info.texte}</p>
            {info.tex && <Tex expr={info.tex} bloc />}
            <p className="m-0 leading-relaxed">
              <strong style={{ color: Palette.vert }}>{termine ? `Nombres premiers obtenus (${confirmes.length}) : ` : `Premiers confirmés pour l'instant (${confirmes.length}) : `}</strong>
              {confirmes.length > 0 ? confirmes.join(", ") : "aucun"}
              {termine ? "." : " ; les autres seront connus à la fin du crible."}
            </p>
            <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
              Ces exemples illustrent le crible et sa justification (premier non éliminé ⇔ aucun diviseur premier ⩽ √N) ; ils ne remplacent pas la démonstration du cours : un composé n a un facteur premier p avec p² ⩽ n.
            </p>
          </Resultats>
          <Zone titre={`Pourquoi l'élimination commence à p²${info.p !== undefined ? ` (p = ${info.p})` : ""}`} ton="explication">
            <p className="m-0 text-sm leading-relaxed text-fh-ardoise">{pourquoiCarre(info.p ?? (pc > 1 ? pc : 7))}</p>
          </Zone>
          <ZoneEtapes etapes={h.etapes.map((e) => ({ tex: e.tex, texte: `${e.titre}. ${e.texte}` }))} courante={courante} onChoisir={aller} titre="Étapes du crible" />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiCrible} />}
    >
      <Curseur etiquette={`Borne N (de ${BORNE_MIN} à ${BORNE_MAX})`} valeur={borne} min={BORNE_MIN} max={BORNE_MAX} pas={1} decimales={0} onChange={(v) => appliquer(Math.round(v), null)} />
      <p className="m-0 text-xs text-fh-ardoise/80">Clique sur un nombre pour choisir toi-même le prochain premier : il n&apos;est accepté que si c&apos;est le plus petit non éliminé après {pc > 1 ? pc : "le départ"}.</p>
      <div
        role="group"
        aria-label={`Grille des entiers de 1 à ${borne}`}
        className="grid w-full min-w-0 gap-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: borne }, (_, i) => i + 1).map((k) => {
          const st = STYLE[etats[k]];
          return (
            <button
              key={k}
              type="button"
              onClick={() => clic(k)}
              aria-label={`${k} : ${st.nom}`}
              title={`${k} : ${st.nom}`}
              className={`flex min-h-11 min-w-0 flex-col items-center justify-center rounded-md border px-0 text-xs font-bold leading-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif sm:min-h-10 sm:text-sm ${st.classe}`}
            >
              <span>{k}</span>
              <span aria-hidden="true" className="text-[10px] font-extrabold">
                {st.glyphe}
              </span>
            </button>
          );
        })}
      </div>
      {retour && <Message type={retour.ok ? "ok" : "erreur"}>{retour.texte}</Message>}
      <LegendePalette
        items={(["non", "selection", "enCours", "compose", "premier", "exclu"] as EtatCase[]).map((e) => ({
          couleur: STYLE[e].couleur,
          libelle: `${STYLE[e].glyphe} ${STYLE[e].nom}`,
          forme: e === "selection" ? "losange" : e === "compose" ? "carre" : "rond",
        }))}
      />
    </PanneauExperience>
  );
}

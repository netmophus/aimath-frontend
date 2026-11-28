"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { EPSILONS, SUITES, SUITES_LIMITE, compterDansBande, dansBande, ecart, fr, premiereEntree, rangAffiche, texNb, type IdSuite } from "@/lib/convergence";
import { lireNombre } from "@/lib/recurrence";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone, type Resultat } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Nuage, type Serie } from "./Nuage";

type Vue = "auto" | "ensemble" | "bande";

const EXEMPLES: Record<string, { id: IdSuite; eps: number }> = {
  "epsilon-0-5": { id: "inverse", eps: 0.5 },
  "epsilon-0-1": { id: "inverse", eps: 0.1 },
  "epsilon-0-01": { id: "inverse", eps: 0.01 },
  "entree-precoce": { id: "entree-precoce", eps: 0.1 },
};

/** Justification démontrée du rang N pour chaque suite (aucune lecture du graphique). */
function justification(id: IdSuite, eps: number, N: number): string {
  const e = texNb(eps);
  if (id === "inverse" || id === "alternee-inverse") {
    return `|u_n-0|=\\dfrac1n<${e}\\iff n>\\dfrac1{${e}}=${texNb(1 / eps)}\\quad\\text{et }\\tfrac1n\\text{ décroît : }N=${N}`;
  }
  if (id === "geometrique") {
    return `|u_n-1|=\\dfrac1{2^n}<${e}\\iff 2^n>${texNb(1 / eps)}\\quad\\text{et }\\tfrac1{2^n}\\text{ décroît : }N=${N}`;
  }
  return `u_n=0\\text{ (n impair)},\\quad u_n=\\dfrac2n<${e}\\iff n>${texNb(2 / eps)}\\text{ (n pair)}\\ :\\ N=${N}`;
}

function verifEntier(attendu: number): (t: string) => Resultat {
  return (t) => {
    const x = lireNombre(t);
    if (x === null || !Number.isInteger(x)) return { ok: false, message: "Réponse illisible : écris un entier (ex. 11)." };
    return x === attendu
      ? { ok: true, message: <>Exact : N = {attendu}.</> }
      : { ok: false, message: x < attendu ? "Trop petit : à ce rang, un terme au moins n'est pas encore dans la bande (inégalité stricte !)." : "Ce rang convient, mais ce n'est pas le plus petit : cherche le premier rang qui marche pour tous les suivants." };
  };
}

const DEFIS: Array<{ id: IdSuite; eps: number }> = [
  { id: "inverse", eps: 0.1 },
  { id: "inverse", eps: 0.01 },
  { id: "geometrique", eps: 0.1 },
];

export default function SimLimite({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? EXEMPLES["epsilon-0-1"];
  const [id, setId] = useState<IdSuite>(depart.id);
  const [eps, setEps] = useState(depart.eps);
  const [vue, setVue] = useState<Vue>("auto");
  const s = SUITES[id];
  const l = s.limite as number;
  const N = s.rang(eps) as number;
  const nmax = rangAffiche(N);

  const pts = Array.from({ length: nmax }, (_, i) => {
    const n = i + 1;
    const dedans = dansBande(s, n, eps);
    return { n, y: s.valeur(n), couleur: dedans ? COUL.dedans : COUL.dehors, forme: dedans ? ("cercle" as const) : ("carre" as const) };
  });
  const dedans = compterDansBande(s, eps, nmax);
  const premiere = premiereEntree(s, eps) as number;

  const ys = pts.map((p) => p.y);
  const ymaxE = Math.max(...ys, l + eps);
  const yminE = Math.min(...ys, l - eps);
  const margeE = 0.08 * (ymaxE - yminE);
  const bandeMince = 2 * eps < 0.08 * (ymaxE - yminE);
  const detail = vue === "bande" || (vue === "auto" && bandeMince);
  const ymin = detail ? l - 3 * eps : yminE - margeE;
  const ymax = detail ? l + 3 * eps : ymaxE + margeE;
  const series: Serie[] = [{ pts, couleur: COUL.suite }];

  const lignes = Array.from({ length: Math.min(8, nmax) }, (_, i) => Math.max(1, N - 3) + i).filter((n) => n <= nmax);

  const etapes = [
    <p key="1">La bande est l&apos;ensemble des réels <Tex expr="x" /> tels que <Tex expr="\ell-\varepsilon<x<\ell+\varepsilon" />, c&apos;est-à-dire <Tex expr="|x-\ell|<\varepsilon" /> (inégalité <strong>stricte</strong>).</p>,
    <p key="2">Dire que <Tex expr="u_n" /> converge vers <Tex expr="\ell" />, c&apos;est : pour <strong>tout</strong> ε &gt; 0, il existe un rang à partir duquel <strong>tous</strong> les termes sont dans la bande.</p>,
    <p key="3"><strong>Entrer une première fois ne suffit pas.</strong> Il faut <em>rester</em> dans la bande à tous les rangs suivants. Avec la suite « entrée précoce », u₁ = 0 est déjà dans la bande, mais la suite en ressort : N est bien plus grand que le premier rang d&apos;entrée.</p>,
    <p key="4"><strong>Comment trouve-t-on N ?</strong> Par un raisonnement, pas en regardant le graphique : on résout l&apos;inéquation <Tex expr="|u_n-\ell|<\varepsilon" /> et on vérifie qu&apos;elle reste vraie pour tous les rangs suivants (ici parce que l&apos;écart décroît, ou par une étude des termes pairs et impairs).</p>,
    <p key="5">Plus ε est petit, plus N est grand : le graphique s&apos;adapte pour voir les rangs élevés et la bande fine (vue détaillée sur la bande).</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-emerald-500 bg-emerald-50">
        Fixe une précision ε et regarde la bande verte autour de la limite ℓ. À partir de quel rang N <strong>tous</strong> les termes y restent-ils ? Entrer dans la bande une fois ne suffit pas.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la suite convergente">
          {SUITES_LIMITE.map((sid) => (
            <Pastille key={sid} actif={id === sid} onClick={() => setId(sid)}>
              <Tex expr={`u_n=${SUITES[sid].tex}`} />
            </Pastille>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Valeurs usuelles de epsilon">
            <span className="text-sm font-semibold text-fh-bleu"><Tex expr="\varepsilon" /> :</span>
            {EPSILONS.map((v) => (
              <Pastille key={v} actif={Math.abs(eps - v) < 1e-9} onClick={() => setEps(v)}>
                {fr(v)}
              </Pastille>
            ))}
          </div>
          <Curseur etiquette={<>Précision ε</>} valeur={eps} min={0.01} max={1} pas={0.01} onChange={(v) => setEps(Math.max(0.01, v))} decimales={2} />
        </div>

        <Nuage
          series={series}
          xmin={0}
          xmax={nmax + 1}
          ymin={ymin}
          ymax={ymax}
          bande={{ lo: l - eps, hi: l + eps, libelle: `bande ${fr(l - eps)} < uₙ < ${fr(l + eps)}` }}
          lignes={[{ y: l, couleur: COUL.limite, libelle: `ℓ = ${fr(l)}` }]}
          verticales={[{ n: N, couleur: "#7c3aed", libelle: `N = ${N}` }]}
          etiquette={`Termes de la suite pour n de 1 à ${nmax}, bande autour de ℓ = ${fr(l)} de demi-largeur ${fr(eps)}, rang N = ${N}`}
          hauteur={340}
        />
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Vue du graphique">
          <span className="text-sm font-semibold text-fh-bleu">Vue :</span>
          <Pastille actif={vue === "auto"} onClick={() => setVue("auto")}>Automatique</Pastille>
          <Pastille actif={vue === "ensemble"} onClick={() => setVue("ensemble")}>Ensemble</Pastille>
          <Pastille actif={vue === "bande"} onClick={() => setVue("bande")}>Zoom sur la bande</Pastille>
          <Bouton onClick={() => { setId(depart.id); setEps(depart.eps); setVue("auto"); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>
        <p className="text-xs text-fh-ardoise">
          <span className="font-bold text-emerald-700">● dans la bande</span> · <span className="font-bold text-rose-700">■ hors de la bande</span> — {dedans} terme{dedans > 1 ? "s" : ""} dans la bande, {nmax - dedans} hors de la bande, sur les {nmax} premiers rangs représentés. {detail ? "Vue détaillée : les termes hors de la fenêtre verticale ne sont pas dessinés." : ""}
        </p>

        <div className="min-w-0 rounded-xl border border-violet-300 bg-violet-50 p-3" aria-live="polite">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-900">Rang N démontré</p>
          <Tex bloc expr={justification(id, eps, N)} />
          <p className="text-sm text-fh-ardoise">
            Pour tout <Tex expr={`n\\geq ${N}`} /> : <Tex expr={`|u_n-\\ell|<${texNb(eps)}`} />. {N > 1 && <>Et au rang {N - 1} : <Tex expr={`|u_{${N - 1}}-\\ell|=${texNb(ecart(s, N - 1))}\\geq ${texNb(eps)}`} />, donc N est le plus petit.</>}
          </p>
          {premiere !== N && (
            <Message type="info">
              La suite entre dans la bande dès le rang {premiere}, mais ce n&apos;est pas N = {N} : elle en ressort ensuite. Il faut y rester pour tous les rangs suivants.
            </Message>
          )}
        </div>

        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
          <table className="w-full min-w-[20rem] border-collapse text-center text-sm">
            <caption className="sr-only">Termes autour du rang N et distance à la limite</caption>
            <thead className="bg-fh-accent text-xs text-fh-bleu">
              <tr>
                <th scope="col" className="px-2 py-2"><Tex expr="n" /></th>
                <th scope="col" className="px-2 py-2"><Tex expr="u_n" /></th>
                <th scope="col" className="px-2 py-2"><Tex expr="|u_n-\ell|" /></th>
                <th scope="col" className="px-2 py-2">dans la bande ?</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((n) => (
                <tr key={n} className={n === N ? "bg-violet-50 font-semibold" : "border-t border-fh-sable/60"}>
                  <th scope="row" className="px-2 py-1">{n}</th>
                  <td className="px-2 py-1">{fr(s.valeur(n))}</td>
                  <td className="px-2 py-1">{fr(ecart(s, n))}</td>
                  <td className={`px-2 py-1 ${dansBande(s, n, eps) ? "text-emerald-700" : "text-rose-700"}`}>{dansBande(s, n, eps) ? "✓ oui" : "✗ non"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-fh-ardoise">Le rang N n&apos;est pas lu sur ces lignes : il vient du raisonnement ci-dessus, qui vaut pour une infinité de rangs.</p>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const d = DEFIS[i];
            const sd = SUITES[d.id];
            const Nd = sd.rang(d.eps) as number;
            return (
              <>
                <Message type="info">
                  Suite <Tex expr={`u_n=${sd.tex}`} />, limite <Tex expr={`\\ell=${texNb(sd.limite as number)}`} />, précision <Tex expr={`\\varepsilon=${texNb(d.eps)}`} />.
                </Message>
                <QuestionTexte
                  numero={1}
                  enonce={<>Quel est le plus petit rang N tel que |uₙ − ℓ| &lt; ε pour tout n ≥ N ?</>}
                  placeholder="ex. 11"
                  verifier={verifEntier(Nd)}
                  indices={[<>Résous <Tex expr={`|u_n-\\ell|<${texNb(d.eps)}`} /> : l&apos;inégalité est stricte.</>, <>Vérifie que l&apos;écart décroît, donc que la propriété reste vraie ensuite.</>]}
                  correction={<Tex bloc expr={justification(d.id, d.eps, Nd)} />}
                />
                <QuestionChoix
                  numero={2}
                  enonce={<>Un terme est dans la bande au rang 3. Cela prouve-t-il que N = 3 ?</>}
                  options={[
                    { id: "non", libelle: "Non" },
                    { id: "oui", libelle: "Oui" },
                  ]}
                  bonne="non"
                  explications={{ non: "Exact : entrer une fois ne suffit pas, il faut y rester pour tous les rangs suivants.", oui: "Non : un seul terme dans la bande ne dit rien des suivants." }}
                  indices={[<>Que se passe-t-il aux rangs suivants ?</>]}
                  correction={<p>La définition de N porte sur tous les rangs n ≥ N, pas sur un seul.</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        <Tex expr="u_n\to\ell" /> signifie : pour tout ε &gt; 0, <strong>il existe un rang N à partir duquel</strong> <Tex expr="\ell-\varepsilon<u_n<\ell+\varepsilon" /> <strong>pour tous les n ≥ N</strong>. Un terme dans la bande ne suffit pas, et N se démontre : il ne se lit pas sur un nombre fini de termes.
      </Conclusion>
    </div>
  );
}

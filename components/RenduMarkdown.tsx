"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import TableauResponsive from "@/components/ui/TableauResponsive";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";

import { remarkGlossaire } from "@/lib/remarkGlossaire";
import { remarkCourbe } from "@/lib/remarkCourbe";
import { remarkVariations } from "@/lib/remarkVariations";
import { remarkHorloge } from "@/lib/remarkHorloge";
import { remarkMultiples } from "@/lib/remarkMultiples";
import { remarkDivision } from "@/lib/remarkDivision";
import { remarkClasses } from "@/lib/remarkClasses";
import { remarkCycles } from "@/lib/remarkCycles";
import { remarkTables } from "@/lib/remarkTables";
import { remarkCesar } from "@/lib/remarkCesar";
import { remarkBases } from "@/lib/remarkBases";
import { remarkCle } from "@/lib/remarkCle";
import { remarkExpmod } from "@/lib/remarkExpmod";
import { remarkCongruence } from "@/lib/remarkCongruence";
import { remarkLaboPgcd } from "@/lib/remarkLaboPgcd";
import { remarkLaboPremiers } from "@/lib/remarkLaboPremiers";
import { remarkLaboComplexes } from "@/lib/remarkLaboComplexes";
import { remarkLaboSimilitudes } from "@/lib/remarkLaboSimilitudes";
import { remarkLaboArith } from "@/lib/remarkLaboArith";
import { remarkSimulerNotion } from "@/lib/remarkSimulerNotion";
import { remarkCorrection } from "@/lib/remarkCorrection";
import CorrectionBloc from "@/components/CorrectionBloc";
import SimulerNotionBouton from "@/components/SimulerNotionBouton";
import { remarkLaboRecurrence } from "@/lib/remarkLaboRecurrence";
import { remarkLaboConvergence } from "@/lib/remarkLaboConvergence";
import { remarkLaboLogarithme } from "@/lib/remarkLaboLogarithme";
import { remarkLaboMoivre } from "@/lib/remarkLaboMoivre";
import { remarkLaboEquations } from "@/lib/remarkLaboEquations";
import { remarkLaboResolution } from "@/lib/remarkLaboResolution";
import { remarkLaboBarycentre } from "@/lib/remarkLaboBarycentre";
import { remarkLaboCinematique } from "@/lib/remarkLaboCinematique";
import { remarkLaboDynamique } from "@/lib/remarkLaboDynamique";
import { remarkLaboPesanteur } from "@/lib/remarkLaboPesanteur";
import { remarkLaboOscillateurs } from "@/lib/remarkLaboOscillateurs";
import { remarkLaboChampElectrique } from "@/lib/remarkLaboChampElectrique";
import { remarkLaboSolutionsChimie } from "@/lib/remarkLaboSolutionsChimie";
import { remarkLaboHclNaoh } from "@/lib/remarkLaboHclNaoh";
import { remarkLaboCouplesAcideBase } from "@/lib/remarkLaboCouplesAcideBase";
import { remarkLaboReactionAcideBase } from "@/lib/remarkLaboReactionAcideBase";
import { remarkLaboGenetique } from "@/lib/remarkLaboGenetique";
import { remarkLaboAdn } from "@/lib/remarkLaboAdn";
import { remarkLaboReproConforme } from "@/lib/remarkLaboReproConforme";
import { remarkLaboSolutionsAqueuses } from "@/lib/remarkLaboSolutionsAqueuses";
import { remarkLaboChimieEau } from "@/lib/remarkLaboChimieEau";
import { remarkBinaire } from "@/lib/remarkBinaire";
import { remarkCercleTrigo } from "@/lib/remarkCercleTrigo";
import { remarkRacines } from "@/lib/remarkRacines";
import { remarkMouvement } from "@/lib/remarkMouvement";
import { remarkCirculaire } from "@/lib/remarkCirculaire";
import { remarkPlanIncline } from "@/lib/remarkPlanIncline";
import { remarkChimie } from "@/lib/remarkChimie";
import CourbeFonctionBloc from "@/components/CourbeFonctionBloc";
import ImageAgrandissable from "@/components/ImageAgrandissable";
import TableauVariationsBloc from "@/components/TableauVariationsBloc";
import HorlogeModulaireBloc from "@/components/HorlogeModulaireBloc";
import MultiplesDroiteBloc from "@/components/MultiplesDroiteBloc";
import DivisionEuclidienneBloc from "@/components/DivisionEuclidienneBloc";
import ClassesCongruenceBloc from "@/components/ClassesCongruenceBloc";
import CyclesPuissancesBloc from "@/components/CyclesPuissancesBloc";
import TablesZnZBloc from "@/components/TablesZnZBloc";
import CesarChiffrementBloc from "@/components/CesarChiffrementBloc";
import ConvertisseurBasesBloc from "@/components/ConvertisseurBasesBloc";
import CleControleBloc from "@/components/CleControleBloc";
import ExpModulaireBloc from "@/components/ExpModulaireBloc";
import CalculateurCongruenceBloc from "@/components/CalculateurCongruenceBloc";
import LaboPgcdBloc from "@/components/labo-pgcd/LaboPgcdBloc";
import LaboPremiersBloc from "@/components/labo-premiers/LaboPremiersBloc";
import LaboComplexesBloc from "@/components/labo-complexes/LaboComplexesBloc";
import LaboSimilitudesBloc from "@/components/labo-similitudes/LaboSimilitudesBloc";
import LaboArithBloc from "@/components/labo-arith/LaboArithBloc";
import LaboRecurrenceBloc from "@/components/labo-recurrence/LaboRecurrenceBloc";
import LaboConvergenceBloc from "@/components/labo-convergence/LaboConvergenceBloc";
import LaboLogarithmeBloc from "@/components/labo-logarithme/LaboLogarithmeBloc";
import LaboMoivreBloc from "@/components/labo-moivre/LaboMoivreBloc";
import LaboEquationsBloc from "@/components/labo-equations/LaboEquationsBloc";
import LaboResolutionBloc from "@/components/labo-resolution/LaboResolutionBloc";
import LaboBarycentreBloc from "@/components/labo-barycentre/LaboBarycentreBloc";
import LaboCinematiqueBloc from "@/components/labo-cinematique/LaboCinematiqueBloc";
import LaboDynamiqueBloc from "@/components/labo-dynamique/LaboDynamiqueBloc";
import LaboPesanteurBloc from "@/components/labo-pesanteur/LaboPesanteurBloc";
import LaboOscillateursBloc from "@/components/labo-oscillateurs/LaboOscillateursBloc";
import LaboChampElectriqueBloc from "@/components/labo-champ-electrique/LaboChampElectriqueBloc";
import LaboSolutionsChimieBloc from "@/components/labo-solutions-chimie/LaboSolutionsChimieBloc";
import LaboHclNaohBloc from "@/components/labo-hcl-naoh/LaboHclNaohBloc";
import LaboCouplesBloc from "@/components/labo-couples-acide-base/LaboCouplesBloc";
import LaboReactionBloc from "@/components/labo-reaction-acide-base/LaboReactionBloc";
import LaboGenetiqueBloc from "@/components/labo-genetique/LaboGenetiqueBloc";
import LaboAdnBloc from "@/components/labo-adn/LaboAdnBloc";
import LaboReproConformeBloc from "@/components/labo-reproduction-conforme/LaboReproConformeBloc";
import LaboChimieEauBloc from "@/components/labo-chimie-eau/LaboChimieEauBloc";
import LaboSolutionsAqueusesBloc from "@/components/labo-solutions-aqueuses/LaboSolutionsAqueusesBloc";
import ConvertisseurBinaireBloc from "@/components/ConvertisseurBinaireBloc";
import CercleTrigonometriqueBloc from "@/components/CercleTrigonometriqueBloc";
import RacinesNiemesBloc from "@/components/RacinesNiemesBloc";
import SimulationMouvementBloc from "@/components/SimulationMouvementBloc";
import SimulationCirculaireBloc from "@/components/SimulationCirculaireBloc";
import SimulationPlanInclineBloc from "@/components/SimulationPlanInclineBloc";
import SimulationChimieBloc from "@/components/SimulationChimieBloc";

interface RenduMarkdownProps {
  contenu: string;
  className?: string;
  /**
   * Si fourni, les marqueurs [[slug]] / [[slug|texte]] du contenu deviennent
   * cliquables (bouton, pas un lien qui navigue) et appellent
   * onTermeClick(slug) au clic — c'est l'appelant (la page de lecture élève)
   * qui décide quoi en faire, typiquement ouvrir une modale de définition.
   *
   * Sans cette prop — cas de l'éditeur admin (ChampMarkdown) — les mêmes
   * marqueurs restent visibles (texte souligné en pointillé) mais INERTES :
   * l'aperçu ne doit ni planter ni suggérer une interactivité qui n'existe
   * pas dans l'éditeur.
   */
  onTermeClick?: (slug: string) => void;
}

interface PropsDfnTerme {
  "data-slug"?: string;
  "data-texte"?: string;
}

interface PropsFigureCourbe {
  "data-labosolutionsaqueuses-source"?: string;
  "data-labosolutionschimie-source"?: string;
  "data-labohclnaoh-source"?: string;
  "data-labocouples-source"?: string;
  "data-laboreaction-source"?: string;
  "data-labogenetique-source"?: string;
  "data-laboadn-source"?: string;
  "data-laboreproconforme-source"?: string;
  "data-courbe-source"?: string;
  "data-horloge-source"?: string;
  "data-multiples-source"?: string;
  "data-division-source"?: string;
  "data-classes-source"?: string;
  "data-cycles-source"?: string;
  "data-tables-source"?: string;
  "data-cesar-source"?: string;
  "data-bases-source"?: string;
  "data-cle-source"?: string;
  "data-expmod-source"?: string;
  "data-congruence-source"?: string;
  "data-pgcd-source"?: string;
  "data-premiers-source"?: string;
  "data-complexes-source"?: string;
  "data-similitudes-source"?: string;
  "data-laboarith-source"?: string;
  "data-simulernotion-source"?: string;
  "data-correction-source"?: string;
  "data-correction-genre"?: string;
  "data-recurrence-source"?: string;
  "data-convergence-source"?: string;
  "data-logarithme-source"?: string;
  "data-labomoivre-source"?: string;
  "data-laboequations-source"?: string;
  "data-laboresolution-source"?: string;
  "data-labobarycentre-source"?: string;
  "data-labocinematique-source"?: string;
  "data-labopesanteur-source"?: string;
  "data-laboosc-source"?: string;
  "data-labochampelectrique-source"?: string;
  "data-labodynamique-lang"?: string;
  "data-labodynamique-source"?: string;
  "data-labochimieeau-source"?: string;
  "data-binaire-source"?: string;
  "data-cercletrigo-source"?: string;
  "data-racines-source"?: string;
  "data-mouvement-source"?: string;
  "data-circulaire-source"?: string;
  "data-plan-incline-source"?: string;
  "data-chimie-type"?: string;
}

interface PropsTableVariations {
  "data-variations-source"?: string;
}

/**
 * Rendu Markdown + LaTeX autonome et réutilisable : sert d'aperçu en direct
 * dans l'éditeur admin (ChampMarkdown) et à la lecture côté élève.
 * Formules : `$...$` en ligne, `$$...$$` centrée (convention remark-math).
 * Termes de glossaire : `[[slug]]` / `[[slug|texte]]` (voir remarkGlossaire).
 * Le CSS de KaTeX est importé une seule fois, globalement (app/layout.tsx).
 */
function RenduMarkdownBrut({ contenu, className = "", onTermeClick }: RenduMarkdownProps) {
  if (!contenu.trim()) {
    return <p className={`text-sm italic text-fh-ardoise/50 ${className}`}>Aperçu…</p>;
  }

  return (
    <div lang="fr" className={`rendu-markdown text-sm text-fh-ardoise ${className}`}>
      <ReactMarkdown
        // remarkGfm (tableaux) ajoute seulement des extensions de syntaxe au parseur : il ne touche pas aux nœuds
        // `code` que remarkCourbe…remarkChimie transforment ensuite. `~texte~` simple n'est pas du barré (≈, ~).
        remarkPlugins={[remarkMath, [remarkGfm, { singleTilde: false }], remarkGlossaire, remarkCourbe, remarkVariations, remarkHorloge, remarkCongruence, remarkMultiples, remarkDivision, remarkClasses, remarkCycles, remarkTables, remarkCesar, remarkBases, remarkCle, remarkExpmod, remarkLaboPgcd, remarkLaboPremiers, remarkLaboComplexes, remarkLaboSimilitudes, remarkLaboArith, remarkSimulerNotion, remarkCorrection, remarkLaboRecurrence, remarkLaboConvergence, remarkLaboLogarithme, remarkLaboMoivre, remarkLaboEquations, remarkLaboResolution, remarkLaboBarycentre, remarkLaboCinematique, remarkLaboDynamique, remarkLaboPesanteur, remarkLaboOscillateurs, remarkLaboChampElectrique, remarkLaboSolutionsChimie, remarkLaboHclNaoh, remarkLaboCouplesAcideBase, remarkLaboReactionAcideBase, remarkLaboChimieEau, remarkLaboGenetique, remarkLaboAdn, remarkLaboReproConforme, remarkLaboSolutionsAqueuses, remarkBinaire, remarkCercleTrigo, remarkRacines, remarkMouvement, remarkCirculaire, remarkPlanIncline, remarkChimie]}
        rehypePlugins={[rehypeKatex]}
        components={{
          figure: (props) => {
            const {
              "data-courbe-source": sourceCourbe,
              "data-horloge-source": sourceHorloge,
              "data-multiples-source": sourceMultiples,
              "data-division-source": sourceDivision,
              "data-classes-source": sourceClasses,
              "data-cycles-source": sourceCycles,
              "data-tables-source": sourceTables,
              "data-cesar-source": sourceCesar,
              "data-bases-source": sourceBases,
              "data-cle-source": sourceCle,
              "data-expmod-source": sourceExpmod,
              "data-congruence-source": sourceCongruence,
              "data-pgcd-source": sourcePgcd,
              "data-premiers-source": sourcePremiers,
              "data-complexes-source": sourceComplexes,
              "data-similitudes-source": sourceSimilitudes,
              "data-laboarith-source": sourceLaboArith,
              "data-simulernotion-source": sourceSimulerNotion,
              "data-correction-source": sourceCorrection,
              "data-correction-genre": genreCorrection,
              "data-recurrence-source": sourceRecurrence,
              "data-convergence-source": sourceConvergence,
              "data-logarithme-source": sourceLogarithme,
              "data-labomoivre-source": sourceLaboMoivre,
              "data-laboequations-source": sourceLaboEquations,
              "data-laboresolution-source": sourceLaboResolution,
              "data-labobarycentre-source": sourceLaboBarycentre,
              "data-labocinematique-source": sourceLaboCinematique,
              "data-labopesanteur-source": sourceLaboPesanteur,
              "data-laboosc-source": sourceLaboOsc,
              "data-labochampelectrique-source": sourceLaboChampElectrique,
              "data-labosolutionschimie-source": sourceLaboSolutionsChimie,
              "data-labohclnaoh-source": sourceLaboHclNaoh,
              "data-labocouples-source": sourceLaboCouples,
              "data-laboreaction-source": sourceLaboReaction,
              "data-labodynamique-lang": langLaboDynamique,
              "data-labodynamique-source": sourceLaboDynamique,
              "data-labochimieeau-source": sourceLaboChimieEau,
              "data-labosolutionsaqueuses-source": sourceLaboSolutionsAqueuses,
              "data-labogenetique-source": sourceLaboGenetique,
              "data-laboadn-source": sourceLaboAdn,
              "data-laboreproconforme-source": sourceLaboReproConforme,
              "data-binaire-source": sourceBinaire,
              "data-cercletrigo-source": sourceCercleTrigo,
              "data-racines-source": sourceRacines,
              "data-mouvement-source": sourceMouvement,
              "data-circulaire-source": sourceCirculaire,
              "data-plan-incline-source": sourcePlanIncline,
              "data-chimie-type": typeChimie,
            } = props as PropsFigureCourbe;
            // Huit plugins remark (courbe, horloge, binaire, cercletrigo,
            // racines, mouvement, circulaire, plan-incline) réutilisent le
            // même hName `figure` (voir lib/remarkHorloge.ts pour le detail
            // de ce choix) — on distingue via l'attribut data-* présent,
            // toujours un seul à la fois (node.lang mutuellement exclusifs
            // côté plugins).
            if (sourceCourbe !== undefined) return <CourbeFonctionBloc source={sourceCourbe} />;
            if (sourceHorloge !== undefined) return <HorlogeModulaireBloc source={sourceHorloge} />;
            if (sourceMultiples !== undefined) return <MultiplesDroiteBloc source={sourceMultiples} />;
            if (sourceDivision !== undefined) return <DivisionEuclidienneBloc source={sourceDivision} />;
            if (sourceClasses !== undefined) return <ClassesCongruenceBloc source={sourceClasses} />;
            if (sourceCycles !== undefined) return <CyclesPuissancesBloc source={sourceCycles} />;
            if (sourceTables !== undefined) return <TablesZnZBloc source={sourceTables} />;
            if (sourceCesar !== undefined) return <CesarChiffrementBloc source={sourceCesar} />;
            if (sourceBases !== undefined) return <ConvertisseurBasesBloc source={sourceBases} />;
            if (sourceCle !== undefined) return <CleControleBloc source={sourceCle} />;
            if (sourceExpmod !== undefined) return <ExpModulaireBloc source={sourceExpmod} />;
            if (sourceCongruence !== undefined) return <CalculateurCongruenceBloc source={sourceCongruence} />;
            if (sourcePgcd !== undefined) return <LaboPgcdBloc source={sourcePgcd} />;
            if (sourcePremiers !== undefined) return <LaboPremiersBloc source={sourcePremiers} />;
            if (sourceComplexes !== undefined) return <LaboComplexesBloc source={sourceComplexes} />;
            if (sourceSimilitudes !== undefined) return <LaboSimilitudesBloc source={sourceSimilitudes} />;
            if (sourceLaboArith !== undefined) return <LaboArithBloc source={sourceLaboArith} />;
            if (sourceSimulerNotion !== undefined) return <SimulerNotionBouton source={sourceSimulerNotion} />;
            if (sourceCorrection !== undefined) return <CorrectionBloc source={sourceCorrection} genre={genreCorrection} rendu={(m) => <RenduMarkdown contenu={m} onTermeClick={onTermeClick} />} />;
            if (sourceRecurrence !== undefined) return <LaboRecurrenceBloc source={sourceRecurrence} />;
            if (sourceConvergence !== undefined) return <LaboConvergenceBloc source={sourceConvergence} />;
            if (sourceLogarithme !== undefined) return <LaboLogarithmeBloc source={sourceLogarithme} />;
            if (sourceLaboMoivre !== undefined) return <LaboMoivreBloc source={sourceLaboMoivre} />;
            if (sourceLaboEquations !== undefined) return <LaboEquationsBloc source={sourceLaboEquations} />;
            if (sourceLaboResolution !== undefined) return <LaboResolutionBloc source={sourceLaboResolution} />;
            if (sourceLaboBarycentre !== undefined) return <LaboBarycentreBloc source={sourceLaboBarycentre} />;
            if (sourceLaboCinematique !== undefined) return <LaboCinematiqueBloc source={sourceLaboCinematique} />;
            if (sourceLaboDynamique !== undefined) return <LaboDynamiqueBloc langage={langLaboDynamique ?? ""} source={sourceLaboDynamique} />;
            if (sourceLaboPesanteur !== undefined) return <LaboPesanteurBloc source={sourceLaboPesanteur} />;
            if (sourceLaboOsc !== undefined) return <LaboOscillateursBloc source={sourceLaboOsc} />;
            if (sourceLaboChampElectrique !== undefined) return <LaboChampElectriqueBloc source={sourceLaboChampElectrique} />;
            if (sourceLaboSolutionsChimie !== undefined) return <LaboSolutionsChimieBloc source={sourceLaboSolutionsChimie} />;
            if (sourceLaboHclNaoh !== undefined) return <LaboHclNaohBloc source={sourceLaboHclNaoh} />;
            if (sourceLaboCouples !== undefined) return <LaboCouplesBloc source={sourceLaboCouples} />;
            if (sourceLaboReaction !== undefined) return <LaboReactionBloc source={sourceLaboReaction} />;
            if (sourceLaboChimieEau !== undefined) return <LaboChimieEauBloc source={sourceLaboChimieEau} />;
            if (sourceLaboGenetique !== undefined) return <LaboGenetiqueBloc source={sourceLaboGenetique} />;
            if (sourceLaboAdn !== undefined) return <LaboAdnBloc source={sourceLaboAdn} />;
            if (sourceLaboReproConforme !== undefined) return <LaboReproConformeBloc source={sourceLaboReproConforme} />;
            if (sourceLaboSolutionsAqueuses !== undefined) return <LaboSolutionsAqueusesBloc source={sourceLaboSolutionsAqueuses} />;
            if (sourceBinaire !== undefined) return <ConvertisseurBinaireBloc source={sourceBinaire} />;
            if (sourceCercleTrigo !== undefined) return <CercleTrigonometriqueBloc source={sourceCercleTrigo} />;
            if (sourceRacines !== undefined) return <RacinesNiemesBloc source={sourceRacines} />;
            if (sourceMouvement !== undefined) return <SimulationMouvementBloc source={sourceMouvement} />;
            if (sourceCirculaire !== undefined) return <SimulationCirculaireBloc source={sourceCirculaire} />;
            if (sourcePlanIncline !== undefined) return <SimulationPlanInclineBloc source={sourcePlanIncline} />;
            if (typeChimie !== undefined) return <SimulationChimieBloc type={typeChimie} />;
            // Aucun des neuf : un <figure> qui ne vient d'aucun de ces
            // plugins (aucun cas actuel dans ce Markdown, mais on ne plante
            // jamais pour autant) — on rend ses enfants tels quels.
            return <figure>{props.children}</figure>;
          },
          // Image Markdown ![texte alternatif](url "légende") : adaptée à la lecture (responsive, proportions
          // conservées, légende visible sous l'image) et agrandissable en plein écran au clic
          // (voir ImageAgrandissable). Rendue en <span> pour rester valide dans le <p> que react-markdown
          // ouvre autour d'une image.
          img: ({ src, alt, title }) => {
            if (typeof src !== "string" || !src) return null;
            return <ImageAgrandissable src={src} alt={alt ?? ""} legende={title ?? undefined} />;
          },
          table: (props) => {
            const { "data-variations-source": source } = props as PropsTableVariations;
            // `source` absent : un vrai tableau Markdown (syntaxe GFM | a | b |, remarkGfm) : <table> HTML,
            // dans un conteneur qui défile horizontalement sur petit écran (styles : .rendu-markdown table).
            if (source === undefined) {
              return (
                <div className="my-3 max-w-full overflow-x-auto [contain:inline-size]">
                  <TableauResponsive>{props.children}</TableauResponsive>
                </div>
              );
            }
            return <TableauVariationsBloc source={source} />;
          },
          dfn: (props) => {
            const { "data-slug": slug, "data-texte": texte } = props as PropsDfnTerme;
            const libelle = texte ?? slug ?? "";

            if (!onTermeClick || !slug) {
              // Admin (aperçu, inerte) : même couleur que côté élève pour
              // repérer ses marqueurs, mais aucun signal d'interactivité
              // (pas de curseur pointer, pas de survol "bouton").
              return (
                <span className="font-medium text-fh-orange underline decoration-fh-orange decoration-dotted underline-offset-2">
                  {libelle}
                </span>
              );
            }

            return (
              <button
                type="button"
                onClick={() => onTermeClick(slug)}
                aria-label={`Définition de ${libelle}`}
                className="-mx-0.5 cursor-pointer rounded px-0.5 py-0.5 font-medium text-fh-orange underline decoration-fh-orange decoration-dotted underline-offset-2 transition-colors hover:bg-fh-accent hover:text-fh-orange-fonce hover:decoration-fh-orange-fonce focus-visible:bg-fh-accent focus-visible:text-fh-orange-fonce focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-orange"
              >
                {libelle}
              </button>
            );
          },
        }}
      >
        {contenu}
      </ReactMarkdown>
    </div>
  );
}

/**
 * Mémorisé : la page de lecture se rend de nouveau à chaque ouverture d'une définition ou changement de filtre ; sans
 * cela, tout le Markdown déjà affiché (formules KaTeX comprises) serait ré-analysé et re-rendu à chaque fois.
 */
const RenduMarkdown = memo(RenduMarkdownBrut);
export default RenduMarkdown;

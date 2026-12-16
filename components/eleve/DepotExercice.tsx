"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { IconCircleCheck } from "@tabler/icons-react";
import {
  Camera,
  Check,
  ClipboardList,
  FileCheck,
  FileText,
  GraduationCap,
  ImagePlus,
  Loader2,
  RefreshCw,
  Send,
  UploadCloud,
  X,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/lib/auth";
import { BoutonAbonnement } from "@/components/eleve/BoutonAbonnement";
import AnalyseEnonce from "@/components/eleve/AnalyseEnonce";
import { IDENTITES_MODES } from "@/components/eleve/teintesResoudre";
import ProfesseurParticulier from "@/components/eleve/ProfesseurParticulier";
import {
  deposerExercice,
  getReprise,
  type AnalyseEnonce as Analyse,
  type DepotExerciceReponse,
  type SeanceProfesseur,
} from "@/lib/eleveApi";
import { MESSAGE_RESULTAT_EXPIRE, attendreTache, marquerTacheVue, planifierVue, tacheVue } from "@/lib/taches";
import { preparerImage } from "@/lib/reduireImage";
import {
  ACCEPT_IMPORT,
  LONGUEUR_MAX_ENONCE,
  MESSAGE_DEPOT_VALIDE,
  MODES_RESOLUTION,
  NB_MAX_IMAGES,
  TAILLE_MAX_FICHIER_OCTETS,
  TAILLE_MAX_TOTAL_OCTETS,
  TYPE_PDF,
  decrireErreurDepot,
  erreurFichier,
  formaterTaille,
  type ErreurDepot,
  type ModeResolution,
} from "@/lib/resoudre";

interface ImageDepot {
  id: number;
  fichier: File;
  /** URL d'objet créée à la sélection : TOUJOURS révoquée à la suppression, au
   * « recommencer » et au démontage (sinon le navigateur garde l'image en mémoire). */
  apercuUrl: string;
}

interface DepotExerciceProps {
  /** Identifiant RÉEL du programme (voir GET /api/eleve/mon-programme/), envoyé tel quel à l'API. */
  programmeId: number;
  /** Libellé court de la matière (« Maths »…), pour les textes d'aide des vues d'analyse. */
  matiere: string;
  /** Nom complet de la matière (« Mathématiques »), pour le récapitulatif. */
  matiereNom: string;
  /** Classe réelle de l'élève (« Terminale D »), pour le récapitulatif. */
  classe: string;
}

const CARTE = "rounded-2xl border border-ac-bord bg-ac-carte p-4 shadow-sm sm:p-5";
const CARTE_DROITE = "rounded-2xl border border-ac-bord bg-ac-carte p-4 shadow-sm";

const BOUTON_ACTION =
  "inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-ac-bleu bg-ac-carte px-4 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-teinte-bleue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-5";

/** Cadre clair des vues d'analyse, de séance et de confirmation (composants pédagogiques conçus sur fond clair). */
const CADRE_VUES = "rounded-[32px] bg-[#F8FAFF] p-3 ring-1 ring-blue-100 sm:p-5";

const MO = 1024 * 1024;

/** Mode d'aide : couleur et teinte (jetons existants), icône Lucide. */
const ICONES_MODES: Record<ModeResolution, LucideIcon> = { correction: FileCheck, professeur: GraduationCap };

/**
 * Interface de dépôt d'un exercice : photo(s) à la caméra, import d'images ou
 * d'un PDF, et/ou énoncé saisi, puis choix du mode. « Soumettre » envoie le
 * tout à POST /api/eleve/resoudre/, qui VALIDE seulement l'exercice : il n'est
 * ni enregistré ni résolu à ce stade, et l'interface ne le prétend jamais.
 * Les fichiers restent en place après une erreur pour permettre de réessayer.
 *
 * Règles : soit des images (jusqu'à NB_MAX_IMAGES, une photo à la fois pour un
 * exercice sur plusieurs pages), soit un seul PDF — pas les deux à la fois ;
 * l'énoncé saisi peut s'y ajouter. Les types et la taille sont vérifiés
 * (voir erreurFichier dans lib/resoudre.ts).
 */
export default function DepotExercice({ programmeId, matiere, matiereNom, classe }: DepotExerciceProps) {
  const router = useRouter();
  const { logout } = useAuth();

  const [images, setImages] = useState<ImageDepot[]>([]);
  const [pdf, setPdf] = useState<File | null>(null);
  const [enonce, setEnonce] = useState("");
  const [mode, setMode] = useState<ModeResolution>("correction");
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<ErreurDepot | null>(null);
  const [depotValide, setDepotValide] = useState(false);
  // Étape affichée pendant l'envoi : « envoi » puis « analyse » (l'analyse suit l'envoi, elle peut durer jusqu'à 2 minutes).
  const [phase, setPhase] = useState<"envoi" | "analyse">("envoi");
  // Énoncé reconnu par l'IA, à relire avant toute résolution (null tant qu'il n'y en a pas).
  const [analyse, setAnalyse] = useState<Analyse | null>(null);
  const [correctionTacheId, setCorrectionTacheId] = useState<string | undefined>(undefined);
  const [seanceRetrouvee, setSeanceRetrouvee] = useState<SeanceProfesseur | null>(null);
  const [enonceConfirme, setEnonceConfirme] = useState(false);
  const [correctionDisponible, setCorrectionDisponible] = useState(false);
  const [professeurDisponible, setProfesseurDisponible] = useState(false);
  // Survol de la zone de glisser-déposer (affichage seulement).
  const [dragActif, setDragActif] = useState(false);

  // Verrou synchrone : deux clics très rapprochés peuvent précéder le rendu qui
  // désactive le bouton, un état React seul ne suffirait pas.
  const envoiVerrou = useRef(false);
  const prochainId = useRef(1);
  const imagesRef = useRef<ImageDepot[]>([]);
  const entreeCamera = useRef<HTMLInputElement>(null);
  const entreeImport = useRef<HTMLInputElement>(null);

  // Passe de « Envoi » à « Analyse » après quelques secondes : l'élève sait toujours où en est le traitement.
  useEffect(() => {
    if (!envoiEnCours) return;
    const minuteur = setTimeout(() => setPhase("analyse"), 4000);
    return () => clearTimeout(minuteur);
  }, [envoiEnCours]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Libère les aperçus restants quand on quitte la page.
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.apercuUrl));
    };
  }, []);

  const aContenu = images.length > 0 || pdf !== null || enonce.trim().length > 0;
  const placesRestantes = NB_MAX_IMAGES - images.length;
  const nbFichiers = images.length + (pdf ? 1 : 0);

  function ajouterFichiers(fichiers: File[]) {
    const problemes: string[] = [];
    const nouvellesImages: ImageDepot[] = [];
    let nouveauPdf: File | null = null;
    let places = placesRestantes;
    let total = images.reduce((somme, image) => somme + image.fichier.size, 0) + (pdf?.size ?? 0);

    for (const fichier of fichiers) {
      const probleme = erreurFichier(fichier);
      if (probleme) {
        problemes.push(probleme);
      } else if (total + fichier.size > TAILLE_MAX_TOTAL_OCTETS) {
        problemes.push(
          `« ${fichier.name} » n'a pas été ajouté : ${formaterTaille(TAILLE_MAX_TOTAL_OCTETS)} maximum pour l'ensemble de l'exercice.`,
        );
      } else if (fichier.type === TYPE_PDF) {
        if (images.length > 0 || nouvellesImages.length > 0) {
          problemes.push("Un PDF ne peut pas être mélangé à des photos : retire d'abord les images.");
        } else if (pdf || nouveauPdf) {
          problemes.push("Un seul PDF à la fois : retire le PDF actuel pour en choisir un autre.");
        } else {
          nouveauPdf = fichier;
          total += fichier.size;
        }
      } else if (pdf || nouveauPdf) {
        problemes.push("Des images ne peuvent pas être mélangées à un PDF : retire d'abord le PDF.");
      } else if (places <= 0) {
        problemes.push(`${NB_MAX_IMAGES} images maximum : « ${fichier.name} » n'a pas été ajoutée.`);
      } else {
        places -= 1;
        total += fichier.size;
        nouvellesImages.push({
          id: prochainId.current++,
          fichier,
          apercuUrl: URL.createObjectURL(fichier),
        });
      }
    }

    if (nouvellesImages.length > 0) setImages((courantes) => [...courantes, ...nouvellesImages]);
    if (nouveauPdf) setPdf(nouveauPdf);
    setErreurs(problemes);
  }

  function handleChoix(event: ChangeEvent<HTMLInputElement>) {
    const fichiers = Array.from(event.target.files ?? []);
    // Remet le champ à zéro : sans ça, re-choisir le même fichier après l'avoir
    // supprimé ne déclencherait aucun évènement.
    event.target.value = "";
    if (fichiers.length > 0) ajouterFichiers(fichiers);
  }

  /** Glisser-déposer : mêmes règles que les boutons (tout passe par ajouterFichiers). Ignoré pendant l'envoi. */
  function handleDepot(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActif(false);
    if (envoiEnCours) return;
    const fichiers = Array.from(event.dataTransfer.files);
    if (fichiers.length > 0) ajouterFichiers(fichiers);
  }

  function supprimerImage(id: number) {
    const cible = images.find((image) => image.id === id);
    if (cible) URL.revokeObjectURL(cible.apercuUrl);
    setImages((courantes) => courantes.filter((image) => image.id !== id));
    setErreurs([]);
  }

  function recommencer() {
    images.forEach((image) => URL.revokeObjectURL(image.apercuUrl));
    setImages([]);
    setPdf(null);
    setEnonce("");
    setErreurs([]);
    setErreurEnvoi(null);
    setDepotValide(false);
    setAnalyse(null);
    setEnonceConfirme(false);
  }

  function appliquerReponse(reponse: DepotExerciceReponse) {
    if (reponse.valide === true) {
      if (reponse.analysee && reponse.analyse) {
        setAnalyse(reponse.analyse);
        setCorrectionDisponible(reponse.correction_disponible === true);
        setProfesseurDisponible(reponse.professeur_disponible === true);
        setEnonceConfirme(false);
      } else {
        setDepotValide(true);
      }
    } else {
      setErreurEnvoi({ messages: ["Réponse inattendue du serveur : ton exercice n'a pas été validé."], sessionExpiree: false });
    }
  }

  // Actualisation, fermeture du navigateur ou coupure : on retrouve la séance fahimta ai, la correction ou la lecture en cours
  // (ou terminée) de cet élève. Lecture seule côté serveur : jamais de nouvel appel payant.
  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const reprise = await getReprise(programmeId);
        if (annule || envoiVerrou.current) return;
        const { analyse: enonceRetrouve, lecture, correction, seance } = reprise;
        // Une correction ou une séance n'existe que si l'élève a déjà confirmé sa lecture : celle-ci est dépassée, on ne la ressort pas.
        if ((correction || seance) && lecture && !tacheVue(lecture.id)) marquerTacheVue(lecture.id);
        const lectureOk = lecture?.statut === "terminee" && (lecture.corps as DepotExerciceReponse | null)?.correction_disponible;

        if (seance && !seance.termine) {
          if (enonceRetrouve) {
            setAnalyse(enonceRetrouve);
            setEnonceConfirme(true);
            setCorrectionDisponible(lectureOk === true || lecture === null || lecture.statut === "expiree");
            setProfesseurDisponible(true);
          }
          setSeanceRetrouvee(seance);
          return;
        }
        if (correction && !tacheVue(correction.id)) {
          if (correction.statut === "expiree") {
            planifierVue(correction.id);
            setErreurEnvoi({ messages: [MESSAGE_RESULTAT_EXPIRE], sessionExpiree: false });
          } else if (enonceRetrouve) {
            setAnalyse(enonceRetrouve);
            setEnonceConfirme(true);
            setCorrectionDisponible(true);
            setProfesseurDisponible(lecture?.statut === "terminee" ? (lecture.corps as DepotExerciceReponse | null)?.professeur_disponible === true : false);
            setCorrectionTacheId(correction.id);
          }
          return;
        }
        if (lecture && !tacheVue(lecture.id)) {
          if (lecture.statut === "expiree") {
            planifierVue(lecture.id);
            setErreurEnvoi({ messages: [MESSAGE_RESULTAT_EXPIRE], sessionExpiree: false });
            return;
          }
          envoiVerrou.current = true;
          setPhase("analyse");
          setEnvoiEnCours(true);
          try {
            const resultat = await attendreTache<DepotExerciceReponse>(lecture.id);
            if (!annule) appliquerReponse(resultat);
          } catch (error) {
            if (!annule) setErreurEnvoi(decrireErreurDepot(error));
          } finally {
            envoiVerrou.current = false;
            if (!annule) setEnvoiEnCours(false);
          }
        }
      } catch {
        /* rien à reprendre, ou réseau indisponible : le dépôt normal reste possible */
      }
    })();
    return () => {
      annule = true;
    };
  }, [programmeId]);

  async function soumettre(remarque?: string) {
    if (envoiVerrou.current || !aContenu) return;
    envoiVerrou.current = true;
    setPhase("envoi");
    setEnvoiEnCours(true);
    setErreurEnvoi(null);

    try {
      // Les photos lourdes sont réduites avant l'envoi (limite de lecture : 5 Mo/image).
      const fichiers = await Promise.all([...images.map((image) => preparerImage(image.fichier)), ...(pdf ? [pdf] : [])]);
      const reponse = await deposerExercice({
        programme: programmeId,
        mode,
        enonce: enonce.trim(),
        fichiers,
        analyser: true,
        correction: remarque,
      });
      appliquerReponse(reponse);
    } catch (error) {
      setErreurEnvoi(decrireErreurDepot(error));
    } finally {
      envoiVerrou.current = false;
      setEnvoiEnCours(false);
    }
  }

  function seReconnecter() {
    logout();
    router.push("/login");
  }

  if (seanceRetrouvee && !analyse) {
    return (
      <div className={CADRE_VUES}>
        <ProfesseurParticulier programmeId={programmeId} seanceInitiale={seanceRetrouvee} />
      </div>
    );
  }

  if (analyse) {
    return (
      <div className={CADRE_VUES}>
      <AnalyseEnonce
        correctionTacheId={correctionTacheId}
        seanceInitiale={seanceRetrouvee}
        analyse={analyse}
        matiereProgramme={matiere}
        programmeId={programmeId}
        correctionDisponible={correctionDisponible}
        professeurDisponible={professeurDisponible}
        modeChoisi={mode}
        nbPages={images.length || 1}
        enCours={envoiEnCours}
        erreur={erreurEnvoi}
        confirmee={enonceConfirme}
        onModifier={() => {
          setAnalyse(null);
          setErreurEnvoi(null);
        }}
        onDemanderCorrection={(remarque) => void soumettre(remarque)}
        onConfirmer={() => setEnonceConfirme(true)}
      />
      </div>
    );
  }

  if (depotValide) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-fh-sable"
      >
        <span
          className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700"
          aria-hidden="true"
        >
          <IconCircleCheck size={28} stroke={1.75} />
        </span>
        <p className="max-w-sm text-base font-semibold text-fh-bleu">{MESSAGE_DEPOT_VALIDE}</p>
        <button
          type="button"
          onClick={recommencer}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full border border-fh-bleu/20 px-5 text-sm font-semibold text-fh-bleu transition-colors hover:bg-fh-accent"
        >
          Déposer un autre exercice
        </button>
      </div>
    );
  }

  const totalOctets = images.reduce((somme, image) => somme + image.fichier.size, 0) + (pdf?.size ?? 0);
  const modeCourant = MODES_RESOLUTION.find((option) => option.valeur === mode);
  const nbCaracteres = enonce.trim().length;

  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
      {/* Colonne gauche : fichiers et énoncé */}
      <fieldset disabled={envoiEnCours} className="m-0 min-w-0 border-0 p-0">
        <section aria-labelledby="titre-ajout" className={CARTE}>
          <h2 id="titre-ajout" className="text-lg font-bold text-ac-texte">
            Ajoute ton exercice
          </h2>
          <p className="mt-0.5 text-sm text-ac-texte-2">Prends une photo, importe un document ou saisis ton énoncé.</p>

          {/* Zone d'importation : glisser-déposer + boutons. Le dépôt passe par ajouterFichiers, donc par EXACTEMENT les
              mêmes règles de validation que les boutons. */}
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!envoiEnCours) setDragActif(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragActif(false);
            }}
            onDrop={handleDepot}
            className={`mt-4 flex min-h-[170px] flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
              dragActif ? "border-ac-bleu bg-ac-teinte-bleue" : "border-ac-bleu/40 bg-ac-teinte-bleue/60"
            }`}
          >
            <UploadCloud className="h-9 w-9 text-ac-bleu" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-base font-bold text-ac-texte">Glisse-dépose tes fichiers ici</p>
            <p className="max-w-xl text-[13px] text-ac-texte-2">
              Images JPG, PNG ou WebP ({NB_MAX_IMAGES} maximum) ou un seul PDF · {TAILLE_MAX_FICHIER_OCTETS / MO} Mo maximum par
              fichier, {TAILLE_MAX_TOTAL_OCTETS / MO} Mo au total.
            </p>
            <div className="mt-1 flex w-full max-w-md flex-row gap-2.5 sm:w-auto sm:max-w-none">
              <button
                type="button"
                onClick={() => entreeCamera.current?.click()}
                disabled={pdf !== null || placesRestantes <= 0}
                className={BOUTON_ACTION}
              >
                <Camera className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                {images.length > 0 ? "Autre photo" : "Prendre une photo"}
              </button>
              <button type="button" onClick={() => entreeImport.current?.click()} className={BOUTON_ACTION}>
                <ImagePlus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Importer un fichier
              </button>
            </div>
          </div>

          {/* Champs fichier masqués. `capture` ouvre directement l'appareil photo sur mobile (ignoré sur ordinateur). */}
          <input
            ref={entreeCamera}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handleChoix}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />
          <input
            ref={entreeImport}
            type="file"
            accept={ACCEPT_IMPORT}
            multiple
            onChange={handleChoix}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />

          {erreurs.length > 0 && (
            <ul role="alert" className="mt-3 flex flex-col gap-1 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {erreurs.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}

          {nbFichiers > 0 && (
            <div className="mt-3 rounded-xl border border-ac-bord bg-ac-carte-douce p-3">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h3 className="text-sm font-bold text-ac-texte">
                  {nbFichiers} fichier{nbFichiers > 1 ? "s" : ""} sélectionné{nbFichiers > 1 ? "s" : ""} · {formaterTaille(totalOctets)}
                </h3>
                {images.length > 0 && (
                  <p className="text-xs text-ac-texte-2">
                    {placesRestantes} place{placesRestantes > 1 ? "s" : ""} restante{placesRestantes > 1 ? "s" : ""}
                  </p>
                )}
              </div>

              <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {images.map((image, index) => (
                  <li key={image.id} className="flex min-w-0 items-center gap-2.5 rounded-lg border border-ac-bord bg-ac-carte p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- URL d'objet locale (blob:), next/image n'est pas applicable */}
                    <img
                      src={image.apercuUrl}
                      alt={`Page ${index + 1} de l'exercice`}
                      className="h-11 w-11 shrink-0 rounded-md bg-ac-bord object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ac-texte" title={image.fichier.name}>
                        Page {index + 1} · {image.fichier.name}
                      </p>
                      <p className="text-xs text-ac-texte-2">{formaterTaille(image.fichier.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => supprimerImage(image.id)}
                      aria-label={`Supprimer la page ${index + 1}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ac-texte-2 transition-colors hover:bg-ac-carte-douce hover:text-ac-texte focus-visible:outline-2 focus-visible:outline-ac-bleu"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {pdf && (
                  <li className="flex min-w-0 items-center gap-2.5 rounded-lg border border-ac-bord bg-ac-carte p-2">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-ac-abo-fond text-ac-orange-bouton" aria-hidden="true">
                      <FileText className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ac-texte" title={pdf.name}>
                        {pdf.name}
                      </p>
                      <p className="text-xs text-ac-texte-2">PDF · {formaterTaille(pdf.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPdf(null);
                        setErreurs([]);
                      }}
                      aria-label="Retirer le PDF"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ac-texte-2 transition-colors hover:bg-ac-carte-douce hover:text-ac-texte focus-visible:outline-2 focus-visible:outline-ac-bleu"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="enonce" className="mb-1.5 block text-sm font-bold text-ac-texte">
              Écris ton énoncé
            </label>
            <textarea
              id="enonce"
              value={enonce}
              onChange={(event) => setEnonce(event.target.value.slice(0, LONGUEUR_MAX_ENONCE))}
              rows={5}
              placeholder="Recopie ici le texte de ton exercice..."
              className="field-sizing-content min-h-[120px] max-h-[360px] w-full resize-y rounded-xl border border-ac-bord bg-ac-carte px-3.5 py-2.5 text-sm text-ac-texte outline-none transition-shadow placeholder:text-ac-texte-2 focus:border-ac-bleu focus:ring-4 focus:ring-ac-bleu/15"
            />
            <p className="mt-1 text-right text-xs text-ac-texte-2">
              {enonce.length} / {LONGUEUR_MAX_ENONCE}
            </p>
          </div>

          {aContenu && (
            <button
              type="button"
              onClick={recommencer}
              className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-lg border border-ac-bord bg-ac-carte px-4 text-sm font-semibold text-ac-texte-2 transition-colors hover:bg-ac-carte-douce hover:text-ac-texte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Tout recommencer
            </button>
          )}
        </section>
      </fieldset>

      {/* Colonne droite : mode d'aide, récapitulatif, soumission, conseils */}
      <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-4">
        <fieldset disabled={envoiEnCours} className="m-0 min-w-0 border-0 p-0">
          <section aria-labelledby="titre-mode" className={CARTE_DROITE}>
            <h2 id="titre-mode" className="text-lg font-bold text-ac-texte">
              Comment souhaites-tu être aidé ?
            </h2>
            <div role="radiogroup" aria-labelledby="titre-mode" className="mt-3 flex flex-col gap-2.5">
              {MODES_RESOLUTION.map((option) => {
                const actif = mode === option.valeur;
                const { couleur } = IDENTITES_MODES[option.valeur];
                const Icone = ICONES_MODES[option.valeur];
                return (
                  <label
                    key={option.valeur}
                    style={{
                      borderColor: actif ? couleur : "var(--ac-bord)",
                      backgroundColor: actif ? `color-mix(in srgb, ${couleur} 10%, var(--ac-carte))` : "var(--ac-carte)",
                    }}
                    className="flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-shadow focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ac-bleu hover:shadow-sm"
                  >
                    <input
                      type="radio"
                      name="mode-resolution"
                      value={option.valeur}
                      checked={actif}
                      onChange={() => setMode(option.valeur)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: couleur }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
                    >
                      <Icone className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold text-ac-texte">{option.titre}</span>
                      <span className="mt-0.5 block break-words text-[13px] leading-snug text-ac-texte-2">{option.description}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      style={actif ? { backgroundColor: couleur, borderColor: couleur } : { borderColor: "var(--ac-bord)" }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-white"
                    >
                      {actif && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </fieldset>

        {/* Récapitulatif et soumission */}
        <section aria-labelledby="titre-recap" className={CARTE_DROITE}>
          <h2 id="titre-recap" className="text-sm font-bold text-ac-texte">
            Ta demande
          </h2>
          <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-[13px]">
            <dt className="text-ac-texte-2">Matière</dt>
            <dd className="truncate font-semibold text-ac-texte">{matiereNom}</dd>
            <dt className="text-ac-texte-2">Classe</dt>
            <dd className="truncate font-semibold text-ac-texte">{classe}</dd>
            <dt className="text-ac-texte-2">Mode d&apos;aide</dt>
            <dd className="truncate font-semibold text-ac-texte">{modeCourant?.titre}</dd>
            <dt className="text-ac-texte-2">Fichiers</dt>
            <dd className="truncate font-semibold text-ac-texte">
              {nbFichiers > 0 ? `${nbFichiers} · ${formaterTaille(totalOctets)}` : "Aucun"}
            </dd>
            <dt className="text-ac-texte-2">Énoncé</dt>
            <dd className="truncate font-semibold text-ac-texte">{nbCaracteres > 0 ? `Saisi (${nbCaracteres} caractères)` : "Aucun"}</dd>
          </dl>

          {erreurEnvoi && (
            <div role="alert" className="mt-3 flex flex-col gap-2 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-700">
              {erreurEnvoi.messages.length === 1 ? (
                <p>{erreurEnvoi.messages[0]}</p>
              ) : (
                <ul className="list-disc pl-5">
                  {erreurEnvoi.messages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              )}
              {erreurEnvoi.abonnementRequis && <BoutonAbonnement />}
              {erreurEnvoi.abonnementRequis ? null : erreurEnvoi.sessionExpiree ? (
                <button
                  type="button"
                  onClick={seReconnecter}
                  className="w-fit rounded-full border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Se reconnecter
                </button>
              ) : (
                <p className="text-xs text-red-600/80">Tes fichiers sont conservés : corrige puis réessaie.</p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => void soumettre()}
            disabled={!aContenu || envoiEnCours}
            aria-describedby="aide-soumission"
            aria-busy={envoiEnCours}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2448D8] px-5 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-[#1D3BB0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu disabled:cursor-not-allowed disabled:bg-ac-bord disabled:text-ac-texte-2 disabled:shadow-none"
          >
            {envoiEnCours ? (
              <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            {envoiEnCours ? (phase === "analyse" ? "Analyse en cours..." : "Envoi en cours...") : "Soumettre mon exercice"}
          </button>
          <p id="aide-soumission" className="mt-2 text-center text-xs text-ac-texte-2">
            {envoiEnCours
              ? phase === "analyse"
                ? "fahimta ai lit ton exercice (jusqu'à 2 minutes). Ne ferme pas la page."
                : "Envoi de ton exercice. Ne ferme pas la page."
              : aContenu
                ? "Ton exercice sera envoyé pour vérification."
                : "Ajoute une photo, un fichier ou ton énoncé pour soumettre."}
          </p>
        </section>

        {/* Conseils : carte sur grand écran, panneau repliable sur téléphone et tablette */}
        <div className="hidden xl:block">
          <Conseils matiere={matiere} />
        </div>
        <details className="group rounded-2xl border border-ac-bord bg-ac-carte xl:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-4 text-sm font-bold text-ac-texte focus-visible:outline-2 focus-visible:outline-ac-bleu [&::-webkit-details-marker]:hidden">
            Comment ça marche ?
            <span aria-hidden="true" className="text-ac-texte-2 transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="border-t border-ac-bord px-4 pb-4 pt-3">
            <Conseils matiere={matiere} sansTitre />
          </div>
        </details>
      </div>
    </div>
  );
}

/** Étapes et recommandations. Les exemples d'exercices ne sont donnés que pour les Mathématiques (seule matière ouverte). */
function Conseils({ matiere, sansTitre = false }: { matiere: string; sansTitre?: boolean }) {
  const etapes: { icone: LucideIcon; texte: string }[] = [
    { icone: UploadCloud, texte: "Ajoute ton exercice." },
    { icone: ClipboardList, texte: "Choisis ton mode d'aide." },
    { icone: FileCheck, texte: "Obtiens une solution expliquée." },
  ];
  const contenu = (
    <>
      <ol className="flex flex-col gap-2">
        {etapes.map(({ icone: Icone, texte }, index) => (
          <li key={texte} className="flex items-center gap-2.5 text-[13px] text-ac-texte">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ac-teinte-bleue text-ac-bleu" aria-hidden="true">
              <Icone className="h-4 w-4" strokeWidth={2} />
            </span>
            <span>
              <span className="sr-only">Étape {index + 1} : </span>
              {texte}
            </span>
          </li>
        ))}
      </ol>
      {matiere === "Maths" && (
        <p className="mt-3 text-[13px] text-ac-texte-2">
          Exemples : calculs et équations, fonctions et dérivées, nombres complexes, géométrie, arithmétique, probabilités.
        </p>
      )}
      <p className="mt-2 text-[13px] text-ac-texte-2">Utilise une photo nette et un énoncé complet pour obtenir une meilleure correction.</p>
    </>
  );
  if (sansTitre) return contenu;
  return (
    <section aria-labelledby="titre-conseils" className={CARTE_DROITE}>
      <h2 id="titre-conseils" className="mb-3 text-sm font-bold text-ac-texte">
        Comment ça marche ?
      </h2>
      {contenu}
    </section>
  );
}

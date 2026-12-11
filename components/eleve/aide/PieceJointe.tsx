"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";

import { formatTaille } from "@/lib/aide";
import { BOUTON_SECONDAIRE } from "./ui";

interface Props {
  image: File | null;
  erreur: string | null;
  /** Reçoit le fichier choisi ; la validation (format, taille) reste celle de `erreurImage`, faite par le parent. */
  onChoisir: (fichier: File) => void;
  onRetirer: () => void;
  /** Met en valeur la capture d'écran (signalement d'erreur). */
  miseEnValeur?: boolean;
  disabled?: boolean;
}

/** Zone compacte de pièce jointe : une seule image (JPG, PNG, WebP, 5 Mo), aperçu avant envoi, jamais d'envoi automatique. */
export default function PieceJointe({ image, erreur, onChoisir, onRetirer, miseEnValeur = false, disabled = false }: Props) {
  const entree = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);
  const apercu = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => { if (apercu) URL.revokeObjectURL(apercu); }, [apercu]);

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onChoisir(f);
  }

  function deposer(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setSurvol(false);
    if (disabled) return;
    const f = e.dataTransfer.files?.[0];
    if (f) onChoisir(f);
  }

  return (
    <div>
      <p className="text-[13px] font-semibold text-ac-texte">Pièce jointe <span className="font-normal text-ac-texte-2">(facultative)</span></p>
      <input ref={entree} id="piece-jointe" type="file" accept="image/jpeg,image/png,image/webp" onChange={choisir} className="sr-only" tabIndex={-1} aria-label="Choisir une image" />
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setSurvol(true); }}
        onDragLeave={() => setSurvol(false)}
        onDrop={deposer}
        className={`mt-1.5 flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-3 transition-colors ${
          survol ? "border-ac-bleu bg-ac-teinte-bleue" : miseEnValeur ? "border-ac-abo-bord bg-ac-abo-fond" : "border-ac-bord bg-ac-carte-douce"
        }`}
      >
        {apercu && image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={apercu} alt="Aperçu de l'image jointe" className="h-14 w-14 shrink-0 rounded-lg border border-ac-bord object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ac-texte" title={image.name}>{image.name}</p>
              <p className="text-xs text-ac-texte-2">{formatTaille(image.size)}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => entree.current?.click()} disabled={disabled} className={BOUTON_SECONDAIRE}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Remplacer
              </button>
              <button type="button" onClick={onRetirer} disabled={disabled} className={BOUTON_SECONDAIRE} aria-label="Supprimer l'image jointe">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Supprimer
              </button>
            </div>
          </>
        ) : (
          <>
            <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${miseEnValeur ? "bg-ac-abo-bord/60 text-ac-abo-texte" : "bg-ac-teinte-bleue text-ac-bleu"}`}>
              <ImagePlus className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ac-texte">{miseEnValeur ? "Joindre une capture d'écran" : "Joindre une image"}</p>
              <p className="text-xs text-ac-texte-2">JPG, PNG ou WebP, 5 Mo maximum. Glisse l&apos;image ici ou importe-la.</p>
            </div>
            <button type="button" onClick={() => entree.current?.click()} disabled={disabled} className={BOUTON_SECONDAIRE}>
              Importer
            </button>
          </>
        )}
      </div>
      {erreur && <p role="alert" className="mt-1.5 text-sm font-medium text-red-700 dark:text-red-300">{erreur}</p>}
    </div>
  );
}

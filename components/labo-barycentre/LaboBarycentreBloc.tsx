"use client";

import dynamic from "next/dynamic";
import { Component, useMemo, type ReactNode } from "react";

import { LaboBarycentreSyntaxeError, parserBlocLaboBarycentre } from "@/lib/laboBarycentre";

// Le laboratoire n'est téléchargé que si un bloc « labo-barycentre » est réellement affiché.
const Labo29 = dynamic(() => import("./Labo29"), { loading: () => <p role="status" className="m-0 p-4 text-sm">Chargement du laboratoire…</p> });

/** Repli lisible : si un rendu du laboratoire échoue, la leçon reste affichable (le reste de la page n'est pas emporté). */
class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire « Barycentre de n points » (leçon 29). */
export default function LaboBarycentreBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboBarycentre(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboBarycentreSyntaxeError ? erreur.message : "Syntaxe du laboratoire invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <Labo29 depart={resultat.data.experience} exemple={resultat.data.exemple} />
    </Garde>
  );
}

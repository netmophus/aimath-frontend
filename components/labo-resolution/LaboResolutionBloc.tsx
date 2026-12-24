"use client";

import dynamic from "next/dynamic";
import { Component, useMemo, type ReactNode } from "react";

import { LaboResolutionSyntaxeError, parserBlocLaboResolution } from "@/lib/laboResolution";

// Le laboratoire n'est téléchargé que si un bloc « labo-resolution-complexes » est réellement affiché.
const Labo16 = dynamic(() => import("./Labo16"), { loading: () => <p role="status" className="m-0 p-4 text-sm">Chargement du laboratoire…</p> });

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

/** Pont Markdown vers le laboratoire « Résoudre dans ℂ » (leçon 25). */
export default function LaboResolutionBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboResolution(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboResolutionSyntaxeError ? erreur.message : "Syntaxe du laboratoire invalide." };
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
      <Labo16 depart={resultat.data.experience} exemple={resultat.data.exemple} />
    </Garde>
  );
}

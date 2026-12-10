"use client";

import { Component, useMemo, type ReactNode } from "react";
import dynamic from "next/dynamic";

import { LaboChampElectriqueSyntaxeError, parserBlocLaboChampElectrique } from "@/lib/laboChampElectrique";

// Chargement différé : le laboratoire n'alourdit pas les leçons qui ne l'utilisent pas.
const LaboChampElectrique = dynamic(() => import("./LaboChampElectrique"), {
  ssr: false,
  loading: () => <p className="m-0 p-3 text-sm" role="status">Chargement du laboratoire…</p>,
});

class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire de particules chargées n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire de champ électrique : même rôle que LaboPesanteurBloc. */
export default function LaboChampElectriqueBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboChampElectrique(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboChampElectriqueSyntaxeError ? erreur.message : "Syntaxe du laboratoire de champ électrique invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire de particules chargées non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboChampElectrique data={resultat.data} />
    </Garde>
  );
}

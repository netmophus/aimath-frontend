"use client";

import { Component, useMemo, type ReactNode } from "react";
import dynamic from "next/dynamic";

import { LaboReactionSyntaxeError, parserBlocLaboReaction } from "@/lib/laboReactionAcideBase";

// Chargement différé : le laboratoire n'alourdit pas les leçons qui ne l'utilisent pas.
const LaboReaction = dynamic(() => import("./LaboReaction"), {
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
          <p className="font-semibold text-amber-800">Le laboratoire « Réaction acide-base » n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire « Réaction acide-base » : même rôle que LaboChampElectriqueBloc. */
export default function LaboReactionBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboReaction(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboReactionSyntaxeError ? erreur.message : "Syntaxe du laboratoire « Réaction acide-base » invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire « Réaction acide-base » non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboReaction data={resultat.data} />
    </Garde>
  );
}

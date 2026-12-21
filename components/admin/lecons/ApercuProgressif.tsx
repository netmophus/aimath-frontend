"use client";

import { memo, useEffect, useMemo, useState } from "react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { decouperApercu } from "@/lib/markdownParties";

const Bloc = memo(function Bloc({ texte }: { texte: string }) {
  return <RenduMarkdown contenu={texte} />;
});

/**
 * Aperçu à la demande, rendu PAR BLOCS : le premier bloc s'affiche tout de suite, les suivants sont ajoutés l'un après l'autre
 * pendant les temps morts du navigateur (jamais plus d'un bloc par image), de sorte que la page reste réactive même pour un texte
 * très long. Ne monte rien tant qu'il n'est pas rendu (l'appelant ne l'insère que lorsque l'onglet « Aperçu » est actif) ;
 * démonté, il annule la suite du rendu.
 */
export default function ApercuProgressif({ contenu, hauteurMax }: { contenu: string; hauteurMax?: number }) {
  const blocs = useMemo(() => decouperApercu(contenu), [contenu]);
  const [etat, setEtat] = useState<{ contenu: string; n: number }>({ contenu, n: 1 });
  // Nouveau contenu : on repart du premier bloc (dérivé pendant le rendu, pas d'effet synchrone).
  const n = etat.contenu === contenu ? etat.n : 1;
  if (etat.contenu !== contenu) setEtat({ contenu, n: 1 });

  useEffect(() => {
    if (n >= blocs.length) return;
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const annuler = (window as unknown as { cancelIdleCallback?: (i: number) => void }).cancelIdleCallback;
    const suite = () => setEtat((e) => (e.contenu === contenu ? { contenu, n: Math.min(e.n + 1, blocs.length) } : e));
    const id = ric ? ric(suite, { timeout: 250 }) : window.setTimeout(suite, 30);
    return () => (ric && annuler ? annuler(id) : window.clearTimeout(id));
  }, [n, blocs.length, contenu]);

  return (
    <div className="flex flex-col gap-2">
      {blocs.length > 1 && n < blocs.length && (
        <p role="status" className="m-0 text-xs text-fh-ardoise/70">
          Rendu des formules en cours… bloc {n} sur {blocs.length}
        </p>
      )}
      <div style={hauteurMax ? { maxHeight: hauteurMax } : undefined} className="w-full overflow-auto rounded-lg border border-fh-sable bg-white px-3 py-2">
        {contenu.trim() === "" ? (
          <p className="m-0 text-sm text-fh-ardoise/60">Rien à afficher pour l&apos;instant.</p>
        ) : (
          blocs.slice(0, n).map((b, i) => <Bloc key={i} texte={b} />)
        )}
      </div>
    </div>
  );
}

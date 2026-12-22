"use client";

import { Fragment } from "react";

import { Tex } from "@/components/labo-pgcd/ui";

/** Texte avec formules en ligne entre « $ … $ » (et, seul sur une ligne, « $$ … $$ » en bloc). Paragraphes séparés par une ligne vide. */
export default function Mixte({ t, className = "" }: { t: string; className?: string }) {
  const paragraphes = t.split(/\n\n+/);
  return (
    <>
      {paragraphes.map((para, i) => {
        const bloc = /^\$\$([\s\S]+)\$\$$/.exec(para.trim());
        if (bloc) return <Tex key={i} expr={bloc[1].trim()} bloc />;
        const morceaux = para.split(/\$([^$]+)\$/);
        return (
          <span key={i} className={`${/\binline\b/.test(className) ? "" : "block"} ${i > 0 ? "mt-2" : ""} m-0 min-w-0 break-words ${className}`}>
            {morceaux.map((m, j) => (j % 2 === 1 ? <Tex key={j} expr={m} /> : <Fragment key={j}>{m}</Fragment>))}
          </span>
        );
      })}
    </>
  );
}

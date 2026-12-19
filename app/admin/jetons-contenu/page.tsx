"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, KeyRound, ShieldOff } from "lucide-react";

import { ApiError } from "@/lib/api";
import {
  creerJetonContenu,
  fichierConfigJeton,
  journalContenu,
  listerJetonsContenu,
  revoquerJetonContenu,
  type JetonContenu,
  type JetonCree,
  type LigneJournalContenu,
} from "@/lib/contenuAdminApi";
import Toast from "@/components/admin/Toast";

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleString("fr-FR") : "—");

/** Accès de service pour la rédaction des contenus : jetons révocables, à deux niveaux (lecture / lecture + modification). */
export default function JetonsContenuPage() {
  const [jetons, setJetons] = useState<JetonContenu[]>([]);
  const [journal, setJournal] = useState<LigneJournalContenu[]>([]);
  const [nom, setNom] = useState("");
  const [niveau, setNiveau] = useState<"lecture" | "ecriture">("ecriture");
  const [cree, setCree] = useState<JetonCree | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "succes" | "erreur" } | null>(null);

  const charger = useCallback(async () => {
    const [j, l] = await Promise.all([listerJetonsContenu(), journalContenu()]);
    setJetons(j.jetons);
    setJournal(l.journal.slice(0, 40));
  }, []);

  useEffect(() => {
    Promise.all([listerJetonsContenu(), journalContenu()])
      .then(([j, l]) => {
        setJetons(j.jetons);
        setJournal(l.journal.slice(0, 40));
      })
      .catch(() => setToast({ message: "Chargement impossible.", tone: "erreur" }));
  }, []);

  async function agir(action: () => Promise<void>) {
    setOccupe(true);
    try {
      await action();
      await charger();
    } catch (e) {
      setToast({ message: e instanceof ApiError ? e.message : "L'opération a échoué.", tone: "erreur" });
    } finally {
      setOccupe(false);
    }
  }

  function telecharger(j: JetonCree) {
    // Le domaine de l'API est verrouillé : les appels passent par le relais du site (qui porte la clé d'accès).
    const f = fichierConfigJeton(j, window.location.origin);
    const url = URL.createObjectURL(new Blob([f.contenu], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = f.nom;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold text-fh-bleu">Accès contenus pédagogiques</h2>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
        <p className="text-sm text-fh-ardoise">
          Un jeton permet à l&apos;outil de rédaction de lire et d&apos;enrichir les leçons, exercices et glossaires. Il ne donne accès ni aux
          comptes, ni aux paiements, ni aux abonnements, ni aux cartes, et ne peut ni publier, ni supprimer, ni changer les droits Gratuit/Premium.
          Chaque modification est sauvegardée et journalisée.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-fh-bleu">
            Nom du poste
            <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} placeholder="Poste de rédaction" className="min-h-11 rounded-lg border border-fh-bleu-vif/20 px-3" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-fh-bleu">
            Niveau
            <select value={niveau} onChange={(e) => setNiveau(e.target.value as "lecture" | "ecriture")} className="min-h-11 rounded-lg border border-fh-bleu-vif/20 bg-white px-3">
              <option value="ecriture">Lecture et modification pédagogique</option>
              <option value="lecture">Lecture pédagogique</option>
            </select>
          </label>
          <button
            type="button"
            disabled={occupe || !nom.trim()}
            onClick={() => agir(async () => setCree(await creerJetonContenu(nom.trim(), niveau)))}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fh-orange px-5 text-sm font-semibold text-white hover:bg-fh-orange-fonce disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" /> Créer le jeton
          </button>
        </div>

        {cree && (
          <div role="alert" className="flex flex-col gap-2 rounded-xl bg-fh-accent/40 p-4 ring-1 ring-fh-orange/30">
            <p className="text-sm font-bold text-fh-bleu">Jeton « {cree.nom} » créé : il ne sera plus jamais affiché.</p>
            <p className="text-sm text-fh-ardoise">
              Téléchargez le fichier et enregistrez-le dans le dossier <code>.fahimta</code> de votre session (hors du projet Git). Ne le
              collez dans aucune conversation.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => telecharger(cree)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fh-bleu px-5 text-sm font-semibold text-white">
                <Download className="h-4 w-4" aria-hidden="true" /> Télécharger contenu-{cree.niveau}.env
              </button>
              <button type="button" onClick={() => setCree(null)} className="min-h-11 rounded-full border border-fh-bleu/20 px-5 text-sm text-fh-bleu">
                J&apos;ai enregistré le fichier
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
        <h3 className="text-base font-bold text-fh-bleu">Jetons</h3>
        {jetons.length === 0 && <p className="text-sm text-fh-ardoise">Aucun jeton.</p>}
        <ul className="flex flex-col gap-2">
          {jetons.map((j) => (
            <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-fh-creme px-3 py-2 ring-1 ring-fh-sable">
              <div className="min-w-0 text-sm text-fh-bleu">
                <p className="font-semibold">
                  {j.nom} <span className="font-normal text-fh-ardoise">· {j.niveau === "ecriture" ? "lecture + modification" : "lecture"} · {j.prefixe}…</span>
                </p>
                <p className="text-xs text-fh-ardoise">
                  Créé {date(j.cree_le)} · dernier usage {date(j.dernier_usage)} · {j.nb_operations} opération(s)
                  {j.expire_le ? ` · expire ${date(j.expire_le)}` : ""}
                </p>
              </div>
              {j.actif ? (
                <button
                  type="button"
                  disabled={occupe}
                  onClick={() => window.confirm(`Révoquer immédiatement le jeton « ${j.nom} » ?`) && agir(async () => void (await revoquerJetonContenu(j.id)))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-red-300 px-4 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <ShieldOff className="h-4 w-4" aria-hidden="true" /> Révoquer
                </button>
              ) : (
                <span className="text-sm font-medium text-red-700">Révoqué {date(j.revoque_le)}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
        <h3 className="text-base font-bold text-fh-bleu">Journal des opérations (40 dernières)</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs text-fh-ardoise">
            <thead>
              <tr className="text-fh-bleu">
                <th className="py-1 pr-3">Date</th>
                <th className="pr-3">Jeton</th>
                <th className="pr-3">Action</th>
                <th className="pr-3">Statut</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {journal.map((l) => (
                <tr key={l.id} className="border-t border-fh-sable">
                  <td className="py-1 pr-3 whitespace-nowrap">{date(l.date)}</td>
                  <td className="pr-3">{l.jeton}</td>
                  <td className="pr-3">{l.action || l.chemin}</td>
                  <td className="pr-3">{l.statut}</td>
                  <td>{l.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </div>
  );
}

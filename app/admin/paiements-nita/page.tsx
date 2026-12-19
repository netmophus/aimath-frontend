"use client";

import { useCallback, useEffect, useState } from "react";

import StatCard from "@/components/admin/StatCard";
import {
  exporterTransactionsNita,
  lireResumeNita,
  lireSoldeNita,
  listerTransactionsNita,
  type ResumeNita,
  type SoldeNita,
  type TransactionsNita,
} from "@/lib/nitaAdminApi";

const FCFA = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;
const FILTRES = [
  { v: "", l: "Tous" },
  { v: "en_attente", l: "En attente" },
  { v: "confirme", l: "Confirmés" },
  { v: "annule", l: "Annulés" },
  { v: "echoue", l: "Échoués" },
  { v: "bloque", l: "Bloqués" },
  { v: "expire", l: "Expirés" },
  { v: "invalide", l: "Invalidés" },
];

/** Suivi financier NITA — LECTURE SEULE. Le solde réel (fourni par NITA) et le total calculé dans notre base sont deux
 * chiffres distincts, affichés séparément. */
export default function PaiementsNitaPage() {
  const [resume, setResume] = useState<ResumeNita | null>(null);
  const [solde, setSolde] = useState<SoldeNita | null>(null);
  const [soldeErreur, setSoldeErreur] = useState<string | null>(null);
  const [soldeCharge, setSoldeCharge] = useState(true);
  const [tx, setTx] = useState<TransactionsNita | null>(null);
  const [statut, setStatut] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState<string | null>(null);

  const actualiserSolde = useCallback(() => {
    setSoldeCharge(true);
    setSoldeErreur(null);
    lireSoldeNita()
      .then((s) => setSolde(s))
      .catch(() => setSoldeErreur("Solde NITA indisponible pour l'instant."))
      .finally(() => setSoldeCharge(false));
  }, []);

  useEffect(() => {
    lireResumeNita().then(setResume, () => setErreur("Impossible de charger le résumé."));
    lireSoldeNita()
      .then((s) => setSolde(s))
      .catch(() => setSoldeErreur("Solde NITA indisponible pour l'instant."))
      .finally(() => setSoldeCharge(false));
  }, []);

  useEffect(() => {
    let actif = true;
    listerTransactionsNita({ statut, q, page }).then(
      (d) => actif && setTx(d),
      () => actif && setErreur("Impossible de charger les transactions."),
    );
    return () => {
      actif = false;
    };
  }, [statut, q, page]);

  const pages = tx ? Math.max(1, Math.ceil(tx.total / tx.taille)) : 1;

  return (
    <div className="flex flex-col gap-6">
      {erreur && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">{erreur}</p>}

      <section aria-label="Solde réel NITA" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-fh-sable">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-fh-ardoise">Solde NITA (fourni par NITA)</p>
            <p className="mt-1 text-3xl font-bold text-fh-bleu">
              {soldeCharge ? "…" : solde?.solde != null ? FCFA(solde.solde) : "—"}
            </p>
            <p className="mt-1 text-xs text-fh-ardoise">
              {soldeErreur ?? (solde ? `Relevé le ${new Date(solde.releve_le).toLocaleString("fr-FR")}. ${solde.source}` : "")}
            </p>
            <p className="mt-1 text-xs text-fh-ardoise">
              Ce solde est celui du compte de l&apos;API NITA ; il n&apos;est pas le total de nos encaissements calculé ci-dessous.
            </p>
          </div>
          <button type="button" onClick={actualiserSolde} disabled={soldeCharge} className="min-h-11 rounded-xl border border-fh-sable px-4 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/40 disabled:opacity-50">
            Actualiser le solde
          </button>
        </div>
      </section>

      <section aria-label="Compte bénéficiaire" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-fh-sable">
        <p className="text-sm font-medium text-fh-ardoise">Compte bénéficiaire des encaissements</p>
        <p className="mt-1 text-lg font-bold text-fh-bleu">{resume?.beneficiaire || "Pas encore connu"}</p>
        <p className="mt-1 text-xs text-fh-ardoise">{resume?.beneficiaire_note ?? ""}</p>
      </section>

      <section aria-label="Encaissements calculés" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Encaissements confirmés (base FAHIMTA)" value={resume ? FCFA(resume.total_confirme) : "—"} />
        <StatCard label="Aujourd'hui" value={resume ? FCFA(resume.aujourdhui) : "—"} />
        <StatCard label="Ce mois" value={resume ? FCFA(resume.ce_mois) : "—"} />
        <StatCard label="Cette année" value={resume ? FCFA(resume.cette_annee) : "—"} />
        <StatCard label="Paiements confirmés" value={resume ? String(resume.nombre_confirme) : "—"} />
      </section>
      {resume && (
        <p className="-mt-3 text-xs text-fh-ardoise">
          En attente : {resume.par_statut.en_attente?.nombre ?? 0} · Annulés : {resume.par_statut.annule?.nombre ?? 0} · Échoués :{" "}
          {resume.par_statut.echoue?.nombre ?? 0} · Expirés : {resume.par_statut.expire?.nombre ?? 0}. {resume.commissions_note}
        </p>
      )}

      <section aria-label="Transactions" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTRES.map((f) => (
            <button key={f.v} type="button" onClick={() => { setStatut(f.v); setPage(1); }} aria-pressed={statut === f.v}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold ${statut === f.v ? "bg-fh-bleu text-white" : "bg-white text-fh-bleu ring-1 ring-fh-sable"}`}>
              {f.l}
            </button>
          ))}
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Nom, référence, request ID"
            aria-label="Rechercher" className="min-h-10 flex-1 rounded-xl border border-fh-sable px-3 text-sm" />
          <button type="button" onClick={() => void exporterTransactionsNita(statut)} className="min-h-10 rounded-xl bg-fh-orange px-4 text-sm font-bold text-white">
            Export Excel
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-fh-sable">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-fh-sable/40 text-xs uppercase text-fh-ardoise">
              <tr>
                <th className="p-3">Date</th><th className="p-3">Élève</th><th className="p-3">Montant</th>
                <th className="p-3">Statut</th><th className="p-3">Payeur</th><th className="p-3">Référence</th><th className="p-3">Request ID</th>
              </tr>
            </thead>
            <tbody>
              {tx?.resultats.map((t) => (
                <tr key={t.id} className="border-t border-fh-sable">
                  <td className="p-3 whitespace-nowrap">{new Date(t.date).toLocaleString("fr-FR")}</td>
                  <td className="p-3">{t.eleve}<br /><span className="text-xs text-fh-ardoise">{t.telephone}</span></td>
                  <td className="p-3 whitespace-nowrap">{FCFA(t.montant)}</td>
                  <td className="p-3 font-semibold">{t.statut_label}</td>
                  <td className="p-3 text-xs">{t.payeur || "—"}</td>
                  <td className="p-3 font-mono text-xs">{t.reference || "—"}</td>
                  <td className="p-3 font-mono text-xs">{t.request_id}</td>
                </tr>
              ))}
              {tx && tx.resultats.length === 0 && (
                <tr><td colSpan={7} className="p-6 text-center text-fh-ardoise">Aucune transaction.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span>{tx ? `${tx.total} transaction(s)` : ""}</span>
          <span className="flex items-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="min-h-10 rounded-xl border border-fh-sable px-3 disabled:opacity-40">Précédent</button>
            Page {page} / {pages}
            <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="min-h-10 rounded-xl border border-fh-sable px-3 disabled:opacity-40">Suivant</button>
          </span>
        </div>
      </section>
    </div>
  );
}

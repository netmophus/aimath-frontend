# Administration pédagogique : édition à la demande

Page : `app/admin/lecons/[id]/page.tsx`. API : `programme/admin_rubriques_views.py` (réservée au rôle admin).

## Principe
- **Ouverture** : un seul appel `GET /api/admin/lecons/{id}/resume/` (quelques Ko) : titre, statut, droits, tailles des rubriques, catalogue des exercices (titre, difficulté, tailles), vidéos et ressources.
- **Rubrique** : le contenu n'est chargé (`GET …/rubriques/{champ}/`) et l'éditeur monté qu'à la sélection. Un seul éditeur de rubrique existe à la fois.
- **Exercices** : catalogue seul ; l'énoncé et le corrigé d'un exercice (`GET …/exercices/{id}/`) ne sont chargés que dans le tiroir d'édition.
- **Aperçu** : jamais en continu. Onglet « Aperçu » = rendu par blocs (`ApercuProgressif`, `lib/markdownParties.ts#decouperApercu`), un bloc par temps mort du navigateur.
- **Rubriques volumineuses** (> 20 000 caractères et ≥ 3 sections « ## ») et **démonstrations** (≥ 2 sections) : édition section par section ; le découpage est sans perte (`recomposer(decouperParties(t)) === t`).

## Sécurité des modifications
- Chaque lecture renvoie un `etag` ; une écriture avec un etag périmé reçoit **409** et ne modifie rien (le brouillon est conservé, choix : écraser ou recharger).
- Avant chaque écriture, une copie complète de la leçon est ajoutée à `VersionLecon` (opération `admin:…`) — restaurable par `/api/contenu/lecons/{id}/restaurer/`.
- Les brouillons de rubriques vivent dans la page (pas dans l'éditeur) : changer de rubrique ne perd rien ; un point ● signale chaque section modifiée ; `beforeunload` et « Retour » demandent confirmation.
- Une mise à jour des informations (titre, droits, vidéos, ressources) n'envoie que ce qui a changé ; les droits d'accès ne sont jamais envoyés s'ils n'ont pas été modifiés.
- Suppression d'un exercice : action explicite et confirmée, sauvegardée avant ; aucune suppression en masse (l'option « Remplacer les exercices existants » de la génération IA est retirée).

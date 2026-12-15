# GeoAssist API

API REST de suivi des interventions techniques, avec comptes clients et techniciens, sites GeoJSON et recherche par proximité.

## Installation et démarrage

1. Installer Node.js 20 ou plus et MongoDB localement.
2. Installer les dépendances : `npm install`
3. Copier `.env.example` vers `.env`, puis renseigner `MONGODB_URI` et remplacer `JWT_SECRET` par une clé aléatoire.
4. Initialiser les données de démonstration : `npm run seed:demo`
5. Démarrer l’API : `npm run dev` (ou `npm start`)
6. Vérifier le service : `GET http://localhost:3000/`

Le seed crée deux clients, deux techniciens, cinq secteurs, six sites et dix interventions. Le mot de passe de démonstration est `GeoAssistDemo123!` pour les quatre comptes; changez-le avant tout usage hors développement.

Comptes de démonstration :

- `client.atlas@geoassist.local`
- `client.souss@geoassist.local`
- `technicien.agadir@geoassist.local`
- `technicien.inezgane@geoassist.local`

Tous les appels authentifiés utilisent `Authorization: Bearer <token>`. Les tokens sont retournés par `POST /api/auth/login`. Le logout est stateless : le client doit supprimer son token.
Les messages de l’API (succès, validation et erreurs) sont renvoyés en français. Les champs techniques, valeurs de statut et noms de paramètres restent inchangés pour préserver le contrat JSON.

## Endpoints

| Méthode | Route | Accès | Fonction |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Connexion par `emailAddress` et `password` |
| GET | `/api/auth/me` | Authentifié | Profil du compte courant |
| POST | `/api/auth/logout` | Authentifié | Confirmation de logout |
| GET | `/api/secteurs?active=true` | Client | Catalogue des secteurs; filtre `active` facultatif |
| GET | `/api/sites` | Client | Sites du client connecté |
| POST | `/api/sites` | Client | Créer un site |
| PATCH | `/api/sites/:id` | Propriétaire client | Modifier un site |
| GET | `/api/interventions` | Client/technicien | Lister ses signalements ou missions; filtres `status`, `secteur` |
| POST | `/api/interventions` | Client | Signaler une panne sur un de ses sites |
| GET | `/api/interventions/proches?radiusKm=5` | Technicien disponible | Jusqu’à cinq demandes proches |
| GET | `/api/interventions/:id` | Participant | Détail, historique et notes |
| PATCH | `/api/interventions/:id/prise-en-charge` | Technicien | Prendre une demande; body `{ "radiusKm": 5 }` |
| PATCH | `/api/interventions/:id/statut` | Technicien affecté | Body `{ "status": "en_cours" }` puis `{ "status": "terminee" }` |
| POST | `/api/interventions/:id/notes` | Client auteur ou technicien assigné | Body `{ "content": "..." }`, 1 à 1 000 caractères |
| PATCH | `/api/techniciens/me/position` | Technicien | Body `{ "geoPoint": { "type": "Point", "coordinates": [-9.58, 30.42] } }` |
| PATCH | `/api/techniciens/me/disponibilite` | Technicien | Body `{ "disponibilite": true }` |
| GET | `/api/statistiques/secteurs?from=...&to=...` | Client | Totaux, interventions terminées et délai moyen par secteur |

Statuts d’intervention : `a_prendre_en_charge`, `affectee`, `en_cours`, `terminee`. Les coordonnées GeoJSON sont toujours `[longitude, latitude]`. Les sites et secteurs ne peuvent plus être déplacés/modifiés après le premier signalement sur le site.

Exemples de corps de requête :

`POST /api/sites` :

```json
{
  "name": "Atelier",
  "address": "Agadir",
  "secteur": "<secteurId>",
  "location": { "type": "Point", "coordinates": [-9.58, 30.42] }
}
```

`POST /api/interventions` :

```json
{
  "title": "Panne de pompe",
  "description": "La pompe ne démarre plus.",
  "siteId": "<siteId>"
}
```

Les recherches de proximité utilisent `$geoNear` et l’index `2dsphere` des interventions. Les statistiques sont calculées par agrégation MongoDB; le délai moyen est exprimé en minutes et reste `null` s’il n’y a aucune intervention terminée sur la période.

Les coordonnées de démonstration des secteurs sont des centres approximatifs provenant de © OpenStreetMap contributors.

## Tests

Exécuter `npm test`. Les tests unitaires couvrent les services de sites ainsi que la prise en charge, l’éligibilité des techniciens et les transitions invalides des interventions. Ils utilisent des mocks pour éviter de dépendre d’une base MongoDB locale.

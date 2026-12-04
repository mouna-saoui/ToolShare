# MODIFICATIONS — ToolShare Frontend + Backend

## Backend — New Routes

### `src/routes/materiel.routes.js` (NEW)
REST CRUD for `Materiel` model using the real Mongoose model.
- `GET /api/materiels` — ADMIN, GESTIONNAIRE (own store), UTILISATEUR
- `GET /api/materiels/:id` — all authenticated
- `POST /api/materiels` — ADMIN, GESTIONNAIRE
- `PATCH /api/materiels/:id` — ADMIN, GESTIONNAIRE (own store only)
- `PATCH /api/materiels/:id/desactiver` — ADMIN, GESTIONNAIRE (own store only)

### `src/routes/utilisateur.routes.js` (NEW)
Account management for ADMIN only.
- `GET /api/utilisateurs` — list with role/actif/nom filters
- `GET /api/utilisateurs/:id`
- `POST /api/utilisateurs` — create any role with magasin assignment
- `PATCH /api/utilisateurs/:id` — update nom, email, role, magasin, actif

### `src/controllers/installation.controller.js` (FIXED)
- Fixed wrong model imports (`User` → `Utilisateur`, `InstallationState` → `Installation`)
- Fixed field names (`password` → `motDePasse`, `role: 'admin'` → `role: 'ADMIN'`)
- Removed double bcrypt hashing

### `src/app.js` (MODIFIED)
- Mounted `/api/installation`, `/api/materiels`, `/api/utilisateurs`

---

## Frontend — New Files

### API modules
| File | Endpoints used |
|---|---|
| `src/api/magasinApi.js` | GET/POST/PATCH magasins |
| `src/api/materielApi.js` | GET/POST/PATCH materiels |
| `src/api/reservationApi.js` | GET/POST/PATCH reservations + disponibilite |
| `src/api/empruntApi.js` | POST sortie/retour, GET retards/mouvements |
| `src/api/utilisateurApi.js` | GET/POST/PATCH utilisateurs + auth/me + change-password |

### Layouts
| File | Role |
|---|---|
| `src/layouts/AdminLayout.jsx` | Sidebar: Dashboard, Magasins, Matériels, Utilisateurs, Profil |
| `src/layouts/ManagerLayout.jsx` | Sidebar: Dashboard, Matériels, Réservations, Emprunts, Retards, Profil |
| `src/layouts/ClientLayout.jsx` | Sidebar: Dashboard, Magasins, Réservations, Profil |

### Admin pages (`src/pages/admin/`)
| File | Description |
|---|---|
| `AdminDashboard.jsx` | Stats magasins |
| `MagasinsPage.jsx` | CRUD magasins |
| `MaterielsPage.jsx` | CRUD matériels avec filtre par magasin |
| `UtilisateursPage.jsx` | CRUD utilisateurs, activation/désactivation, assignation magasin |

### Manager pages (`src/pages/manager/`)
| File | Description |
|---|---|
| `ManagerDashboard.jsx` | Stats + derniers mouvements |
| `MaterielsPage.jsx` | CRUD matériels du magasin + toggle disponibilité |
| `ReservationsPage.jsx` | Liste + enregistrer sortie |
| `EmpruntsPage.jsx` | Retour BON/ENDOMMAGÉ + mouvements |
| `RetardsPage.jsx` | Emprunts en retard |

### Client pages (`src/pages/client/`)
| File | Description |
|---|---|
| `ClientDashboard.jsx` | Stats réservations + prochaines réservations |
| `MagasinsPage.jsx` | Parcourir magasins actifs |
| `ReservationsPage.jsx` | Créer, consulter, annuler réservations |

### Shared pages (`src/pages/shared/`)
| File | Description |
|---|---|
| `ProfilePage.jsx` | Modifier nom/email + changer mot de passe (tous rôles) |

### Components
| File | Description |
|---|---|
| `src/components/ui/Modal.jsx` | Modal réutilisable |

### Routes
- `src/routes/AppRoutes.jsx` — routes complètes pour admin/manager/client + profil

---

## Tests

### Backend (Jest + Supertest) — 42 tests, 9 suites
| Fichier | Tests |
|---|---|
| `tests/magasin.routes.test.js` | Auth, rôles, création, validation, désactivation |
| `tests/materiel.routes.test.js` | Auth, rôles, validation corps |
| `tests/utilisateur.routes.test.js` | Auth, rôles, validation corps et rôle |
| `tests/emprunt.routes.test.js` | Auth, rôles, validation état retour |
| `tests/emprunt.service.test.js` | Logique métier emprunts |
| `src/routes/reservationRoutes.test.js` | Routes réservations |
| `src/services/reservationService.test.js` | Logique métier réservations |
| `src/repositories/reservationRepository.test.js` | Accès données |
| `src/config/swagger.test.js` | Config Swagger |

### Frontend (Vitest + Testing Library) — 11 tests, 2 suites
| Fichier | Tests |
|---|---|
| `src/test/Login.test.jsx` | Rendu, validation, appel login, erreur serveur |
| `src/test/AppRoutes.test.jsx` | Redirections par rôle, protection des routes |

---

## Comptes disponibles

| Rôle | Email | Mot de passe |
|---|---|---|
| ADMIN | admin@toolshare.com | motdepasse123 |
| GESTIONNAIRE | manager@toolshare.com | gestionnaire123 |
| UTILISATEUR | client@toolshare.com | client123456 |

## Matériel de test
- Nom : Perceuse Bosch Pro
- Référence : PERC-001
- ID : `6b113d1f72a67180d8b5692e`
- Magasin : Magasin Central (`6b10018d1e321d5e09bedb7e`)

## Lancement

```bash
# Backend
cd Backend && docker compose up --build -d

# Frontend
cd Frontend && npm run dev
# → http://localhost:5173

# Tests backend
cd Backend && npm test -- --runInBand

# Tests frontend
cd Frontend && npm test
```

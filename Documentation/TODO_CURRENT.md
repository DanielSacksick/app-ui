# 1) Architecture rapide (MVP)

* **Frontend (/frontend/app-ui)** - 

  * Nouvelle page : `/connectors`
  * Flux : Liste des connecteurs → bouton **“Add Connector”** → modal **Postgres** (host, port, db, user, password/SSL) → **Test** → **Save**.
  * Contexte de chat : dans la barre du chat, **sélecteur de data source** (dropdown). Le `connection_id` choisi est envoyé à l’API d’agent.



* **Backend (app-v4 / API)**

  * Endpoints REST:

    * `POST /api/connectors/test` : teste une URL Postgres (no persist)
    * `POST /api/connectors` : crée un connecteur (métadonnées + secrets chiffrés)
    * `GET /api/connectors` : liste des connecteurs de l’utilisateur
    * `GET /api/connectors/:id` / `DELETE /api/connectors/:id`
  * Invocation agent:

    * `POST /api/agent/run` accepte `connection_id` → résout les **secrets**, instancie un **pool** Postgres **read-only**, exécute.

* **Sécurité / secrets**

  * MVP : chiffrage côté serveur (libsodium/AES-GCM) avant stockage en base.
  * Stockage : table `connector_secrets` (ciphertext + nonce + key_id). Clé dans `.env` (MVP), puis KMS/Vault plus tard.
  * Exécution : jamais renvoyer les secrets au client après création.

* **Rôle read-only**

  * Exiger un **user RO** fourni par le client (MVP). (Plus tard : assistant de création `CREATE ROLE …` si admin).
  * Forcer `default_transaction_read_only=on` à la connexion (param).

---

# 2) Modèle de données (Postgres interne)

```sql
-- Connectors registry
create table connectors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,              -- owner
  kind text not null check (kind in ('postgres')),
  name text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Secrets (encrypted at rest)
create table connector_secrets (
  connector_id uuid primary key references connectors(id) on delete cascade,
  enc_data bytea not null,            -- ciphertext (JSON: host,port,db,user,password,sslmode,options)
  nonce bytea not null,               -- AEAD nonce
  key_id text not null,               -- for rotation later
  created_at timestamptz default now()
);

-- (Optionnel) audit minimal
create table connector_audit (
  id bigserial primary key,
  connector_id uuid not null,
  user_id uuid not null,
  action text not null,               -- 'create'|'test'|'use'|'delete'
  at timestamptz default now()
);
```

JSON secrets attendu (avant chiffrement) :

```json
{
  "host":"db.example.com",
  "port":5432,
  "database":"analytics",
  "user":"readonly",
  "password":"****",
  "sslmode":"require",
  "application_name":"lutece-copilot"
}
```

---

# 3) Endpoints (contrats)

**POST `/api/connectors/test`**

* Body: `{ "kind":"postgres", "config":{...} }`
* Action: tente `SELECT 1;` avec `default_transaction_read_only=on`
* Retour: `{ "ok": true, "latency_ms": 42, "error": null }`

**POST `/api/connectors`**

* Body: `{ "name":"Prod Analytics (RO)", "kind":"postgres", "config":{...} }`
* Action: chiffre `config`, crée `connectors` + `connector_secrets`
* Retour: `{ "id": "...", "name":"...", "kind":"postgres" }`

**GET `/api/connectors`**

* Retour: liste des connecteurs (sans secrets): `[{ id, name, kind, created_at }]`

**POST `/api/agent/run`**

* Body: `{ "message":"Quels sont les schémas dispo ?", "connection_id":"...", "thread_id":"..." }`
* Backend: résout secrets, ouvre pool RO, passe un **handle** au process agent (app-v4) pour exécuter SQL.

---

# 4) Enforcement read-only (MVP)

Au moment d’ouvrir la connexion :

* Paramètres de session :

  * `SET SESSION CHARACTERISTICS AS TRANSACTION READ ONLY;`
  * `SET statement_timeout = '30s';`
  * `SET idle_in_transaction_session_timeout = '5s';`
  * `SET row_security = on;` (si pertinent)
* Optionnel : bloquer par proxy (pgBouncer/pgcat) avec policy RO (phase 2).

---

# 5) Frontend – page `app-ui/connectors`

## Composants

* `ConnectorsPage`
* `ConnectorList` (table + actions)
* `AddConnectorModal(kind="postgres")`
* `TestConnectionBanner` (feedback)
* `DataSourceSelector` (dans la barre du chat)

## UX clés

* Bouton **“+ Add Connector”**
* Modal Postgres :

  * Inputs : Host, Port (5432), Database, User, Password, SSL (on/off), Test button.
  * **Test** → spinner + verdict.
  * **Save** (désactivé tant que le test n’a pas réussi).
* Liste : name, kind, créé le, **Test**, **Delete**.

## Sélecteur dans le chat

* À gauche de l’input (à la Gemini), une icône **database** ouvrant un menu :

  * “No data source” / liste des connecteurs (radio)
  * “Manage connectors…”
* Le choix courant est stocké `chat.session.connection_id`.

---

# 6) Prompts “prêts à coller” pour ton coding agent

### Backend – créer les endpoints + chiffrement

```
Task: Implement multi-connector MVP (postgres only).

1) DB migrations:
   - tables: connectors, connector_secrets, connector_audit (see schema above).
2) Crypto service:
   - Use libsodium/AES-GCM.
   - ENV: SECRET_KEY (32 bytes base64), KEY_ID=v1.
   - Methods: encrypt(json)->{enc_data,nonce,key_id}, decrypt(enc_data,nonce)->json.
3) Endpoints:
   - POST /api/connectors/test: validate payload, attempt SELECT 1 with read-only session settings, return ok/latency/error.
   - POST /api/connectors: encrypt config, insert rows, return {id,name,kind}.
   - GET /api/connectors: return list for current user only.
   - GET/DELETE /api/connectors/:id with user ownership checks.
4) Agent run path:
   - POST /api/agent/run accepts {message, connection_id?}.
   - If connection_id provided: fetch+decrypt secrets, create RO pool, inject into agent runner.
   - Enforce session: read-only, statement_timeout, app_name.
5) Observability:
   - Log connector_audit actions 'test','create','use','delete' with user_id.
6) Security:
   - Never return decrypted secrets to client.
   - Validate SSL if sslmode=require; support custom CA later.
Acceptance:
   - Successful test/save for a valid Postgres RO user.
   - Agent can list schemas via `SELECT schema_name FROM information_schema.schemata`.
```

### Frontend – page “Connectors” + sélecteur dans le chat

```
Task: Add /connectors route and UI.

1) Routing & Nav:
   - Add "Connectors" in sidebar.
   - Route /connectors -> <ConnectorsPage />.

2) ConnectorsPage:
   - Fetch GET /api/connectors on mount.
   - Table: name, kind, createdAt, actions (Test, Delete).
   - Button "+ Add Connector" -> opens <AddConnectorModal kind="postgres" />.

3) AddConnectorModal (postgres):
   - Fields: name, host, port (default 5432), database, user, password, ssl (checkbox).
   - "Test connection" -> POST /api/connectors/test, show inline result.
   - "Save" (disabled until test ok) -> POST /api/connectors, then refresh list + toast.

4) Chat input selector:
   - Inside chat input (left icon), add <DataSourceSelector /> (database icon).
   - Menu lists connectors (radio). Persist selection in chat session state.
   - When sending a message, include `connection_id` in POST /api/agent/run.

5) UX/Styling:
   - Use Tailwind. Compact forms, clear validation states.
   - No secrets shown after save. Password field never echoed.
Acceptance:
   - User can add/test/save a Postgres connector.
   - Selection in chat is visible and used on next agent call.
   - Removing a connector hides it from selector immediately.
```

---

# 7) SQL pour créer un user RO (à fournir aux clients)

```sql
-- À exécuter sur la base cible par un admin
CREATE ROLE lutece_ro LOGIN PASSWORD 'STRONG_PASS';
GRANT CONNECT ON DATABASE target_db TO lutece_ro;
GRANT USAGE ON SCHEMA public TO lutece_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO lutece_ro;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO lutece_ro;
-- (répéter pour d’autres schémas nécessaires)
```

---

# 8) Checklists d’acceptation (rapide)

* [ ] Ajout d’un connecteur Postgres via UI → test OK → save OK.
* [ ] Le connecteur apparaît dans le **DataSourceSelector** du chat.
* [ ] L’agent utilise ce `connection_id` et peut **énumérer les schémas**.
* [ ] Les secrets ne sont jamais renvoyés au client.
* [ ] Logs d’audit présents.

Si tu veux, je te fournis un **snippet React (TSX)** pour `AddConnectorModal` et un **handler FastAPI/Express** type pour `POST /api/connectors/test`.

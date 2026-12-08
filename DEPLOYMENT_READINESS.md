# SUPER VOYAGER — QUANTA 2.0 CLOUD RUN DEPLOYMENT READINESS & ARCHITECTURAL REPORT

This deployment readiness report outlines the controlled deployment configuration, single-instance vs. multi-instance architectural limitations, environment validation, and rollback procedures for **QUANTA 2.0**.

---

### 1. Environment Variables & Server-Side Secrets Verification
- **`GEMINI_API_KEY`**: Present as a server-side secret injected via AI Studio / Cloud Run secrets management. Never exposed to client bundles or logs.
- **`APP_URL`**: Configured to match the Cloud Run service URL (`https://ais-dev-arzt6xmcuxhjqtm2iwr52w-1021369568526.asia-east1.run.app` for dev / `https://ais-pre-arzt6xmcuxhjqtm2iwr52w-1021369568526.asia-east1.run.app` for staging/preview).
- **`TRUST_PROXY`**: Configured to `"linklocal, uniquelocal"` (correct for Cloud Run's ingress proxy topology).
- **Secondary Provider Keys (`SAMBANOVA_API_KEY`, `MISTRAL_API_KEY`, `COHERE_API_KEY`, `OPENROUTER_API_KEY`)**: Treated as optional server-side secrets. If unset, adapters gracefully skip initialization without impairing primary Gemini functionality.

---

### 2. Single-Instance vs. Multi-Instance Architecture & Shared State Limitations
- **Single-Instance Limitation:** In-memory rate limiters, `UpstreamQuotaGuard` cooldowns, and `MultiProviderOrchestrator` health states operate in-memory **per container instance**.
- **Cloud Run Scaling Correction:** Setting `min-instances >= 1` keeps container warm-starts active, but **does not share in-memory state across multiple concurrently running instances**. When Cloud Run scales out to multiple instances under heavy traffic, each instance maintains independent rate-limit windows and failure counts.
- **Future Distributed Coordination:** For strict multi-instance global rate-limiting and shared cooldown synchronization, in-memory maps must be replaced or backed by a shared distributed state store (e.g., **Redis / Google Cloud Memorystore** or **Firestore**).

---

### 3. Secondary Provider Resilience & Mistral Activation (RC3)
- **Mistral AI (`mistral-small-latest`):** The adapter supports dual credential injection:
  1. Environment variable: `MISTRAL_API_KEY`
  2. Cloud Run Secret Manager volume mount: `/etc/secrets/mistral-api-key`
- **Secret Manager Provisioning Requirement:**
  - Project ID: `ais-asia-east1-89c241c9e7bb4db`
  - Enable Secret Manager API: `gcloud services enable secretmanager.googleapis.com`
  - Create secret: `gcloud secrets create mistral-api-key --replication-policy="automatic"`
  - Add version: `gcloud secrets versions add mistral-api-key --data-file=-`
  - Bind accessor IAM: `gcloud secrets add-iam-policy-binding mistral-api-key --member="serviceAccount:..." --role="roles/secretmanager.secretAccessor"`
  - Mount to Cloud Run staging: `--update-secrets=MISTRAL_API_KEY=mistral-api-key:latest` (or volume mount `/etc/secrets/mistral-api-key`)

---

### 4. Rollback Instructions & Revision Identifiers
- **Current Staging Revision:** `super-voyager-v2.0-rc3`
- **Previous Staging Revision (Rollback target):** `super-voyager-v2.0-rc2`
- **Stable Production Revision (Untouched):** `super-voyager-v1.x`
- **Rollback Procedure:** 
  1. Open Google Cloud Console $\rightarrow$ Cloud Run $\rightarrow$ `super-voyager`.
  2. Select **Revisions**.
  3. Choose the previous revision (`super-voyager-v2.0-rc2` for staging, or `super-voyager-v1.x` for production).
  4. Click **Manage Traffic** and route 100% of traffic back to the target revision.

---

### Deployment Readiness Verdict
The application is fully compiled, typechecked, and verified via the 14-point test suite. Revision `super-voyager-v2.0-rc3` is staged with zero production impact. **Awaiting approval before any production promotion.**

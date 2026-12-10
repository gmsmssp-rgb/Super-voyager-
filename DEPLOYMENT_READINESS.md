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

### 3. Secondary Provider Resilience & Mistral Activation (RC4)
- **Runtime Service Account Audited:** `ais-sandbox@ais-asia-east1-89c241c9e7bb4db.iam.gserviceaccount.com` (Project `1021369568526`).
- **Secret Manager Provisioning & IAM Least-Privilege Requirement:**
  - Project ID: `ais-asia-east1-89c241c9e7bb4db`
  - Enable Secret Manager API: `gcloud services enable secretmanager.googleapis.com --project=ais-asia-east1-89c241c9e7bb4db`
  - Create secret: `gcloud secrets create mistral-api-key --replication-policy="automatic" --project=ais-asia-east1-89c241c9e7bb4db`
  - Add version: `echo -n "$MISTRAL_API_KEY" | gcloud secrets versions add mistral-api-key --data-file=- --project=ais-asia-east1-89c241c9e7bb4db`
  - Bind accessor IAM: `gcloud secrets add-iam-policy-binding mistral-api-key --member="serviceAccount:ais-sandbox@ais-asia-east1-89c241c9e7bb4db.iam.gserviceaccount.com" --role="roles/secretmanager.secretAccessor" --project=ais-asia-east1-89c241c9e7bb4db`
  - Mount to Cloud Run staging: `--update-secrets=MISTRAL_API_KEY=mistral-api-key:latest` (or volume mount `/etc/secrets/mistral-api-key`)
- **Dual Secret Ingestion:** The backend dynamically checks `process.env.MISTRAL_API_KEY` and `/etc/secrets/mistral-api-key`, allowing zero-downtime secret rotation without requiring a server reboot.

---

### 4. Rollback Instructions & Revision Identifiers
- **Current Staging Revision:** `super-voyager-v2.0-rc4`
- **Previous Staging Revisions (Rollback targets):** `super-voyager-v2.0-rc3`, `super-voyager-v2.0-rc2`
- **Stable Production Revision (Untouched):** `super-voyager-v1.x`
- **Rollback Procedure:** 
  1. Open Google Cloud Console $\rightarrow$ Cloud Run $\rightarrow$ `super-voyager`.
  2. Select **Revisions**.
  3. Choose the previous revision (`super-voyager-v2.0-rc3` or `super-voyager-v2.0-rc2` for staging, or `super-voyager-v1.x` for production).
  4. Click **Manage Traffic** and route 100% of traffic back to the target revision.

---

### Deployment Readiness Verdict
The application is fully compiled, typechecked, and verified via the 26-point test suite (`orchestrator.test.ts`, `mistral_connectivity.test.ts`, `rc4_resilience.test.ts`). Client production assets contain zero credentials. Revision `super-voyager-v2.0-rc4` is staged with zero production impact. **Awaiting approval before any production promotion.**

# Registry download gateway

GHCR public token and manifest requests have no browser CORS permission. This tiny read-only Cloudflare Worker forwards only publicly accessible, digest-addressed blobs/manifests in `ghcr.io/danilfg/ai-models/`. It does not store weights, use a GitHub access token, or fetch from Hugging Face. It streams data instead of buffering large files. The browser verifies the manifest, provenance, layer and original file checksums and writes GGUF or ZIP64 directly to disk. Desktop Chrome/Edge are required for the save-file API. For ZIP packages, extract before loading the model; a ZIP preserves licenses and original files.

## Maintainer: enable the service

1. Set up a Cloudflare Workers account and a workers.dev subdomain. Review the current [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) and [pricing](https://developers.cloudflare.com/workers/platform/pricing/). The gateway is public, so monitor usage and enforce any required rate limits. No paid plan is enabled by this repository.
2. In GitHub Settings → Secrets and variables → Actions, add `CLOUDFLARE_API_TOKEN` (scoped to the chosen account's Workers deployment) and `CLOUDFLARE_ACCOUNT_ID`. Do not put either in the repository or Pages.
3. Run **Deploy registry download gateway** from GitHub Actions on main, supplying the HTTPS workers.dev origin of the Worker named `ai-models-registry`. The workflow deploys and verifies a real FLUX package manifest plus a small redirected blob, including CORS and SHA-256, before publishing config. If GitHub Pages does not automatically rebuild from an Actions-bot commit, manually trigger a Pages deploy or commit the verified config from your normal account.
4. Test a real complete download in Chrome/Edge, then a multi-file model ZIP. Check extraction and Open WebUI runtime instructions. Only after these tests succeed consider stopping model-file release synchronization. Existing release downloads are retained for unsupported browsers and outages.

Alternative local deployment: from this directory run `npx wrangler@4 login` and `npx wrangler@4 deploy`; from the repository root run `python scripts/probe_registry_gateway.py https://YOUR-WORKER.workers.dev --enable` and commit the generated config. To disable, set `endpoint` to `null` in `docs/registry-download-config.json`. This is the initial safe default.

## Tests

`node tests/test_registry_download.js` covers ZIP64 extraction, original and layer checksum verification, canceled downloads, gateway origin restrictions, and credential-free CDN redirects. `python scripts/probe_registry_gateway.py ENDPOINT` is the live, small-file deployment smoke test, not a full multi-gigabyte download.

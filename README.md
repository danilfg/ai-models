# AI Models Hub

A public catalog and independent GitHub Container Registry (GHCR) mirror of local AI model weights.

**[Browse and filter the catalog](https://danilfg.github.io/ai-models/)** · [Registry snapshots and exact download commands](https://github.com/danilfg/ai-models/releases) · [Packages](https://github.com/danilfg/ai-models/packages) · [Model manifest](models.json) · [License audit for every model](LICENSES.md)

**88 model entries across 18 task categories.** Choose a task: text/reasoning, coding, translation, photo analysis, image generation/editing, video analysis/generation, audio analysis/generation, speech recognition/synthesis, music analysis/generation, browser agents, extraction, semantic search or OCR. Filter by memory, format and publication status. The interface supports English and Russian.

## Download weights

Install [ORAS](https://oras.land/docs/installation/) and the Python client:

```bash
pip install git+https://github.com/danilfg/ai-models.git
ai-models list --ram 16 --task speech_in
ai-models pull whisper-base-multilingual
```

For reproducible downloads, use the exact digest from a release:

```bash
ai-models pull MODEL_ID --version sha256:YOUR_DIGEST
```

The client verifies SHA-256 checksums and reconstructs original files, including large shards and subdirectories. Legacy packages can also be downloaded directly using `oras pull ghcr.io/danilfg/ai-models/MODEL_ID:latest -o ./models/MODEL_ID`. New v2 packages require the client to reconstruct chunks. No model is converted during transfer; GGUF stays GGUF, Safetensors stays Safetensors.

For upstream downloads, each model links to its Hugging Face repository and file list. For full checkpoints use `hf download OWNER/MODEL --local-dir ./MODEL` after installing the Hugging Face CLI. Gated models may require acceptance of the original terms.

## Registry and availability

- **Mirrored:** GHCR manifest digest was verified by the synchronization job. This is not the same as anonymous access.
- **Public access:** unauthenticated registry access was verified separately.
- **Pending / failed:** not yet confirmed, or the latest attempt failed. Failed updates retain any previous verified manifest.
- **Upstream only:** the model's reviewed license or access conditions are incompatible with unattended public mirroring, or require additional owner confirmation. The catalog links to the original source and explains why. No claim is made that these weights are in GHCR.

New GHCR packages may default to private even in a public GitHub repository. The owner can change each eligible package's visibility in its package settings, then rerun the workflow to verify anonymous pulling. Private packages require an authorized `oras login ghcr.io`.

Weights are stored in packages, not Git history. Sync runs on catalog changes, manually, and weekly (Sunday 04:17 UTC). Each model has its own job; errors do not stop other models. The release includes the registry snapshot as machine-readable JSON. Each new format-v2 checkpoint stores original paths, source revision, license and checksums; chunks are bounded to 1 GiB. Updates preserve previous working versions.

## Model licenses and redistribution

Reviewed on **21 December 2026** using upstream model cards and, for the previously unapproved checkpoints, the published license agreements. See [LICENSES.md](LICENSES.md) for all 88 entries, official Hugging Face sources, exact terms, and the redistribution decision for each checkpoint.

| License / decision | Models | GHCR policy |
|---|---:|---|
| Apache 2.0 | 58 | Allowed, subject to upstream notices and license |
| MIT | 10 | Allowed, preserve copyright and license |
| CC BY 4.0 (Magenta RealTime 3) | 1 | Allowed, preserve attribution, full license, and upstream usage terms |
| Qwen Community 1.0 (Qwen3.8 Flash Next) | 1 | Allowed for this mirror under the reviewed terms; custom license is checked against the reviewed revision |
| Remaining models | 18 | Upstream only: gated, territorial, recipient-acceptance, purpose/revenue confirmation or unverified terms |
| **Total** | **88** | **70 eligible for mirroring; 18 upstream only** |

Eligibility is not evidence that a package is already uploaded. See the [live registry snapshot](https://github.com/danilfg/ai-models/releases) and [catalog](https://danilfg.github.io/ai-models/) for actual package status. The licenses apply to the **weights**, not merely the inference code. Commercial use is not universally allowed even when redistribution is permitted.

Important restrictions:

- Qwen3.8 Flash Next requires the original license and copyright. Commercial model-as-a-service and AI work-assistant businesses require a separate license; large products/services have an attribution requirement.
- Devstral 2 has a modified MIT license with a preceding-month consolidated revenue ceiling for the company or employer.
- Tencent HY-MT1.5 excludes the EU, UK and South Korea; a global GHCR mirror is therefore not enabled.
- MusicGen Large, MERT, F5-TTS and SeamlessM4T have CC BY-NC 4.0 terms; AudioLDM 2 has CC BY-NC-SA 4.0. Their noncommercial redistribution rights are documented, but mirroring is not enabled until the owner's noncommercial-purpose confirmation.
- Gated checkpoints remain available through their original publisher access process even when redistribution may otherwise be allowed. An anonymous mirror is not used to circumvent access or recipient-agreement conditions.

The mirror preserves the original license and third-party notices. For Creative Commons weights it additionally ships a source/revision attribution file; custom terms are checked before copying weights. A changed or unknown license declaration, or a changed reviewed custom license text, blocks synchronization rather than silently accepting new terms. A project software license does not relicense upstream checkpoints.

### Русский

Проверено 88 позиций. 70 разрешены к зеркалированию при соблюдении условий, 18 остаются с оригинальными ссылками. В [полном аудите](LICENSES.md) указаны ограничения каждого чекпоинта. Фактическое наличие весов и анонимный доступ проверяются отдельно в каталоге и релизах.

## Memory and runtime

Memory tiers are conservative planning estimates, not measured performance or a guarantee. Dedicated GPU VRAM, system RAM and Apple unified memory are different. Context length, resolution, clip duration, quantization and runtime change usage. Models labeled browser agents need a browser controller and tools; models do not crawl the internet on their own. Some pipelines require additional dependencies or auxiliary checkpoints described on their upstream page.

The catalog and downloader are generated from the same `models.json`. To edit the catalog, update it and run `python scripts/build_catalog.py`. Model weights keep their original upstream licenses; the repository's software license does not override them.

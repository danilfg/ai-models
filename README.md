# AI Models Hub

A public catalog and independent GitHub Container Registry (GHCR) mirror of local AI model weights.

**[Browse and filter the catalog](https://danilfg.github.io/ai-models/)** · [Registry snapshots and exact download commands](https://github.com/danilfg/ai-models/releases) · [Packages](https://github.com/danilfg/ai-models/packages) · [Model manifest](models.json)

Choose a task: text/reasoning, coding, translation, photo analysis, image generation/editing, video analysis/generation, audio analysis/generation, speech recognition/synthesis, music analysis/generation, browser agents, extraction, semantic search or OCR. Filter by memory, format and publication status. The interface supports English and Russian.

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
- **Upstream only:** redistribution terms need review. The catalog does not claim that these weights are in GHCR.

New GHCR packages may default to private even in a public GitHub repository. The owner can change each eligible package's visibility in its package settings, then rerun the workflow to verify anonymous pulling. Private packages require an authorized `oras login ghcr.io`.

Weights are stored in packages, not Git history. Sync runs on catalog changes, manually, and weekly (Sunday 04:17 UTC). Each model has its own job; errors do not stop other models. The release includes the registry snapshot as machine-readable JSON. Each new format-v2 checkpoint stores original paths, source revision, license and checksums; chunks are bounded to 1 GiB. Updates preserve previous working versions.

## Memory and runtime

Memory tiers are conservative planning estimates, not measured performance or a guarantee. Dedicated GPU VRAM, system RAM and Apple unified memory are different. Context length, resolution, clip duration, quantization and runtime change usage. Models labeled browser agents need a browser controller and tools; models do not crawl the internet on their own. Some pipelines require additional dependencies or auxiliary checkpoints described on their upstream page.

The catalog and downloader are generated from the same `models.json`. To edit the catalog, update it and run `python scripts/build_catalog.py`. Model weights keep their original upstream licenses; the repository's software license does not override them.

# Offline test kit for Apple Silicon / Офлайн-комплект для Apple Silicon

Independent redistribution of the **original, untouched** Open WebUI Desktop v0.1.4 signed disk image, with a separate offline runtime and setup script. Not an official release or a modified application. The setup script itself is not Apple-notarized. Do not disable Gatekeeper or remove quarantine. The original signed Desktop is copied as-is, using its original ticket; macOS may still show its normal first-open confirmation.

1. Download the archive from this repository's release and extract it.
2. Quit Open WebUI (Cmd+Q). In Terminal, type `/bin/bash ` (with a final space), drag `install-offline.sh` from the extracted folder into Terminal, press Enter, and confirm.
3. The script checks checksums and the original app signature, installs the embedded packages without a network connection, and creates a separate fresh runtime and data directory. Existing data stay where they were; existing Desktop config.json files get timestamped backups. It does not replace a different installed Desktop version. Restore your backed-up config with Desktop closed if you want to return to your original setup.
4. Open [the catalog](https://danilfg.github.io/ai-models/), choose a compatible GGUF model, and select Download from GitHub when available. Model Downloader is optional and separate. The kit contains no general chat model.
5. Restart Desktop and select your downloaded model. Chat only works after an LLM is available.

The kit includes Python, cached Python wheels, llama.cpp (Apple Metal), the MiniLM embedding model selected safetensors files, faster-whisper-base files, and tokenizer caches. The release JSON reports compressed and installed runtime sizes. Leave at least 8 GB of free storage while extracting/installing (more for chat models). The first release is experimental: service smoke checks run with outbound network denied except loopback. A fresh GUI/Gatekeeper launch on a user's machine still needs validation. No settings changes to macOS security are required by the instructions.

## По-русски

Распакуйте архив, полностью закройте Open WebUI (Cmd+Q). В Терминале напишите `/bin/bash ` (с пробелом), перетащите туда файл `install-offline.sh` и нажмите Enter. Подтвердите установку. Старая конфигурация сохраняется, новая среда и данные создаются отдельно. Затем выберите модель в нашем каталоге и скачайте её с GitHub. Оригинальная подпись приложения сохранена; сам скрипт установки не подписан. Не отключайте Gatekeeper.

## Licenses and source

Desktop is AGPL-3.0 under the upstream [license](https://github.com/open-webui/desktop/blob/v0.1.4/LICENSE); its actual appearance and branding are unchanged. Backend [license](https://github.com/open-webui/open-webui/blob/v0.14.3/LICENSE) retains all upstream terms (including branding). llama.cpp [MIT](https://github.com/ggml-org/llama.cpp/blob/b13598/LICENSE), [Python distribution](https://github.com/astral-sh/python-build-standalone/tree/20260310), Python package licenses and source metadata remain in their original archives and the generated inventory. [MiniLM](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41) Apache-2.0; [faster-whisper base](https://huggingface.co/Systran/faster-whisper-base/tree/ebe41f70d5b6dfa9166e2c581c45c9c0cfc57b66) MIT. Their pinned model cards are included. Upstream Desktop, backend and llama.cpp source archives are published beside the runtime kit. Dependency wheel metadata and embedded notices are retained; see licenses/wheel-inventory.json for exact dependency versions and project source URLs.

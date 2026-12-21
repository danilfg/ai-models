"""Install registry checkpoints into Open WebUI Desktop's existing llama.cpp router.

Open WebUI itself is not modified or redistributed. Only model files are imported.
"""
import json
import os
import pathlib
import shutil
import sys
import tempfile

from . import hash_file
from .playground import DEFAULT_ROOT, MODELS_BY_ID, SHARD, adapter, inventory, prepare, select_weights


def desktop_model_directory():
    """Find an initialized Desktop install, respecting its custom installDir."""
    home = pathlib.Path.home()
    if sys.platform == "darwin":
        base = home / "Library" / "Application Support"
    elif sys.platform == "win32":
        base = pathlib.Path(os.environ.get("APPDATA", home / "AppData" / "Roaming"))
    else:
        base = pathlib.Path(os.environ.get("XDG_CONFIG_HOME", home / ".config"))
    for name in ("open-webui", "Open WebUI"):
        config = base / name / "config.json"
        if config.is_file():
            try:
                directory = json.loads(config.read_text(encoding="utf-8")).get("installDir")
                models = (pathlib.Path(directory).expanduser() if directory else config.parent) / "models"
                if models.is_dir():
                    return models.resolve()
            except (OSError, ValueError, TypeError):
                continue
    return None


def supported(model):
    return model["mirror"] and adapter(model) == "chat"


def router_files(model, paths):
    """Use one main checkpoint group plus projector; never expose optional drafters."""
    weight, projector = select_weights(model, paths)
    match = SHARD.fullmatch(weight.name)
    selected = [weight]
    if match:
        prefix, _, total = match.groups()
        selected = sorted(p for p in paths if p.parent == weight.parent and
                          (m := SHARD.fullmatch(p.name)) and
                          (m.group(1), m.group(3)) == (prefix, total))
    if projector:
        selected.append(projector)
    assert len({p.name for p in selected}) == len(selected)
    return selected


def import_model(model_id, models_dir, cache_dir=DEFAULT_ROOT, report=print):
    """Download from GHCR, verify, then atomically expose the files to Desktop."""
    model = MODELS_BY_ID[model_id]
    if not supported(model):
        raise ValueError("This checkpoint does not use a supported llama.cpp GGUF runtime.")
    root = pathlib.Path(models_dir).expanduser().resolve()
    if not root.is_dir():
        raise ValueError("Choose the existing model folder from Open WebUI Desktop > Settings > Models.")
    cache = pathlib.Path(cache_dir).expanduser().resolve()
    if cache == root or cache.is_relative_to(root):
        raise ValueError("Choose a separate download cache outside the Open WebUI model folder.")
    dest = root / ("ai-models-" + model_id)
    if dest.exists() or dest.is_symlink():
        raise ValueError("This model folder already exists: " + str(dest) +
                         ". Restart Desktop and select it, or remove that folder before re-importing.")
    paths = prepare(model, cache, report)
    selected = router_files(model, paths)
    # Keep the license, attribution, and complete downloaded package in the cache.
    # Also copy upstream notices/documentation alongside the imported checkpoint.
    notices = [p for p in paths if p.suffix.lower() != ".gguf" and
               any(k in p.name.lower() for k in ("license", "notice", "attribution", "readme", "policy", "copying"))]
    report("Importing model into Open WebUI…")
    with tempfile.TemporaryDirectory(prefix=".ai-models-import-", dir=root.parent) as temp:
        stage = pathlib.Path(temp) / "model"
        stage.mkdir()
        for source in selected:
            out = stage / source.name
            try:
                os.link(source, out)
            except OSError:
                shutil.copy2(source, out)
                if hash_file(source) != hash_file(out):
                    raise ValueError("Imported file checksum mismatch: " + source.name)
        for source in notices:
            relative = source.relative_to((cache / model_id).resolve())
            out = stage / relative
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, out)
        if dest.exists() or dest.is_symlink():
            raise ValueError("The destination appeared during import. No files replaced.")
        stage.rename(dest)
    report("Imported. Quit and reopen Open WebUI Desktop, then select the model in chat.")
    return dest


def main():
    """Small graphical downloader; no inference engine or chat UI of our own."""
    import queue
    import threading
    import tkinter as tk
    from tkinter import filedialog, messagebox, ttk
    import webbrowser
    if getattr(sys, "frozen", False):
        # The standalone distribution contains its own ORAS executable.
        os.environ["PATH"] = str(pathlib.Path(sys._MEIPASS)) + os.pathsep + os.environ.get("PATH", "")

    root = tk.Tk()
    root.title("AI Models Hub – Model Downloader")
    root.geometry("780x600")
    root.minsize(630, 460)
    frame = ttk.Frame(root, padding=16)
    frame.pack(fill="both", expand=True)
    ttk.Label(frame, text="AI Models Hub — Model Downloader", font=("TkDefaultFont", 16, "bold")).pack(anchor="w")
    ttk.Label(frame, text="Download registry weights or import compatible GGUF models into Open WebUI Desktop.").pack(anchor="w", pady=(4, 12))
    ttk.Button(frame, text="Download official Open WebUI", command=lambda: webbrowser.open(
        "https://danilfg.github.io/ai-models/openwebui.html")).pack(anchor="w")
    query = tk.StringVar()
    ttk.Label(frame, text="Search by model name or ID").pack(anchor="w", pady=(12, 2))
    ttk.Entry(frame, textvariable=query).pack(fill="x")
    box = tk.Listbox(frame, height=9, exportselection=False)
    box.pack(fill="both", expand=True, pady=6)
    models = sorted(MODELS_BY_ID.values(), key=lambda m: m["name"].lower())
    displayed = []
    detail = tk.StringVar(value="Select a model.")
    ttk.Label(frame, textvariable=detail, wraplength=670).pack(anchor="w", pady=4)
    chosen = tk.StringVar(value=str(desktop_model_directory() or ""))
    row = ttk.Frame(frame)
    row.pack(fill="x", pady=6)
    ttk.Label(row, text="Open WebUI model folder:").pack(side="left")
    ttk.Entry(row, textvariable=chosen).pack(side="left", fill="x", expand=True, padx=6)
    ttk.Button(row, text="Browse", command=lambda: (lambda p: chosen.set(p) if p else None)(
        filedialog.askdirectory(title="Choose the folder shown in Open WebUI Desktop Settings > Models"))).pack(side="right")
    controls = ttk.Frame(frame)
    controls.pack(fill="x", pady=4)
    events = queue.Queue()
    busy = False
    def selected():
        indices = box.curselection()
        return displayed[indices[0]] if indices else None
    def refresh(*_):
        displayed[:] = [m for m in models if query.get().strip().casefold() in
                        (m["id"] + " " + m["name"]).casefold()]
        box.delete(0, "end")
        for m in displayed:
            suffix = "Open WebUI" if supported(m) else "Download only" if m["mirror"] else "Upstream only"
            box.insert("end", f'{m["name"]}   •   {m["format"]}   •   {suffix}')
        update()
    def update(*_):
        m = selected()
        detail.set(f'{m["id"]}  |  {m["memory"]} GB (estimate)  |  {m["runtime"]}' if m else "Select a model.")
        download.configure(state="normal" if m and m["mirror"] and not busy else "disabled")
        install.configure(state="normal" if m and supported(m) and not busy else "disabled")
        upstream.configure(state="normal" if m else "disabled")
    def start(kind):
        nonlocal busy
        m = selected()
        if not m or busy or not m["mirror"]:
            return
        model_dir = chosen.get().strip()
        if kind == "import" and (not model_dir or not pathlib.Path(model_dir).is_dir()):
            messagebox.showwarning("Model folder needed", "First enable llama.cpp in Open WebUI Desktop. In Desktop Settings > Models, open the model folder, then select it here.")
            return
        if not messagebox.askyesno("Download model", "Model weights can be many gigabytes. Continue with " + m["name"] + "?"):
            return
        busy = True
        status.set("Preparing download…")
        update()
        def work():
            try:
                if kind == "import":
                    result = import_model(m["id"], model_dir, report=lambda msg: events.put(("status", msg)))
                    msg = "Imported to " + str(result) + "\nQuit and reopen Open WebUI Desktop, then select the model in a new chat."
                else:
                    prepare(m, DEFAULT_ROOT, lambda msg: events.put(("status", msg)))
                    msg = "Verified download: " + str(DEFAULT_ROOT / m["id"])
                events.put(("done", msg))
            except Exception as error:
                events.put(("error", str(error)))
        threading.Thread(target=work, daemon=True).start()
    download = ttk.Button(controls, text="Download model", command=lambda: start("download"))
    download.pack(side="left")
    install = ttk.Button(controls, text="Download & import into Open WebUI", command=lambda: start("import"))
    install.pack(side="left", padx=8)
    upstream = ttk.Button(controls, text="Hugging Face", command=lambda: webbrowser.open(
        "https://huggingface.co/" + selected()["source"]) if selected() else None)
    upstream.pack(side="left")
    status = tk.StringVar(value="Select a model. Internet is required for downloads.")
    ttk.Label(frame, textvariable=status, wraplength=680).pack(anchor="w", pady=8)
    def poll():
        nonlocal busy
        try:
            while True:
                kind, msg = events.get_nowait()
                status.set(msg)
                if kind != "status":
                    busy = False
                    update()
                    if kind == "error":
                        messagebox.showerror("Download failed", msg)
                    else:
                        messagebox.showinfo("Ready", msg)
        except queue.Empty:
            pass
        root.after(200, poll)
    def close():
        if busy:
            messagebox.showinfo("Download running", "Wait for the current download to finish before closing.")
        else:
            root.destroy()
    root.protocol("WM_DELETE_WINDOW", close)
    query.trace_add("write", refresh)
    box.bind("<<ListboxSelect>>", update)
    refresh()
    poll()
    root.mainloop()


if __name__ == "__main__":
    main()

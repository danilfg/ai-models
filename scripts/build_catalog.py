import argparse
import json
import pathlib
root=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument("--check",action="store_true")
args=p.parse_args()
data=(root/"models.json").read_text()
models=json.loads(data)
tasks=json.loads((root/"docs/tasks.json").read_text())
assert len({m["id"] for m in models})==len(models)
for m in models:
    assert m["memory"]>0 and set(m["tasks"])<=set(tasks) and "/" in m["source"]
    assert isinstance(m["mirror"],bool)
    for field in ("use", "useRu", "examples", "examplesRu", "limitations", "limitationsRu"):
        assert isinstance(m.get(field), str) and m[field].strip(), f"{m['id']}: missing {field}"
    for kind, profile in m.get("memoryProfiles", {}).items():
        assert kind in {"ram", "vram", "unified"} and type(profile["gb"]) is int and profile["gb"] > 0
        assert profile["evidence"] in {"documented", "experimental", "estimate"}
        assert profile["note"] and profile["noteRu"] and profile["source"].startswith("https://")
    assert set(m.get("dependencies", [])) <= {x["id"] for x in models}
tools_data=(root/"tools.json").read_text()
tools=json.loads(tools_data)
assert len({t["id"] for t in tools})==len(tools)
for t in tools:
    assert t["kind"]=="tool" and t["source"].startswith("https://github.com/")
    assert t["category"] in {"editing","production","animation","promo","analysis"} and t["license"]
for path in ["docs/tools.json","ai_models/tools.json"]:
    f=root/path
    if args.check:
        assert f.read_text()==tools_data, path+" is stale"
    else:
        f.write_text(tools_data)
for path in ["docs/models.json","ai_models/models.json"]:
    f=root/path
    if args.check:
        assert f.read_text()==data, path+" is stale"
    else:
        f.write_text(data)
# Keep both README directories in sync with the canonical bilingual metadata.
task_ru = {
    "text": "Текст и рассуждения", "code": "Программирование", "translate": "Переводы",
    "image_in": "Анализ фото", "image_out": "Создание фото", "image_edit": "Редактирование фото",
    "video_in": "Анализ видео", "video_out": "Создание видео", "audio_in": "Анализ аудио",
    "audio_out": "Создание аудио", "speech_in": "Распознавание голоса", "speech_out": "Синтез голоса",
    "music_in": "Анализ музыки", "music_out": "Создание музыки", "web": "Браузер и веб-агенты",
    "scrape": "Парсинг и извлечение данных", "search": "Поиск, эмбеддинги и ранжирование", "ocr": "OCR и документы",
}
begin = "<!-- BEGIN MODEL DIRECTORY -->"
end = "<!-- END MODEL DIRECTORY -->"

meta = json.loads((root/"docs/catalog-meta.json").read_text()).get("models", {})
snapshot = json.loads((root/"docs/status.json").read_text()).get("models", {})
def download_size(m, ru):
    d=meta.get(m["id"], {})
    if d.get("source") != m["source"]:
        return ""
    def format_size(n):
        return f"{n/1e9:.2f} " + ("ГБ" if ru else "GB") if n>=1e9 else f"{n/1e6:.1f} " + ("МБ" if ru else "MB")
    labels=[]
    record=snapshot.get(m["id"], {})
    if m["mirror"] and record.get("public") and d.get("registryRef") == record.get("ref") and type(d.get("registryBytes")) is int:
        labels.append("GitHub " + format_size(d["registryBytes"]))
    if type(d.get("hfDownloadBytes")) is int:
        scope = ("файлы" if ru else "files") if d.get("hfSizeKind")=="selection" else ("весь репозиторий" if ru else "whole repository")
        labels.append("HF " + format_size(d["hfDownloadBytes"]) + f" ({scope})")
    return "; ".join(labels)
def directory(ru):
    title = "## Все модели по основному назначению" if ru else "## All models by primary task"
    intro = ("Каждая модель указана один раз, по основной задаче. В веб-каталоге можно фильтровать по всем поддерживаемым категориям. Память — документированный профиль, оценка или эксперимент, не гарантия запуска."
             if ru else "Each model appears once, under its primary task. The web catalog filters by every supported task. Memory is a documented profile, estimate, or experimental configuration, not a guarantee of inference.")
    lines = [begin, title, "", intro, ""]
    names = {"ram": "RAM", "vram": "VRAM", "unified": "Apple (общая)" if ru else "Apple unified"}
    evidence = {"documented": "док.", "estimate": "оценка", "experimental": "эксп."}
    for key, label in tasks.items():
        items = [m for m in models if m["tasks"][0] == key]
        if not items:
            continue
        lines += ["### " + (task_ru[key] if ru else label), ""]
        for m in items:
            profiles = m.get("memoryProfiles", {})
            if profiles:
                memory = "; ".join(f"{names[k]} {p['gb']} {'ГБ' if ru else 'GB'} ({evidence[p['evidence']] if ru else p['evidence']})" for k,p in profiles.items())
            else:
                memory = f"{m['memory']} " + ("ГБ (общая оценка, тип не подтверждён)" if ru else "GB (general estimate, type unverified)")
            size = download_size(m,ru)
            lines.append(f"- **[{m['name']}](https://huggingface.co/{m['source']})** — {m['format']}; {memory}; {size+'; ' if size else ''}{m['license']}. {m['useRu' if ru else 'use']}")
        lines.append("")
    return "\n".join(lines + [end])

for name, ru in [("README.md", False), ("README.ru.md", True)]:
    path = root / name
    old = path.read_text()
    assert old.count(begin) == old.count(end) == 1, f"{name}: missing directory delimiters"
    before, _, rest = old.partition(begin)
    _, _, after = rest.partition(end)
    generated = before + directory(ru) + after
    if args.check:
        assert old == generated, name + " is stale"
    else:
        path.write_text(generated)

print(f"Validated {len(models)} bilingual models and {len(tools)} tools")

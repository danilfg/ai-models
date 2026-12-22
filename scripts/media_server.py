"""Optional local media backend for Open WebUI. No implicit model downloads.

Install: python -m pip install "diffusers>=0.37" transformers accelerate torch
         fastapi uvicorn pillow scipy sentencepiece protobuf
Run: python scripts/media_server.py MODEL_ID /path/to/checkpoint
The API listens only on loopback; intended for a single local user.
"""
import argparse
import base64
import io
import os
from pathlib import Path
import threading
import time
import uuid

# Force local checkpoint resolution, including tokenizer/encoder files.
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"

MODELS = {
    "z-image-turbo": ("ZImagePipeline", 9, 0.0),
    "qwen-image": ("QwenImagePipeline", 30, 4.0),
    "flux2-klein-4b": ("Flux2KleinPipeline", 4, 1.0),
    "audioldm2": ("AudioLDM2Pipeline", 30, 3.5),
}


def create_app(model_id, checkpoint, device="auto", port=7865):
    import diffusers
    import torch
    from fastapi import FastAPI, HTTPException
    from fastapi.responses import FileResponse
    from pydantic import BaseModel, Field
    checkpoint = Path(checkpoint).resolve(strict=True)
    if not (checkpoint / "model_index.json").is_file():
        raise ValueError("Select the complete Diffusers model directory, not an individual weight file.")
    name, steps, guidance = MODELS[model_id]
    if device == "auto":
        device = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
    dtype = torch.float32 if device == "cpu" else torch.float16 if model_id == "audioldm2" else torch.bfloat16
    pipeline = getattr(diffusers, name).from_pretrained(
        str(checkpoint), local_files_only=True, torch_dtype=dtype, use_safetensors=True,
    )
    pipeline.to(device)
    lock = threading.Lock()
    app = FastAPI(title="AI Models Hub local media", version="1")
    outdir = Path.home() / ".ai-models-media" / "outputs"

    @app.get("/v1/models")
    def list_models():
        return {"object": "list", "data": [{"id": model_id, "object": "model", "owned_by": "local"}]}

    if model_id != "audioldm2":
        class ImageRequest(BaseModel):
            prompt: str = Field(min_length=1, max_length=4000)
            model: str | None = None
            size: str = "512x512"
            n: int = 1
            response_format: str = "b64_json"

        @app.post("/v1/images/generations")
        def generate_image(request: ImageRequest):
            if request.model and request.model != model_id:
                raise HTTPException(400, "Select the loaded media model.")
            try:
                w, h = map(int, request.size.lower().split("x"))
            except ValueError:
                raise HTTPException(400, "Invalid image size")
            if request.n != 1 or any(v < 256 or v > 1536 or v % 32 for v in (w, h)):
                raise HTTPException(400, "Use one image, 256–1536 px per dimension, divisible by 32")
            if request.response_format not in ("b64_json", "url"):
                raise HTTPException(400, "Unsupported response format")
            with lock, torch.inference_mode():
                result = pipeline(prompt=request.prompt, width=w, height=h,
                                  num_inference_steps=steps, guidance_scale=guidance).images[0]
            buffer = io.BytesIO()
            result.save(buffer, format="PNG")
            if request.response_format == "url":
                outdir.mkdir(parents=True, exist_ok=True)
                name = uuid.uuid4().hex+".png"
                (outdir/name).write_bytes(buffer.getvalue())
                data = {"url": f"http://127.0.0.1:{port}/outputs/{name}"}
            else:
                data = {"b64_json": base64.b64encode(buffer.getvalue()).decode("ascii")}
            return {"created": int(time.time()), "data": [data]}
    else:
        class AudioRequest(BaseModel):
            prompt: str = Field(min_length=1, max_length=2000)
            seconds: float = Field(default=10, ge=1, le=30)

        @app.post("/generate_audio", operation_id="generate_audio")
        def generate_audio(request: AudioRequest):
            """Generate an original sound effect or instrumental audio. Return a link to the WAV file."""
            from scipy.io.wavfile import write
            with lock, torch.inference_mode():
                result = pipeline(prompt=request.prompt, audio_length_in_s=request.seconds,
                                  num_inference_steps=steps, guidance_scale=guidance).audios[0]
            outdir.mkdir(parents=True, exist_ok=True)
            filename = uuid.uuid4().hex+".wav"
            write(outdir/filename, int(pipeline.vocoder.config.sampling_rate), result)
            url = f"http://127.0.0.1:{port}/outputs/{filename}"
            return {"download_url": url, "message": f"Audio ready: [Download WAV]({url})"}

    @app.get("/outputs/{filename}", include_in_schema=False)
    def output_file(filename: str):
        import re
        if not re.fullmatch(r"[a-f0-9]{32}\.(wav|png)", filename) or not (outdir/filename).is_file():
            raise HTTPException(404)
        return FileResponse(outdir/filename)

    return app


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", choices=MODELS)
    parser.add_argument("checkpoint")
    parser.add_argument("--device", choices=["auto", "cpu", "cuda", "mps"], default="auto")
    parser.add_argument("--port", type=int, default=7865)
    args = parser.parse_args()
    import uvicorn
    uvicorn.run(create_app(args.model, args.checkpoint, args.device, args.port), host="127.0.0.1", port=args.port)

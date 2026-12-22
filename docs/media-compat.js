"use strict";
(() => {
  // Task-specific routes, not a claim that arbitrary weights load into llama.cpp.
  const routes={
    "stable-diffusion-1.5-fp16":{tasks:["image_out"],route:"comfy-image",label:"ComfyUI",guide:"https://huggingface.co/Comfy-Org/stable-diffusion-1.5"},
    "z-image-turbo":{tasks:["image_out"],route:"image-api",label:"Image API",guide:"https://huggingface.co/Tongyi-MAI/Z-Image-Turbo"},
    "qwen-image":{tasks:["image_out"],route:"image-api",label:"Image API",guide:"https://huggingface.co/Qwen/Qwen-Image"},
    "flux2-klein-4b":{tasks:["image_out"],route:"image-api",label:"Image API",guide:"https://huggingface.co/black-forest-labs/FLUX.2-klein-4B"},
    "qwen-image-edit":{tasks:["image_edit"],route:"comfy-image",label:"ComfyUI",guide:"https://docs.comfy.org/tutorials/image/qwen/qwen-image-edit"},
    "wan2.1-1.3b":{tasks:["video_out"],route:"comfy-video",label:"ComfyUI",guide:"https://github.com/comfyanonymous/ComfyUI_examples/blob/master/wan/README.md"},
    "wan2.2-5b":{tasks:["video_out"],route:"comfy-video",label:"ComfyUI",guide:"https://comfyanonymous.github.io/ComfyUI_examples/wan22/"},
    "wan2.2-14b":{tasks:["video_out"],route:"comfy-video",label:"ComfyUI",guide:"https://comfyanonymous.github.io/ComfyUI_examples/wan22/"},
    "ltx-2":{tasks:["video_out"],route:"comfy-video",label:"ComfyUI",guide:"https://github.com/Lightricks/ComfyUI-LTXVideo"},
    "kokoro-82m":{tasks:["speech_out"],route:"tts",label:"TTS API",guide:"https://github.com/remsky/Kokoro-FastAPI"},
    "chatterbox":{tasks:["speech_out","audio_out"],route:"tts",label:"TTS API",guide:"https://docs.openwebui.com/features/audio/"},
    "audioldm2":{tasks:["audio_out","music_out"],route:"audio-tool",label:"OpenAPI tool",guide:"https://huggingface.co/cvssp/audioldm2"},
    "ace-step-1.5":{tasks:["audio_out","music_out"],route:"music-tool",label:"OpenAPI tool",guide:"https://github.com/ACE-Music/ACE-Step-1.5"},
  };
  function profile(m,task=""){const p=routes[m?.id];return p&&(!task||p.tasks.includes(task))&&p.tasks.some(t=>m.tasks?.includes(t))?p:null}
  const out={profile,routes};
  if(typeof module!=="undefined")module.exports=out;
  if(typeof window!=="undefined")window.MediaCompat=out;
})();

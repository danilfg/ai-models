// Public read-only GHCR gateway. No GitHub credentials or model copies are stored.
const ORIGIN = "https://danilfg.github.io";
const ROOT = "danilfg/ai-models/";
const PATH = /^\/v1\/([a-z0-9][a-z0-9_.-]{0,119})\/(manifests|blobs)\/(sha256:[a-f0-9]{64})$/;
const cors = {"Access-Control-Allow-Origin": ORIGIN, "Vary": "Origin", "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff"};
const answer = (body,status=200,extra={}) => new Response(body,{status,headers:{...cors,...extra}});
export async function handle(request, upstream=fetch) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (origin && origin !== ORIGIN) return answer("Origin not allowed",403);
  if (request.method === "OPTIONS") return answer(null,204,{"Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"});
  if (request.method !== "GET") return answer("Method not allowed",405);
  if (url.pathname === "/health") return answer(JSON.stringify({version:1,registry:"ghcr.io/"+ROOT}),200,{"Content-Type":"application/json"});
  const match = PATH.exec(url.pathname);
  if (!match || url.search) return answer("Not found",404);
  const [,id,kind,digest] = match;
  const repo = ROOT + id;
  try {
    const query = new URLSearchParams({service:"ghcr.io",scope:"repository:"+repo+":pull"});
    const auth = await upstream("https://ghcr.io/token?"+query,{redirect:"error",headers:{Accept:"application/json"}});
    if (!auth.ok) return answer("Public package unavailable",auth.status === 429?429:404);
    const {token} = await auth.json();
    if (typeof token !== "string" || !token) return answer("Public token unavailable",502);
    let response = await upstream("https://ghcr.io/v2/"+repo+"/"+kind+"/"+digest,{
      redirect:"manual",headers:{Authorization:"Bearer "+token,Accept:"application/vnd.oci.image.manifest.v1+json, application/octet-stream","Accept-Encoding":"identity"}
    });
    // GHCR redirects blobs to signed URLs. Never forward the bearer token there.
    if ([301,302,303,307,308].includes(response.status)) {
      const location = new URL(response.headers.get("Location") || "", "https://ghcr.io");
      if (location.protocol !== "https:" || location.username || location.password ||
          !["pkg-containers.githubusercontent.com","ghcr.io"].includes(location.hostname)) return answer("Unexpected registry redirect",502);
      response = await upstream(location.href,{redirect:"error",headers:{"Accept-Encoding":"identity"}});
    }
    if (!response.ok || !response.body) return answer("Registry request failed",response.status===429?429:response.status===404?404:502);
    // Pass the body through without buffering, hashing, or writing to disk.
    const headers = {"Content-Type":kind==="manifests"?"application/json":"application/octet-stream"};
    const len=response.headers.get("Content-Length");
    if (len && /^\d+$/.test(len)) headers["Content-Length"]=len;
    return answer(response.body,200,headers);
  } catch { return answer("Registry temporarily unreachable",502); }
}
export default {fetch(request) { return handle(request); }};

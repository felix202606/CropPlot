import { agentCode } from "../lib/billing";

// One share link for web and app: https://cropplot.com/r/code
// The cookie is what web checkout reads. Phones also try the app scheme.
export async function onRequestGet(context: { request: Request; params: { path?: string | string[] } }) {
  const raw = context.params.path;
  const segment = Array.isArray(raw) ? raw[0] : raw;
  const code = agentCode(segment ?? null);
  const home = new URL("/", context.request.url);
  if (!code) return Response.redirect(home, 302);

  const secure = home.protocol === "https:" ? "; Secure" : "";
  const html = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CropPlot</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f1ea; color: #1c1917; font: 16px/1.5 system-ui, sans-serif; }
  a { color: #3d6b3a; }
</style>
<p>Opening CropPlot… <a href="/pricing/?ref=${code}&amp;offer=agent">Continue on the web</a></p>
<script>
  var code = ${JSON.stringify(code)};
  try {
    localStorage.setItem("cp_ref", code);
    localStorage.setItem("cp_agent_offer", code);
  } catch (e) {}
  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  var pricing = "/pricing/?ref=" + code + "&offer=agent";
  if (!mobile) {
    location.replace(pricing);
  } else {
    var started = Date.now();
    location.href = "cropplot://r/" + code;
    setTimeout(function () {
      if (document.hidden || Date.now() - started > 1600) return;
      location.replace(pricing);
    }, 900);
  }
</script>`;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "set-cookie": `cp_ref=${code}; Max-Age=${60 * 60 * 24 * 90}; Path=/; SameSite=Lax${secure}`,
    },
  });
}

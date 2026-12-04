// Redirect www.cropplot.com to the apex host, keeping the path and query.
// Other hosts return immediately so /api/* functions and static pages stay unchanged.
//
// Note: every path that is not excluded in public/_routes.json still enters this
// function (and counts as a Pages Functions request). The host check is first
// so apex traffic is a cheap next().

const APEX_HOST = "cropplot.com";
const WWW_HOST = "www.cropplot.com";

export async function onRequest(context) {
  const host = (context.request.headers.get("host") || "")
    .split(":")[0]
    .toLowerCase();

  if (host === WWW_HOST) {
    const url = new URL(context.request.url);
    url.hostname = APEX_HOST;
    url.protocol = "https:";
    url.port = "";
    // GET/HEAD use 301 (what search engines expect). Other methods use 308 so a
    // POST to /api/* on www is not turned into a GET by the client.
    const method = context.request.method.toUpperCase();
    const status = method === "GET" || method === "HEAD" ? 301 : 308;
    return new Response(null, {
      status,
      headers: {
        Location: url.toString(),
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return context.next();
}

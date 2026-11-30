// Proxy de los hosts comodín (*.raiz) hacia la función que resuelve landings.
// El modismo lleva el host en cabecera: la función resuelve por `x-forwarded-host`,
// así que el destino debe ser un endpoint de función, no un `?host=` en la raíz.
//
// El origen se puede sobreescribir con EHB_FUNCTION_URL (variable de entorno del
// proyecto en Vercel). Si el origen principal falla (proyecto movido, migrado o
// pausado), se reintenta con el respaldo antes de devolver 502, para que un host
// que hoy no tiene landing siga respondiendo con su página de "en preparación"
// en vez de un error de proxy.
const PRIMARY =
  process.env.EHB_FUNCTION_URL ||
  "https://mkerbzyzkdsfbpnwidgr.supabase.co/functions/v1/serve-landing-by-host";
const FALLBACK = "https://emqnbxuhwsvmbhxdgava.supabase.co/functions/v1/serve-landing-by-host";

export default async function handler(req, res) {
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "")
    .toString()
    .split(":")[0];
  const path = req.url || "/";

  const upstreamHeaders = {
    "x-forwarded-host": host,
    "x-original-host": host,
    "user-agent": req.headers["user-agent"] || "",
    accept: req.headers["accept"] || "text/html",
    "accept-language": req.headers["accept-language"] || "",
    referer: req.headers["referer"] || "",
    "x-vercel-ip-country": req.headers["x-vercel-ip-country"] || "",
    "x-vercel-ip-country-region": req.headers["x-vercel-ip-country-region"] || "",
    "x-vercel-ip-city": req.headers["x-vercel-ip-city"] || "",
  };

  const build = (base) =>
    `${base}?host=${encodeURIComponent(host)}&path=${encodeURIComponent(path)}`;

  const fetchUpstream = async (base) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      return await fetch(build(base), {
        method: req.method,
        headers: upstreamHeaders,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let upstream;
    let lastError;
    for (const base of [PRIMARY, FALLBACK]) {
      try {
        const candidate = await fetchUpstream(base);
        // Un 5xx del origen no es definitivo: se prueba el siguiente destino.
        if (candidate.status >= 500 && base !== FALLBACK) {
          lastError = new Error(`upstream ${candidate.status}`);
          continue;
        }
        upstream = candidate;
        break;
      } catch (e) {
        lastError = e;
      }
    }
    if (!upstream) throw lastError || new Error("no upstream");

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    upstream.headers.forEach((v, k) => {
      const lk = k.toLowerCase();
      if (
        [
          "content-encoding",
          "transfer-encoding",
          "content-length",
          "connection",
          "keep-alive",
          "content-type",
          "x-content-type-options",
          "content-security-policy",
          "x-frame-options",
          "referrer-policy",
        ].includes(lk)
      ) {
        return;
      }
      res.setHeader(k, v);
    });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.end(buf);
  } catch (e) {
    res
      .status(502)
      .send("Proxy error: " + (e && e.message ? e.message : String(e)));
  }
}

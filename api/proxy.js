export default async function handler(req, res) {
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "")
    .toString()
    .split(":")[0];
  const path = req.url || "/";
  const target =
    "https://emqnbxuhwsvmbhxdgava.supabase.co/functions/v1/serve-landing-by-host" +
    "?host=" +
    encodeURIComponent(host) +
    "&path=" +
    encodeURIComponent(path);
  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers: {
        "x-forwarded-host": host,
        "x-original-host": host,
        "user-agent": req.headers["user-agent"] || "",
        accept: req.headers["accept"] || "text/html",
        "accept-language": req.headers["accept-language"] || "",
        referer: req.headers["referer"] || "",
        "x-vercel-ip-country": req.headers["x-vercel-ip-country"] || "",
        "x-vercel-ip-country-region":
          req.headers["x-vercel-ip-country-region"] || "",
        "x-vercel-ip-city": req.headers["x-vercel-ip-city"] || "",
      },
    });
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

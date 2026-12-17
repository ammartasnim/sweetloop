const ESB = process.env.ESB_URL || "http://localhost:8090";

export async function esb(path, opt = {}) {
  const r = await fetch(ESB + path, opt);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(d.error || d.message || "ESB request failed");
    e.data = d;
    throw e;
  }
  return d;
}

export function esbUrl() {
  return ESB;
}

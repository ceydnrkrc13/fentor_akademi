import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("fentor");

  if (req.method === "GET") {
    const data = await store.get("site-data", { type: "json" });
    return Response.json(data || {}, { headers: { "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    const expected = Netlify.env.get("ADMIN_PASSWORD");
    const given = req.headers.get("x-admin-password");
    if (!expected || given !== expected) {
      return new Response("Yetkisiz", { status: 401 });
    }
    let body;
    try { body = await req.json(); } catch { return new Response("Hatalı veri", { status: 400 }); }
    if (!Array.isArray(body.resources) || !Array.isArray(body.schedule)) {
      return new Response("Hatalı veri", { status: 400 });
    }
    await store.setJSON("site-data", { resources: body.resources, schedule: body.schedule });
    return Response.json({ ok: true });
  }

  return new Response("Desteklenmiyor", { status: 405 });
};

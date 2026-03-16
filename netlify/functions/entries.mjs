import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "entries", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const entries = await Promise.all(
      blobs.map(async (blob) => {
        const data = await store.get(blob.key, { type: "json" });
        return { id: blob.key, ...data };
      })
    );
    return Response.json(entries);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const { name, picks } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return Response.json({ error: "Name is required" }, { status: 400 });
    }
    if (!picks || typeof picks !== "object") {
      return Response.json({ error: "Picks are required" }, { status: 400 });
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const entry = {
      name: name.trim(),
      picks,
      submittedAt: new Date().toISOString(),
    };

    await store.setJSON(id, entry);
    return Response.json({ id, ...entry }, { status: 201 });
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config = {
  path: "/.netlify/functions/entries",
};

import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "results", consistency: "strong" });
  const KEY = "master-results";

  if (req.method === "GET") {
    const data = await store.get(KEY, { type: "json" });
    if (!data) {
      return Response.json({ error: "No results published yet" }, { status: 404 });
    }
    return Response.json(data);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const { picks } = body;

    if (!picks || typeof picks !== "object") {
      return Response.json({ error: "Picks are required" }, { status: 400 });
    }

    const results = {
      picks,
      updatedAt: new Date().toISOString(),
    };

    await store.setJSON(KEY, results);
    return Response.json(results);
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config = {
  path: "/.netlify/functions/results",
};

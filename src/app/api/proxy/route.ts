import { NextResponse } from "next/server";

// Proxy route pour contourner les CORS
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL manquante" }, { status: 400 });
  }

  // Sécurité : n'autoriser que certains domaines
  const allowed = [
    "https://www.gutenberg.org",
    "https://gutendex.com",
    "https://openlibrary.org",
    "https://covers.openlibrary.org",
    "https://archive.org",
    "https://www.googleapis.com",
  ];
  const isAllowed = allowed.some(a => url.startsWith(a));
  if (!isAllowed) {
    return NextResponse.json({ error: "URL non autorisée" }, { status: 403 });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s for slow APIs

    const response = await fetch(url, {
      headers: {
        "User-Agent": "BiblioIA/1.0 (https://biblioia.com; biblioia@example.com)",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return NextResponse.json({ error: `Erreur distante: ${response.status}` }, { status: response.status });
    }

    const contentType = response.headers.get("content-type") || "text/plain";

    if (contentType.includes("application/json")) {
      try {
        const json = await response.json();
        return NextResponse.json(json);
      } catch (e) {
        return NextResponse.json({ error: "Invalid JSON from upstream" }, { status: 502 });
      }
    } else {
      // Texte brut (contenu du livre)
      const text = await response.text();
      return new NextResponse(text, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=86400", // Cache 24h
        },
      });
    }
  } catch (error: any) {
    console.error("Proxy error:", error);
    return NextResponse.json({ error: error.message || "Erreur de proxy" }, { status: 500 });
  }
}

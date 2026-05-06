import { NextResponse } from "next/server";

// Proxy route pour contourner les CORS de Gutenberg et Open Library
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL manquante" }, { status: 400 });
  }

  // Sécurité : n'autoriser que Gutenberg et Open Library
  const allowed = [
    "https://www.gutenberg.org",
    "https://gutendex.com",
    "https://openlibrary.org",
    "https://covers.openlibrary.org",
    "https://archive.org",
  ];
  const isAllowed = allowed.some(a => url.startsWith(a));
  if (!isAllowed) {
    return NextResponse.json({ error: "URL non autorisée" }, { status: 403 });
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "BiblioIA/1.0 (https://biblioia.com; biblioia@example.com)",
      },
      // Timeout de 15s
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Erreur distante: ${response.status}` }, { status: response.status });
    }

    const contentType = response.headers.get("content-type") || "text/plain";

    if (contentType.includes("application/json")) {
      const json = await response.json();
      return NextResponse.json(json);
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
    return NextResponse.json({ error: error.message || "Erreur de proxy" }, { status: 500 });
  }
}

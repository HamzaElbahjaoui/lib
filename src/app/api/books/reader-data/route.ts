import { NextResponse } from "next/server";

const CACHE = new Map<string, { data: any; ts: number }>();
const TTL = 3600_000;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 });

  const cached = CACHE.get(id);
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data);

  try {
    // 1. Work metadata — direct call (server-side, no CORS issue)
    const workRes = await fetch(`https://openlibrary.org/works/${id}.json`, {
      headers: { "User-Agent": "BiblioIA/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!workRes.ok) throw new Error("Ouvrage introuvable");
    const work = await workRes.json();

    // 2. Author
    let auteur = "Auteur inconnu";
    if (work.authors?.[0]?.author?.key) {
      try {
        const ar = await fetch(`https://openlibrary.org${work.authors[0].author.key}.json`, {
          headers: { "User-Agent": "BiblioIA/1.0" },
          signal: AbortSignal.timeout(5000),
        });
        if (ar.ok) auteur = (await ar.json()).name || auteur;
      } catch (_) {}
    }

    const cover = work.covers?.[0]
      ? `https://covers.openlibrary.org/b/id/${work.covers[0]}-L.jpg` : null;
    const description = typeof work.description === "string"
      ? work.description : (work.description?.value || "");

    // 3. Editions — find ocaid, pdf, epub
    let ocaid: string | null = null;
    let pdfUrl: string | null = null;
    let epubUrl: string | null = null;

    try {
      const edRes = await fetch(`https://openlibrary.org/works/${id}/editions.json?limit=20`, {
        headers: { "User-Agent": "BiblioIA/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      const edData = await edRes.json();
      for (const ed of (edData.entries || [])) {
        if (!ocaid && ed.ocaid) {
          ocaid = ed.ocaid;
          // Get files from Internet Archive
          try {
            const iaRes = await fetch(`https://archive.org/metadata/${ed.ocaid}`, {
              headers: { "User-Agent": "BiblioIA/1.0" },
              signal: AbortSignal.timeout(8000),
            });
            const iaMeta = await iaRes.json();
            const files: any[] = iaMeta.files || [];
            const pdf = files.find((f: any) => f.name?.endsWith(".pdf"));
            const epub = files.find((f: any) => f.name?.endsWith(".epub"));
            if (pdf) pdfUrl = `https://archive.org/download/${ed.ocaid}/${pdf.name}`;
            if (epub) epubUrl = `https://archive.org/download/${ed.ocaid}/${epub.name}`;
          } catch (_) {}
          if (pdfUrl || epubUrl) break;
        }
      }
    } catch (_) {}

    // 4. Gutenberg text
    let gutenbergTextUrl: string | null = null;
    let gutenbergId: number | null = null;
    let gutenbergPdfUrl: string | null = null;

    try {
      const terms = [
        work.title.split(":")[0].trim().slice(0, 50),
        auteur.split(",")[0].trim().slice(0, 30),
      ];
      for (const term of terms) {
        if (!term || term.length < 3) continue;
        const gRes = await fetch(
          `https://gutendex.com/books/?search=${encodeURIComponent(term)}`,
          { headers: { "User-Agent": "BiblioIA/1.0" }, signal: AbortSignal.timeout(8000) }
        );
        const gData = await gRes.json();
        for (const book of (gData.results || [])) {
          const txt = book.formats["text/plain; charset=utf-8"]
            || book.formats["text/plain; charset=iso-8859-1"]
            || book.formats["text/plain"];
          const gpdf = book.formats["application/pdf"];
          if (txt) { gutenbergTextUrl = txt; gutenbergId = book.id; }
          if (gpdf && !pdfUrl) { gutenbergPdfUrl = gpdf; pdfUrl = gpdf; }
          if (gutenbergTextUrl) break;
        }
        if (gutenbergTextUrl) break;
      }
    } catch (_) {}

    // 5. Determine best mode
    let mode: "scan" | "pdf" | "text" | "none" = "none";
    if (ocaid) mode = "scan";
    else if (pdfUrl && !gutenbergTextUrl) mode = "pdf";
    else if (gutenbergTextUrl) mode = "text";

    const result = {
      id, titre: work.title, auteur, cover, description,
      subjects: work.subjects?.slice(0, 6) || [],
      mode, ocaid, pdfUrl: pdfUrl || gutenbergPdfUrl,
      epubUrl, gutenbergTextUrl, gutenbergId,
    };

    CACHE.set(id, { data: result, ts: Date.now() });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Erreur interne" }, { status: 500 });
  }
}

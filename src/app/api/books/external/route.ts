import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ message: "Veuillez fournir un terme de recherche" }, { status: 400 });
  }

  try {
    // Utilisation de l'API Gutendex pour avoir accès au texte intégral
    const response = await fetch(`https://gutendex.com/books/?search=${encodeURIComponent(query)}`);
    const data = await response.json();

    const books = data.results?.slice(0, 15).map((item: any) => {
      let categorie = "Littérature Classique";
      let classification = "Roman";
      
      if (item.subjects?.some((s: string) => s.toLowerCase().includes("poetry"))) {
        categorie = "Poésie"; classification = "Poèmes";
      } else if (item.subjects?.some((s: string) => s.toLowerCase().includes("history"))) {
        categorie = "Histoire"; classification = "Livre Historique";
      }

      const textUrl = item.formats["text/plain; charset=utf-8"] || item.formats["text/plain; charset=iso-8859-1"] || item.formats["text/plain"];

      return {
        apiId: `gutenberg-${item.id}`,
        titre: item.title,
        auteur: item.authors?.[0]?.name?.replace(/, /g, " ") || "Auteur inconnu",
        coverImage: item.formats["image/jpeg"] || null,
        textUrl: textUrl, // Lien vers le texte intégral
        isExternal: true,
        categorie,
        classification,
        type: "Ebook",
      };
    }).filter((b: any) => b.textUrl) || []; // Ne garder que ceux qui ont un texte !

    return NextResponse.json({ books }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la recherche de livres", error: error.message }, { status: 500 });
  }
}

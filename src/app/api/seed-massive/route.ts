import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Book from "@/models/Book";

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    // On va chercher les 20 livres les plus populaires en français sur Gutendex
    const response = await fetch("https://gutendex.com/books/?sort=popular&languages=fr");
    const data = await response.json();
    
    if (!data.results) {
      return NextResponse.json({ message: "Erreur lors de la récupération depuis Gutendex" }, { status: 500 });
    }

    let count = 0;

    for (const b of data.results) {
      // Vérifier si le livre existe déjà
      const exists = await Book.findOne({ apiId: `gutenberg-${b.id}` });
      
      // Chercher le lien du texte brut et de l'image
      const textUrl = b.formats["text/plain; charset=utf-8"] || b.formats["text/plain; charset=iso-8859-1"] || b.formats["text/plain"];
      const coverImage = b.formats["image/jpeg"];

      // S'il n'y a pas de texte disponible sur Gutenberg, on ignore
      if (!textUrl) continue;

      // Si le livre existe DÉJÀ avec un contenu, on le passe.
      if (exists && exists.contenu && exists.contenu.length > 100) continue;

      try {
        // Télécharger le contenu complet du livre
        const textRes = await fetch(textUrl);
        const textContent = await textRes.text();

        // Extraire une petite description du début du livre
        const description = textContent.substring(0, 500).replace(/\n/g, " ") + "...";
        
        // Déterminer la catégorie en fonction des sujets
        let categorie = "Littérature Classique";
        let classification = "Roman";
        
        if (b.subjects.some((s: string) => s.toLowerCase().includes("poetry"))) {
          categorie = "Poésie";
          classification = "Poèmes";
        } else if (b.subjects.some((s: string) => s.toLowerCase().includes("history"))) {
          categorie = "Histoire";
          classification = "Livre Historique";
        }

        if (exists) {
          // Mettre à jour le livre existant
          exists.contenu = textContent;
          exists.description = exists.description || description;
          await exists.save();
        } else {
          // Créer un nouveau livre
          await Book.create({
            titre: b.title,
            auteur: b.authors[0]?.name?.replace(/, /g, " ") || "Inconnu",
            description: description,
            couverture: coverImage || "",
            stock: 999, // Numérique, donc infini
            isExternal: true,
            apiId: `gutenberg-${b.id}`,
            categorie: categorie,
            classification: classification,
            type: "Ebook",
            contenu: textContent,
          });
        }

        count++;
        // On s'arrête à 5 livres pour éviter les Timeouts (le texte est très lourd à télécharger)
        if (count >= 5) break;
      } catch (err) {
        console.error("Erreur sur le livre", b.title, err);
      }
    }

    return NextResponse.json({ 
      message: `${count} livres (avec leur texte intégral) ont été importés avec succès dans votre base de données !` 
    });

  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Book from "@/models/Book";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const titre = formData.get("titre") as string;
    const auteur = formData.get("auteur") as string;
    const couverture = formData.get("couverture") as string;
    const openLibraryKey = formData.get("openLibraryKey") as string;

    if (!titre || !auteur || !openLibraryKey) {
      return NextResponse.json({ message: "Données manquantes" }, { status: 400 });
    }

    await dbConnect();
    
    // Vérifier si le livre existe déjà
    const existingBook = await Book.findOne({ openLibraryKey });
    
    if (!existingBook) {
      await Book.create({
        titre,
        auteur,
        couverture,
        openLibraryKey,
        categorie: "Général",
        disponible: false, // car il vient d'être réservé
        stock: 0,
      });
    }

    // Rediriger vers la page du livre
    return NextResponse.redirect(new URL(`/books/${openLibraryKey}`, req.url), 303);

  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la réservation", error: error.message }, { status: 500 });
  }
}

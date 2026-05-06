import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Book from "@/models/Book";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// GET : Lister les livres de la collection locale (réservations uniquement)
export async function GET() {
  try {
    await dbConnect();
    const books = await Book.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ books }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

// POST : Ajouter un livre à la collection (Réservé LIBRARIAN / ADMIN)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!session) return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
    if (role !== "LIBRARIAN" && role !== "ADMIN") {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }

    await dbConnect();
    const body = await req.json();

    // Vérifier si ce livre est déjà dans la collection via openLibraryKey
    if (body.openLibraryKey) {
      const existing = await Book.findOne({ openLibraryKey: body.openLibraryKey });
      if (existing) {
        return NextResponse.json({ message: "Ce livre est déjà dans la collection." }, { status: 400 });
      }
    }

    const newBook = await Book.create({
      titre: body.titre,
      auteur: body.auteur,
      couverture: body.couverture || "",
      openLibraryKey: body.openLibraryKey,
      categorie: body.categorie || "Général",
      disponible: body.disponible !== undefined ? body.disponible : true,
      stock: body.stock || 1,
      prix: body.prix || 0,
    });

    return NextResponse.json({ message: "Livre ajouté avec succès", book: newBook }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de l'ajout du livre", error: error.message }, { status: 500 });
  }
}

// PATCH : Modifier la disponibilité ou le stock d'un livre
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { bookId, disponible, stock, prix } = await req.json();
    await dbConnect();

    const update: any = {};
    if (disponible !== undefined) update.disponible = disponible;
    if (stock !== undefined) update.stock = stock;
    if (prix !== undefined) update.prix = prix;

    await Book.findByIdAndUpdate(bookId, update);
    return NextResponse.json({ message: "Livre mis à jour." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la mise à jour", error: error.message }, { status: 500 });
  }
}

// DELETE : Supprimer un livre de la collection
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { bookId } = await req.json();
    await dbConnect();
    await Book.findByIdAndDelete(bookId);
    return NextResponse.json({ message: "Livre retiré de la collection." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la suppression", error: error.message }, { status: 500 });
  }
}

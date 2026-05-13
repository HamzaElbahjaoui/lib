import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Book from "@/models/Book";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// GET : Lister les livres de la collection locale (réservations uniquement)
export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const platformOnly = searchParams.get("platformOnly") === "1";
    const bookId = searchParams.get("bookId");

    if (bookId) {
      const book = await Book.findById(bookId);
      if (!book) {
        return NextResponse.json({ message: "Livre introuvable." }, { status: 404 });
      }
      return NextResponse.json({ book }, { status: 200 });
    }

    const filter: any = {};
    if (platformOnly) {
      filter.$or = [{ isPlatform: true }, { categorie: "Nos livres" }];
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });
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
    
    const wantsPlatformBook = body?.isPlatform === true;
    const format = body?.format;

    if (wantsPlatformBook) {
      if (format !== "PHYSICAL" && format !== "DIGITAL") {
        return NextResponse.json({ message: "Format invalide." }, { status: 400 });
      }
      if (format === "PHYSICAL") {
        const stock = Number(body?.stock);
        if (!Number.isFinite(stock) || stock < 1) {
          return NextResponse.json({ message: "Stock obligatoire pour un livre physique." }, { status: 400 });
        }
      }
    }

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
      description: body.description,
      couverture: body.couverture || "",
      openLibraryKey: body.openLibraryKey || `platform-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      categorie: wantsPlatformBook ? "Nos livres" : (body.categorie || "Général"),
      disponible: body.disponible !== undefined ? body.disponible : true,
      stock: body.stock || 1,
      prix: body.prix || 0,
      fichierNumerique: body.fichierNumerique || null,
      isPlatform: wantsPlatformBook ? true : (body.isPlatform || false),
      format: wantsPlatformBook ? body.format : (body.format || undefined),
    });

        return NextResponse.json({ message: "Livre ajouté avec succès", book: newBook }, { status: 201 });
  } catch (error: any) {
    console.error("[POST /api/books] error:", error);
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

    const { bookId, disponible, stock, prix, description, couverture, fichierNumerique, format } = await req.json();
    await dbConnect();

    const update: any = {};
    if (disponible !== undefined) update.disponible = disponible;
    if (stock !== undefined) update.stock = stock;
    if (prix !== undefined) update.prix = prix;
    if (description !== undefined) update.description = description;
    if (couverture !== undefined) update.couverture = couverture;
    if (fichierNumerique !== undefined) update.fichierNumerique = fichierNumerique;
    if (format !== undefined) update.format = format;

    const updated = await Book.findByIdAndUpdate(bookId, update, { new: true });
    return NextResponse.json({ message: "Livre mis à jour.", book: updated });
  } catch (error: any) {
    console.error("[PATCH /api/books] error:", error);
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

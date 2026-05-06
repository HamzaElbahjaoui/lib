import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Reservation from "@/models/Reservation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// GET : Lister les réservations (utilisateur = ses propres, admin/librarian = toutes)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const userId = (session.user as any)?.id;
    const role = (session.user as any)?.role;

    await dbConnect();

    let reservations;
    if (role === "ADMIN" || role === "LIBRARIAN") {
      // Admin voit tout
      reservations = await Reservation.find({}).sort({ createdAt: -1 });
    } else {
      // Utilisateur voit seulement les siennes
      reservations = await Reservation.find({ userId }).sort({ createdAt: -1 });
    }

    return NextResponse.json({ reservations }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

// POST : Créer une réservation (tout utilisateur connecté)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Vous devez être connecté pour réserver." }, { status: 401 });

    const body = await req.json();
    const { openLibraryKey, titre, auteur, couverture, categorie } = body;

    if (!openLibraryKey || !titre) {
      return NextResponse.json({ message: "Données insuffisantes." }, { status: 400 });
    }

    await dbConnect();
    const userId = (session.user as any)?.id;
    const userEmail = session.user?.email || "";
    const userNom = session.user?.name || "Utilisateur";

    // Vérifier si une réservation existe déjà pour ce livre et cet utilisateur
    const existing = await Reservation.findOne({ userId, openLibraryKey, status: { $in: ["pending", "approved"] } });
    if (existing) {
      return NextResponse.json({ message: "Vous avez déjà réservé cet ouvrage." }, { status: 400 });
    }

    // Chercher si le livre est dans la collection locale pour récupérer le prix
    let prix = 0;
    try {
      const Book = (await import("@/models/Book")).default;
      const localBook = await Book.findOne({ openLibraryKey });
      if (localBook?.prix) prix = localBook.prix;
    } catch (_) {}

    const reservation = await Reservation.create({
      userId,
      userEmail,
      userNom,
      openLibraryKey,
      titre,
      auteur,
      couverture: couverture || "",
      status: "pending",
      categorie: categorie || "Général",
      prix,
    });

    return NextResponse.json({ message: "Réservation effectuée avec succès !", reservation }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la réservation", error: error.message }, { status: 500 });
  }
}

// PATCH : Changer le statut d'une réservation (Admin/Librarian uniquement)
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { reservationId, status } = await req.json();
    await dbConnect();
    await Reservation.findByIdAndUpdate(reservationId, { status });
    return NextResponse.json({ message: "Statut mis à jour." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// DELETE : Annuler une réservation
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const { reservationId } = await req.json();
    const userId = (session.user as any)?.id;
    const role = (session.user as any)?.role;

    await dbConnect();
    const res = await Reservation.findById(reservationId);
    if (!res) return NextResponse.json({ message: "Réservation introuvable." }, { status: 404 });

    // Un utilisateur ne peut annuler que la sienne
    if (role !== "ADMIN" && role !== "LIBRARIAN" && res.userId !== userId) {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }

    await Reservation.findByIdAndDelete(reservationId);
    return NextResponse.json({ message: "Réservation annulée." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Reservation from "@/models/Reservation";
import Notification from "@/models/Notification";
import User from "@/models/User";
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
    const { openLibraryKey, bookId, titre, auteur, couverture, categorie, paymentMethod } = body;

    if ((!openLibraryKey && !bookId) || !titre) {
      return NextResponse.json({ message: "Données insuffisantes." }, { status: 400 });
    }

    if (paymentMethod && paymentMethod !== "CASH" && paymentMethod !== "CARD") {
      return NextResponse.json({ message: "Moyen de paiement invalide." }, { status: 400 });
    }

    await dbConnect();
    const userId = (session.user as any)?.id;
    const userEmail = session.user?.email || "";
    const userNom = session.user?.name || "Utilisateur";

    const now = new Date();

    // Vérifier si une réservation existe déjà pour ce livre et cet utilisateur
    const existingFilter: any = { userId, status: { $in: ["pending", "pending_pickup", "approved", "loaned"] } };
    if (bookId) existingFilter.bookId = bookId;
    else existingFilter.openLibraryKey = openLibraryKey;

    const existing = await Reservation.findOne(existingFilter);
    if (existing) {
      return NextResponse.json({ message: "Vous avez déjà réservé cet ouvrage." }, { status: 400 });
    }

    // PLATFORM book flow (Nos livres) — PHYSICAL ONLY
    if (bookId) {
      const Book = (await import("@/models/Book")).default;

      const picked = await Book.findOneAndUpdate(
        { _id: bookId, isPlatform: true, format: "PHYSICAL", stock: { $gte: 1 } },
        { $inc: { stock: -1 } },
        { new: true }
      );

      if (!picked) {
        return NextResponse.json({ message: "Livre physique indisponible ou introuvable." }, { status: 400 });
      }

      const prix = Number((picked as any).prix || 0);
      const method = paymentMethod || (prix > 0 ? "CASH" : undefined);

      if (prix > 0 && !method) {
        return NextResponse.json({ message: "Choisissez un moyen de paiement (carte ou cash)." }, { status: 400 });
      }

      if (prix > 0 && method === "CARD") {
        return NextResponse.json({ message: "Paiement par carte bientôt disponible." }, { status: 400 });
      }

      const status = prix > 0 ? "pending_pickup" : "pending";
      // Date de retrait pour tous (gratuit = 3 jours, payant = 2 jours)
      const pickupDeadlineAt = new Date(now.getTime() + (prix > 0 ? 2 : 3) * 24 * 60 * 60 * 1000);

      const reservation = await Reservation.create({
        userId,
        userEmail,
        userNom,
        bookId,
        source: "PLATFORM",
        titre: (picked as any).titre,
        auteur: (picked as any).auteur,
        couverture: (picked as any).couverture || "",
        status,
        categorie: "Nos livres",
        format: "PHYSICAL",
        prix,
        isPaid: prix === 0,
        paymentMethod: method,
        pickupDeadlineAt,
      });

      // Notifier ADMIN et LIBRARIAN
      const staff = await User.find({ role: { $in: ["ADMIN", "LIBRARIAN"] } }, { _id: 1 });
      if (staff.length > 0) {
        const notifs = staff.map((s: any) => ({
          userId: String(s._id),
          type: "RESERVATION",
          message: `${userNom} a réservé "${(picked as any).titre}" (${prix > 0 ? "Payant" : "Gratuit"}).`,
          link: `/admin`,
        }));
        await Notification.insertMany(notifs);
      }

      return NextResponse.json({ message: "Réservation effectuée avec succès !", reservation }, { status: 201 });
    }

    // EXTERNAL books cannot be reserved anymore (only platform PHYSICAL)
    return NextResponse.json({ message: "Seuls les livres physiques de la bibliothèque peuvent être réservés." }, { status: 400 });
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

    const update: any = { status };
    if (status === "loaned") {
      const now = new Date();
      update.loanedAt = now;
      update.dueDateAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    }

    await Reservation.findByIdAndUpdate(reservationId, update);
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

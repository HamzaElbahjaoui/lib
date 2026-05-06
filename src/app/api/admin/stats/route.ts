import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Reservation from "@/models/Reservation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    await dbConnect();

    // Statistiques des réservations par catégorie
    const byCat = await Reservation.aggregate([
      { $group: { _id: "$categorie", count: { $sum: 1 }, totalRevenu: { $sum: "$prix" } } },
      { $sort: { count: -1 } },
    ]);

    // Statistiques par statut
    const byStatus = await Reservation.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Top 5 livres les plus réservés
    const topBooks = await Reservation.aggregate([
      { $group: { _id: "$openLibraryKey", titre: { $first: "$titre" }, auteur: { $first: "$auteur" }, couverture: { $first: "$couverture" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Total
    const total = await Reservation.countDocuments();
    const totalRevenu = await Reservation.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, sum: { $sum: "$prix" } } },
    ]);

    return NextResponse.json({
      byCat,
      byStatus,
      topBooks,
      total,
      totalRevenu: totalRevenu[0]?.sum || 0,
    });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

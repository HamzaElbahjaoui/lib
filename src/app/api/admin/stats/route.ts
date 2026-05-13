import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Reservation from "@/models/Reservation";
import ViewLog from "@/models/ViewLog";
import Visitor from "@/models/Visitor";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

function startOfUTCDay(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function startOfUTCMonth(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

function startOfUTCYear(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
}

function startOfUTCWeek(d: Date) {
  const dayStart = startOfUTCDay(d);
  const day = dayStart.getUTCDay();
  const diffToMonday = (day + 6) % 7;
  dayStart.setUTCDate(dayStart.getUTCDate() - diffToMonday);
  return dayStart;
}

async function uniqueVisitorsBetween(start: Date, end: Date) {
  const res = await ViewLog.aggregate([
    { $match: { viewedAt: { $gte: start, $lt: end } } },
    {
      $project: {
        visitor: { $ifNull: ["$userId", "$ip"] },
      },
    },
    { $match: { visitor: { $ne: null } } },
    { $group: { _id: "$visitor" } },
    { $count: "count" },
  ]);
  return res[0]?.count || 0;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    await dbConnect();

    const now = new Date();
    const dayStart = startOfUTCDay(now);
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    const weekStart = startOfUTCWeek(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

    const monthStart = startOfUTCMonth(now);
    const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

    const yearStart = startOfUTCYear(now);
    const yearEnd = new Date(Date.UTC(now.getUTCFullYear() + 1, 0, 1));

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

    // --- Stats Consultations (Option C) ---
    // Total des vues de livres
    const totalViews = await ViewLog.countDocuments();

    const visitorsTotal = await Visitor.countDocuments();

    const visitors = {
      day: await uniqueVisitorsBetween(dayStart, dayEnd),
      week: await uniqueVisitorsBetween(weekStart, weekEnd),
      month: await uniqueVisitorsBetween(monthStart, monthEnd),
      year: await uniqueVisitorsBetween(yearStart, yearEnd),
    };

    // Top 10 livres les plus consultés
    const topConsultedBooks = await ViewLog.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$openLibraryKey", "$bookId"] },
          titre: { $first: "$titre" },
          auteur: { $first: "$auteur" },
          couverture: { $first: "$couverture" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return NextResponse.json({
      byCat,
      byStatus,
      topBooks,
      total,
      totalRevenu: totalRevenu[0]?.sum || 0,
      // Nouvelles métriques
      totalViews,
      visitorsTotal,
      visitors,
      topConsultedBooks,
    });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

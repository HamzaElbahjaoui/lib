import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const userId = (session.user as any)?.id;
    await dbConnect();
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ userId, read: false });
    return NextResponse.json({ notifications, unreadCount }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const userId = (session.user as any)?.id;
    const body = await req.json();
    const { notificationId, markAllRead } = body;

    await dbConnect();

    if (markAllRead) {
      await Notification.updateMany({ userId, read: false }, { read: true });
      return NextResponse.json({ message: "Toutes les notifications sont marquées comme lues." });
    }

    if (!notificationId) {
      return NextResponse.json({ message: "ID requis." }, { status: 400 });
    }

    await Notification.findOneAndUpdate({ _id: notificationId, userId }, { read: true });
    return NextResponse.json({ message: "Notification marquée comme lue." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

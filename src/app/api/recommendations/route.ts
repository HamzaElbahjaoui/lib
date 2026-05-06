import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import Reservation from "@/models/Reservation";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const userId = (session.user as any)?.id;
    await dbConnect();

    const reservations = await Reservation.find({ userId, status: "approved" }).limit(5);
    const titles = reservations.map(r => r.titre).join(", ");
    const apiKey = process.env.AI_API_KEY || "AIzaSyBXU95seA_YwqX5eov-CziO_iJPGCPa5TU";

    const prompt = `Propose 3 classiques de lecture basés sur : ${titles || "littérature"}. Réponds en JSON pur: { "advice": [ { "title": "...", "reason": "..." } ] }.`;

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const resAI = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    const dataAI = await resAI.json();
    let text = dataAI.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    if (text.includes("{") && text.includes("}")) {
      text = text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1);
    }
    
    const advice = JSON.parse(text);
    return NextResponse.json(advice);
  } catch (error: any) {
    return NextResponse.json({
      advice: [
        { title: "Les Misérables", reason: "Un classique incontournable." },
        { title: "Le Petit Prince", reason: "Une merveille universelle." }
      ]
    });
  }
}

import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.AI_API_KEY || "AIzaSyBXU95seA_YwqX5eov-CziO_iJPGCPa5TU";
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message });
  }
}

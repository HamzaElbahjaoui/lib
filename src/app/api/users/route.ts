import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcrypt";

// GET : Lister tous les utilisateurs (ADMIN seulement)
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
  }

  await dbConnect();
  const users = await User.find({}).select("-password -verificationToken").sort({ createdAt: -1 });
  return NextResponse.json({ users });
}

// POST : Créer un bibliothécaire (ADMIN seulement)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
  }

  const { nom, email, password } = await req.json();
  if (!nom || !email || !password) {
    return NextResponse.json({ message: "Tous les champs sont obligatoires." }, { status: 400 });
  }

  await dbConnect();
  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ message: "Cet email est déjà utilisé." }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const librarian = await User.create({
    nom,
    email,
    password: hashedPassword,
    role: "LIBRARIAN",
    isVerified: true,
  });

  return NextResponse.json({ message: "Bibliothécaire créé avec succès.", user: { _id: librarian._id, nom: librarian.nom, email: librarian.email, role: librarian.role } }, { status: 201 });
}

// PATCH : Modifier le rôle d'un utilisateur (ADMIN seulement)
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
  }

  const { userId, role } = await req.json();
  if (!userId || !role) {
    return NextResponse.json({ message: "userId et role requis." }, { status: 400 });
  }

  await dbConnect();
  await User.findByIdAndUpdate(userId, { role });
  return NextResponse.json({ message: "Rôle mis à jour." });
}

// DELETE : Supprimer un utilisateur (ADMIN seulement)
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
  }

  const { userId } = await req.json();
  await dbConnect();
  await User.findByIdAndDelete(userId);
  return NextResponse.json({ message: "Utilisateur supprimé." });
}

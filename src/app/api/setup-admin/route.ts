import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

export async function GET() {
  try {
    await dbConnect();
    
    const adminEmail = "admin@biblio.com";
    
    // Vérifie si un administrateur existe déjà
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      return NextResponse.json({ message: "Le compte administrateur existe déjà." });
    }

    // Crée le premier Administrateur
    const hashedPassword = await bcrypt.hash("Admin123!", 10);
    
    await User.create({
      nom: "Administrateur Général",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
      isVerified: true, // Auto-vérifié
    });

    return NextResponse.json({ 
      message: "Compte Administrateur créé avec succès !",
      credentials: {
        email: adminEmail,
        password: "Admin123!"
      }
    });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la création de l'admin", error: error.message }, { status: 500 });
  }
}

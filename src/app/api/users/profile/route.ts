import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

// GET : Récupérer son profil
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById((session?.user as any)?.id).select("-password -verificationToken");
    
    if (!user) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        photo: user.photo,
        adresse: user.adresse,
        pays: user.pays,
        ville: user.ville,
        dateNaissance: user.dateNaissance,
        bio: user.bio,
        interets: user.interets,
        profession: user.profession,
        niveauAcademique: user.niveauAcademique,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error("GET Profile Error:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

// PUT : Mettre à jour son profil
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    const body = await req.json();
    const {
      nom,
      adresse,
      pays,
      ville,
      dateNaissance,
      bio,
      interets,
      profession,
      niveauAcademique
    } = body;

    // Validation basique
    if (nom && nom.length < 2) {
      return NextResponse.json({ message: "Le nom doit faire au moins 2 caractères" }, { status: 400 });
    }

    if (bio && bio.length > 500) {
      return NextResponse.json({ message: "La bio ne peut pas dépasser 500 caractères" }, { status: 400 });
    }

    await dbConnect();
    
    const updateData: any = {};
    if (nom !== undefined) updateData.nom = nom;
    if (adresse !== undefined) updateData.adresse = adresse;
    if (pays !== undefined) updateData.pays = pays;
    if (ville !== undefined) updateData.ville = ville;
    if (dateNaissance !== undefined) updateData.dateNaissance = new Date(dateNaissance);
    if (bio !== undefined) updateData.bio = bio;
    if (interets !== undefined) updateData.interets = interets;
    if (profession !== undefined) updateData.profession = profession;
    if (niveauAcademique !== undefined) updateData.niveauAcademique = niveauAcademique;

    const user = await User.findByIdAndUpdate(
      (session?.user as any)?.id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password -verificationToken");

    if (!user) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: "Profil mis à jour avec succès",
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        photo: user.photo,
        adresse: user.adresse,
        pays: user.pays,
        ville: user.ville,
        dateNaissance: user.dateNaissance,
        bio: user.bio,
        interets: user.interets,
        profession: user.profession,
        niveauAcademique: user.niveauAcademique,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error("PUT Profile Error:", error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: "Données invalides", errors: error.errors }, { status: 400 });
    }
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

// POST : Upload photo de profil
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('photo') as File;

    if (!file) {
      return NextResponse.json({ message: "Aucun fichier fourni" }, { status: 400 });
    }

    // Validation du fichier
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ message: "Le fichier doit être une image" }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      return NextResponse.json({ message: "L'image ne peut pas dépasser 5MB" }, { status: 400 });
    }

    // Conversion en base64 pour stockage simple
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64}`;

    await dbConnect();
    
    const user = await User.findByIdAndUpdate(
      (session?.user as any)?.id,
      { photo: dataUrl },
      { new: true }
    ).select("-password -verificationToken");

    if (!user) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: "Photo mise à jour avec succès",
      photo: user.photo
    });
  } catch (error: any) {
    console.error("POST Photo Error:", error);
    return NextResponse.json({ message: "Erreur lors de l'upload" }, { status: 500 });
  }
}

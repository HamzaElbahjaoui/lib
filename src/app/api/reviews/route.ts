import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import Review from "@/models/Review";

// GET : Récupérer les avis d'un livre ou d'un utilisateur
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    const bookId = searchParams.get('bookId');
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    await dbConnect();

    if (bookId) {
      // Récupérer les avis d'un livre
      const reviews = await Review.find({ bookId, isVerified: true })
        .populate('userId', 'nom photo')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      const total = await Review.countDocuments({ bookId, isVerified: true });
      const stats = await Review.aggregate([
        { $match: { bookId, isVerified: true } },
        {
          $group: {
            _id: '$bookId',
            averageNote: { $avg: '$note' },
            totalReviews: { $sum: 1 },
            distribution: {
              $push: '$note'
            }
          }
        }
      ]);

      const result = stats[0] || { averageNote: 0, totalReviews: 0 };

      return NextResponse.json({
        success: true,
        reviews,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        stats: {
          averageNote: Math.round(result.averageNote * 100) / 100,
          totalReviews: result.totalReviews,
          distribution: [1, 2, 3, 4, 5].map(stars => ({
            stars,
            count: result.distribution?.filter((n: number) => n === stars).length || 0
          }))
        }
      });
    }

    if (userId && (session?.user as any)?.id === userId) {
      // Récupérer les avis de l'utilisateur connecté
      const reviews = await Review.find({ userId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      const total = await Review.countDocuments({ userId });

      return NextResponse.json({
        success: true,
        reviews,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    }

    return NextResponse.json({ message: "Paramètres invalides" }, { status: 400 });

  } catch (error: any) {
    console.error("GET Reviews Error:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

// POST : Créer un avis
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    const { bookId, note, commentaire, titre, auteur, couverture } = await req.json();

    // Validation
    if (!bookId || !note || !commentaire || !titre || !auteur) {
      return NextResponse.json({ message: "Tous les champs sont requis" }, { status: 400 });
    }

    if (note < 1 || note > 5 || !Number.isInteger(note)) {
      return NextResponse.json({ message: "La note doit être un entier entre 1 et 5" }, { status: 400 });
    }

    if (commentaire.length < 10 || commentaire.length > 1000) {
      return NextResponse.json({ message: "Le commentaire doit faire entre 10 et 1000 caractères" }, { status: 400 });
    }

    await dbConnect();

    // Vérifier si l'utilisateur a déjà donné son avis
    const existingReview = await Review.findOne({ 
      userId: (session?.user as any)?.id, 
      bookId 
    });

    if (existingReview) {
      return NextResponse.json({ message: "Vous avez déjà donné votre avis sur ce livre" }, { status: 400 });
    }

    const review = await Review.create({
      userId: (session?.user as any)?.id,
      bookId,
      note,
      commentaire,
      titre,
      auteur,
      couverture: couverture || null
    });

    // Récupérer l'avis avec les infos utilisateur
    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'nom photo');

    return NextResponse.json({
      success: true,
      message: "Avis créé avec succès",
      review: populatedReview
    }, { status: 201 });

  } catch (error: any) {
    console.error("POST Review Error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ message: "Vous avez déjà donné votre avis sur ce livre" }, { status: 400 });
    }
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

// PUT : Mettre à jour un avis
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    const { reviewId, note, commentaire } = await req.json();

    if (!reviewId || !note || !commentaire) {
      return NextResponse.json({ message: "Tous les champs sont requis" }, { status: 400 });
    }

    if (note < 1 || note > 5 || !Number.isInteger(note)) {
      return NextResponse.json({ message: "La note doit être un entier entre 1 et 5" }, { status: 400 });
    }

    if (commentaire.length < 10 || commentaire.length > 1000) {
      return NextResponse.json({ message: "Le commentaire doit faire entre 10 et 1000 caractères" }, { status: 400 });
    }

    await dbConnect();

    const review = await Review.findOneAndUpdate(
      { _id: reviewId, userId: (session?.user as any)?.id },
      { note, commentaire },
      { new: true, runValidators: true }
    ).populate('userId', 'nom photo');

    if (!review) {
      return NextResponse.json({ message: "Avis non trouvé ou non autorisé" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Avis mis à jour avec succès",
      review
    });

  } catch (error: any) {
    console.error("PUT Review Error:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

// DELETE : Supprimer un avis
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
    }

    const { reviewId } = await req.json();

    if (!reviewId) {
      return NextResponse.json({ message: "ID de l'avis requis" }, { status: 400 });
    }

    await dbConnect();

    const review = await Review.findOneAndDelete({
      _id: reviewId,
      userId: (session?.user as any)?.id
    });

    if (!review) {
      return NextResponse.json({ message: "Avis non trouvé ou non autorisé" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Avis supprimé avec succès"
    });

  } catch (error: any) {
    console.error("DELETE Review Error:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

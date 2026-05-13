import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  bookId: string; // openLibraryKey ou _id pour les livres locaux
  note: number; // 1 à 5
  commentaire: string;
  titre: string; // Titre du livre au moment de l'avis (pour l'historique)
  auteur: string; // Auteur au moment de l'avis
  couverture?: string; // URL de la couverture
  isVerified: boolean; // Avis vérifié (optionnel pour modération)
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema: Schema<IReview> = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'utilisateur est requis"],
    },
    bookId: {
      type: String,
      required: [true, "L'identifiant du livre est requis"],
      index: true,
    },
    note: {
      type: Number,
      required: [true, "La note est requise"],
      min: [1, "La note minimale est 1"],
      max: [5, "La note maximale est 5"],
      validate: {
        validator: Number.isInteger,
        message: "La note doit être un entier",
      },
    },
    commentaire: {
      type: String,
      required: [true, "Le commentaire est requis"],
      minlength: [10, "Le commentaire doit faire au moins 10 caractères"],
      maxlength: [1000, "Le commentaire ne peut pas dépasser 1000 caractères"],
      trim: true,
    },
    titre: {
      type: String,
      required: [true, "Le titre du livre est requis"],
      trim: true,
    },
    auteur: {
      type: String,
      required: [true, "L'auteur du livre est requis"],
      trim: true,
    },
    couverture: {
      type: String,
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: true, // true par défaut, peut être modéré plus tard
    },
  },
  { 
    timestamps: true,
    // Index composite pour éviter les doublons
    index: { userId: 1, bookId: 1 }, 
    unique: true 
  }
);

// Index pour les performances
ReviewSchema.index({ bookId: 1, note: -1 });
ReviewSchema.index({ createdAt: -1 });

// Middleware pour calculer la moyenne des notes après sauvegarde
ReviewSchema.post('save', async function() {
  try {
    // Calculer la nouvelle moyenne pour ce livre
    const stats = await Review.aggregate([
      { $match: { bookId: this.bookId, isVerified: true } },
      {
        $group: {
          _id: '$bookId',
          averageNote: { $avg: '$note' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    // Mettre à jour le livre avec la nouvelle moyenne (si on a un modèle Book local)
    // Pour l'instant, on stocke juste les stats, on pourra les utiliser dans les APIs
    const result = stats[0];
    if (result) {
      // TODO: Mettre à jour le modèle Book quand on l'étendra
      console.log(`Nouvelle moyenne pour ${this.bookId}: ${result.averageNote.toFixed(2)} (${result.totalReviews} avis)`);
    }
  } catch (error) {
    console.error('Erreur lors du calcul de la moyenne:', error);
  }
});

const Review: Model<IReview> = mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;

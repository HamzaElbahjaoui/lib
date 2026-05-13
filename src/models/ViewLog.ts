import mongoose, { Document, Model, Schema } from "mongoose";

export interface IViewLog extends Document {
  bookId: string;
  openLibraryKey?: string;
  titre: string;
  auteur: string;
  couverture?: string;
  userId?: string;
  userEmail?: string;
  userNom?: string;
  viewedAt: Date;
  ip?: string;
  userAgent?: string;
}

const ViewLogSchema: Schema<IViewLog> = new mongoose.Schema(
  {
    bookId: { type: String, required: true, index: true },
    openLibraryKey: { type: String, index: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    userId: { type: String, index: true },
    userEmail: { type: String },
    userNom: { type: String },
    viewedAt: { type: Date, default: Date.now, index: true },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

// Index composé pour optimiser les requêtes de top livres
ViewLogSchema.index({ bookId: 1, viewedAt: -1 });
ViewLogSchema.index({ openLibraryKey: 1, viewedAt: -1 });

export default mongoose.models.ViewLog || mongoose.model<IViewLog>("ViewLog", ViewLogSchema);

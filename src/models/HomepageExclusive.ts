import mongoose, { Document, Schema } from "mongoose";

export interface IHomepageExclusive extends Document {
  bookId: string;
  openLibraryKey?: string;
  titre: string;
  auteur: string;
  couverture?: string;
  categoryLabel: string;
  rating: number;
  order: number;
  isActive: boolean;
  addedBy: string;
  addedAt: Date;
}

const HomepageExclusiveSchema: Schema<IHomepageExclusive> = new mongoose.Schema(
  {
    bookId: { type: String, required: true, index: true },
    openLibraryKey: { type: String, index: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    categoryLabel: { type: String, required: true },
    rating: { type: Number, default: 4.8 },
    order: { type: Number, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    addedBy: { type: String, required: true, ref: "User" },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

HomepageExclusiveSchema.index({ isActive: 1, order: 1 });

export default mongoose.models.HomepageExclusive || mongoose.model<IHomepageExclusive>("HomepageExclusive", HomepageExclusiveSchema);

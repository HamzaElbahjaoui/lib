import mongoose, { Document, Model, Schema } from "mongoose";

export interface IHomepageCarousel extends Document {
  bookId: string;
  openLibraryKey?: string;
  titre: string;
  auteur: string;
  couverture?: string;
  categorie?: string;
  sectionId: string;
  order: number;
  isActive: boolean;
  addedBy: string; // userId
  addedAt: Date;
}

const HomepageCarouselSchema: Schema<IHomepageCarousel> = new mongoose.Schema(
  {
    bookId: { type: String, required: true, index: true },
    openLibraryKey: { type: String, index: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    categorie: { type: String },
    sectionId: { type: String, required: true, index: true },
    order: { type: Number, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    addedBy: { type: String, required: true, ref: "User" },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index composé pour ordonner efficacement
HomepageCarouselSchema.index({ sectionId: 1, isActive: 1, order: 1 });

export default mongoose.models.HomepageCarousel || mongoose.model<IHomepageCarousel>("HomepageCarousel", HomepageCarouselSchema);

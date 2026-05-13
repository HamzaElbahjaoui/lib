import mongoose, { Document, Model, Schema } from "mongoose";

export interface IVisitor extends Document {
  vid: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  visits: number;
}

const VisitorSchema: Schema<IVisitor> = new mongoose.Schema(
  {
    vid: { type: String, required: true, unique: true, index: true },
    firstSeenAt: { type: Date, default: Date.now, index: true },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    visits: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const Visitor: Model<IVisitor> = mongoose.models.Visitor || mongoose.model<IVisitor>("Visitor", VisitorSchema);

export default Visitor;

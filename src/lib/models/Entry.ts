import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const EntrySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    content: { type: String, default: "" },
    gratitudes: { type: [String], default: [] },
  },
  { timestamps: true }
);

EntrySchema.index({ userId: 1, date: 1 }, { unique: true });

export type EntryDoc = InferSchemaType<typeof EntrySchema> & { _id: mongoose.Types.ObjectId };

export const Entry: Model<EntryDoc> =
  (mongoose.models.Entry as Model<EntryDoc>) || mongoose.model<EntryDoc>("Entry", EntrySchema);


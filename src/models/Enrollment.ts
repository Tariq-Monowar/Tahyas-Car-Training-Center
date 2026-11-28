import mongoose, { model, models, Schema } from "mongoose";

/** Issued certificate. `code` is a random unique id (also used in the certificate number). */
export interface ICertificate {
  code: string;
  no: string;          // printed number, e.g. TCTC-2026-7K3QX9
  name: string;        // name as printed on the certificate
  course: string;      // course as printed on the certificate
  line?: string;       // optional custom description line
  issuedAt: Date;
}

export interface IEnrollment {
  name: string;
  phone: string;
  email?: string;
  course: string;
  age?: string;
  gender?: string;
  message?: string;
  status: "pending" | "confirmed" | "cancelled";
  adminNote?: string;
  trainingStart?: Date | null;
  trainingEnd?: Date | null;
  certificate?: ICertificate | null;
  /** Agreed course fee in taka (null = not set yet). Due = fee − discount − paid. */
  fee?: number | null;
  discount?: number;
  /** Total received so far (taka). */
  paid?: number;
  /** Last fee-reminder email (and how many were sent). */
  reminderAt?: Date | null;
  reminderCount?: number;
  source?: string;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    code:     { type: String, required: true },
    no:       { type: String, required: true },
    name:     { type: String, required: true, trim: true },
    course:   { type: String, required: true, trim: true },
    line:     { type: String, trim: true, default: "" },
    issuedAt: { type: Date, required: true },
  },
  { _id: false }
);

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    name:        { type: String, required: true, trim: true },
    phone:       { type: String, required: true, trim: true },
    email:       { type: String, trim: true, default: "" },
    course:      { type: String, required: true },
    age:         { type: String, default: "" },
    gender:      { type: String, default: "" },
    message:     { type: String, default: "" },
    status:      { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
    adminNote:   { type: String, default: "" },
    trainingStart: { type: Date, default: null },
    trainingEnd:   { type: Date, default: null },
    certificate: { type: CertificateSchema, default: null },
    fee:         { type: Number, default: null, min: 0 },
    discount:    { type: Number, default: 0, min: 0 },
    paid:        { type: Number, default: 0, min: 0 },
    reminderAt:  { type: Date, default: null },
    reminderCount: { type: Number, default: 0 },
    source:      { type: String, default: "web" }, // "web" | "admin"
    ip:          { type: String, default: "" },
    userAgent:   { type: String, default: "" },
  },
  { timestamps: true }
);

// Cursor pagination sorts on _id (default index). This one serves the status tab filter.
EnrollmentSchema.index({ status: 1, _id: -1 });
// Public verify page looks certificates up by code.
EnrollmentSchema.index({ "certificate.code": 1 }, { unique: true, partialFilterExpression: { "certificate.code": { $type: "string" } } });

// A model cached from before a schema change would silently drop new fields (fee/discount/paid)
// on save. Rebuild it whenever the cached one is missing a path this schema has.
const cached = models.Enrollment;
if (cached && Object.keys(EnrollmentSchema.paths).some((p) => !cached.schema.path(p))) mongoose.deleteModel("Enrollment");

export const Enrollment = (mongoose.models.Enrollment as mongoose.Model<IEnrollment> | undefined) ?? model<IEnrollment>("Enrollment", EnrollmentSchema);

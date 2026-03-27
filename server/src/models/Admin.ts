import mongoose, { Schema, type Document } from 'mongoose'

export interface IAdmin extends Document {
  name: string
  email: string
  passwordHash: string
  createdAt: Date
}

const AdminSchema = new Schema<IAdmin>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
})

export const Admin = mongoose.model<IAdmin>('Admin', AdminSchema)

import mongoose, { Schema, type Document } from 'mongoose'

export interface IRow {
  rowId: string
  seatCount: number
}

export interface ISection {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: IRow[]
}

export interface IVenueLayout {
  sections: ISection[]
}

export interface IEvent extends Document {
  name: string
  venue: string
  date: string
  time: string
  description: string
  imageUrl: string
  status: 'draft' | 'published' | 'cancelled'
  venueLayout: IVenueLayout
  createdAt: Date
  updatedAt: Date
}

const RowSchema = new Schema<IRow>(
  {
    rowId: { type: String, required: true },
    seatCount: { type: Number, required: true, min: 1 },
  },
  { _id: false },
)

const SectionSchema = new Schema<ISection>(
  {
    sectionId: { type: String, required: true },
    label: { type: String, required: true },
    color: { type: String, required: true },
    pricePerSeat: { type: Number, required: true, min: 0 },
    rows: { type: [RowSchema], required: true },
  },
  { _id: false },
)

const VenueLayoutSchema = new Schema<IVenueLayout>(
  {
    sections: { type: [SectionSchema], required: true },
  },
  { _id: false },
)

const EventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled'],
      default: 'draft',
    },
    venueLayout: { type: VenueLayoutSchema, required: true },
  },
  { timestamps: true },
)

export const Event = mongoose.model<IEvent>('Event', EventSchema)

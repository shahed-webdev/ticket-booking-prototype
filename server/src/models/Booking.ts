import mongoose, { Schema, type Document } from 'mongoose'

export interface IBookedSeat {
  sectionId: string
  rowId: string
  seatNumber: number
}

export interface IBooking extends Document {
  eventId: mongoose.Types.ObjectId
  customerName: string
  customerEmail: string
  customerPhone: string
  seats: IBookedSeat[]
  totalAmount: number
  status: 'confirmed' | 'cancelled'
  bookedAt: Date
}

const BookedSeatSchema = new Schema<IBookedSeat>(
  {
    sectionId: { type: String, required: true },
    rowId: { type: String, required: true },
    seatNumber: { type: Number, required: true },
  },
  { _id: false },
)

const BookingSchema = new Schema<IBooking>({
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  customerName: { type: String, required: true, trim: true },
  customerEmail: { type: String, required: true, trim: true },
  customerPhone: { type: String, default: '' },
  seats: { type: [BookedSeatSchema], required: true },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled'],
    default: 'confirmed',
  },
  bookedAt: { type: Date, default: Date.now },
})

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema)

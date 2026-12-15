export type BookingNotice = {
  reference: string;
  guestName: string;
  email: string;
  phoneE164: string; // digits only, with country code, e.g. 919876543210
  studioName: string;
  studioCode: string;
  locationName: string;
  address: string;
  mapsUrl: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  subtotal: number;
  gst: number;
  total: number;
  paymentId: string;
  paymentProvider: "razorpay" | "mock" | "manual";
  /** Bookings entered in the admin: how the guest paid, e.g. "UPI" or "Pay at check-in". */
  paymentMethod: string | null;
  specialRequests: string;
  heroImage: string;
};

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
  paymentProvider: "razorpay" | "mock";
  specialRequests: string;
  heroImage: string;
};

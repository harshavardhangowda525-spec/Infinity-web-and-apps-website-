export const enquiryStatuses = ["new", "contacted", "call_booked", "quoted", "won", "lost"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];
export const statusNames: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  call_booked: "Call booked",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

export const bookingStatuses = ["booked", "done", "missed", "cancelled"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export const bookingNames: Record<BookingStatus, string> = {
  booked: "Booked",
  done: "Done",
  missed: "Missed",
  cancelled: "Cancelled",
};

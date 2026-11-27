export interface EarningRow {
  id: string;
  professional_id: string;
  booking_id: string;
  gross_amount: number;
  platform_fee: number;
  doctor_payout: number;
  settled: boolean;
  created_at: Date;
  professional_name?: string;
}

export interface Earning {
  id: string;
  professionalId: string;
  professionalName: string;
  bookingId: string;
  grossAmount: number;
  platformFee: number;
  doctorPayout: number;
  settled: boolean;
  createdAt: string;
}

export function rowToEarning(r: EarningRow): Earning {
  return {
    id: r.id,
    professionalId: r.professional_id,
    professionalName: r.professional_name ?? "",
    bookingId: r.booking_id,
    grossAmount: r.gross_amount,
    platformFee: r.platform_fee,
    doctorPayout: r.doctor_payout,
    settled: r.settled,
    createdAt: r.created_at.toISOString(),
  };
}

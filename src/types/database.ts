export interface Horse {
  id: number;
  number: number;
  name: string | null;
  created_at: string;
}

export interface Auction {
  id: number;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface Bid {
  id: number;
  auction_id: number;
  horse_number: number;
  player_1_name: string | null;
  amount_1: number | null;
  player_2_name: string | null;
  amount_2: number | null;
  created_at: string;
  deleted_at: string | null;
}

// Form types
export interface HorseFormData {
  number: number;
  name: string;
}

export interface AuctionFormData {
  name: string;
  is_active: boolean;
}

export interface BidFormData {
  auction_id: number;
  horse_number: number;
  player_1_name?: string;
  amount_1?: number;
  player_2_name?: string;
  amount_2?: number;
}

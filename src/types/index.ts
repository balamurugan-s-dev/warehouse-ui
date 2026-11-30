export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'technician' | 'auditor';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  loaded_at: string;
}

export interface WarehouseLocation {
  id: number;
  label: string;
  row: number;
  column: string;
  is_occupied: boolean;
  is_transfer_point: boolean;
  pallet: Pallet | null;
}

export interface ShuttleStatus {
  identifier: string;
  status: 'idle' | 'moving' | 'error' | 'charging';
  battery_percentage: number;
}

export interface DashboardData {
  current: {
    occupied: number;
    free: number;
    total: number;
  };
  history: Array<{
    date: string;
    occupied: number;
    free: number;
  }>;
}

export interface LoadPalletRequest {
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  destination: string;
}

export interface UnloadPalletRequest {
  location: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  email: string;
  role: string;
}

export interface UpdateUserRequest {
  email?: string;
  role?: string;
}

export interface ResetPasswordRequest {
  password: string;
}

export type UserRole = "ADMIN" | "OWNER" | "FARMER" | "AGRICULTEUR" | "PROPRIETAIRE";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type MachineStatus = "PUBLISHED" | "SUSPENDED" | "PENDING";
export type PaymentMode = "CASH" | "MOBILE_MONEY";
export type PaymentStatus = "DECLARED" | "VERIFIED" | "CONTESTED" | "REFUNDED";
export type ExportType = "stats" | "users" | "machines" | "requests" | "orders" | "payments" | "disputes";

export interface User {
  _id: string;
  id?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  roles?: UserRole[];
  activeRole?: UserRole;
  status?: UserStatus;
  isVerified?: boolean;
  createdAt?: string;
}

export interface Machine {
  _id: string;
  id?: string;
  name: string;
  type?: string;
  description?: string;
  status: MachineStatus;
  owner?: Pick<User, "_id" | "firstName" | "lastName" | "name">;
  ownerName?: string;
  location?: string;
  dailyRate?: number;
  currency?: string;
  inclusions?: {
    driver?: boolean;
    fuel?: boolean;
  };
  additionalFees?: {
    transport?: number;
    operator?: number;
  };
  photos?: string[];
  createdAt?: string;
}

export interface Request {
  _id: string;
  id?: string;
  title?: string;
  description?: string;
  machineType?: string;
  workType?: string;
  location?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  farmer?: Pick<User, "_id" | "firstName" | "lastName" | "name">;
  farmerName?: string;
  quotes?: Quote[];
  createdAt?: string;
}

export interface Quote {
  _id: string;
  id?: string;
  requestId?: string;
  machineName?: string;
  ownerName?: string;
  amount?: number;
  totalAmount?: number;
  dailyRate?: number;
  status: string;
  createdAt?: string;
}

export interface Order {
  _id: string;
  id?: string;
  reference?: string;
  status: string;
  paymentStatus?: string;
  paymentMode?: PaymentMode;
  amount?: number;
  totalAmount?: number;
  farmerName?: string;
  ownerName?: string;
  machineName?: string;
  startDate?: string;
  endDate?: string;
  completedAt?: string;
  completionNotes?: string;
  createdAt?: string;
}

export interface Payment {
  _id: string;
  orderReference?: string;
  amount: number;
  currency?: string;
  mode: PaymentMode;
  status: PaymentStatus;
  reference?: string;
  declaredByName?: string;
  declaredAt?: string;
  createdAt?: string;
}

export interface Dispute {
  _id: string;
  id?: string;
  title?: string;
  subject?: string;
  description?: string;
  status: string;
  orderId?: string | { _id?: string; id?: string; reference?: string };
  orderReference?: string;
  farmerName?: string;
  ownerName?: string;
  createdAt?: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeMachines: number;
  totalOrders: number;
  openDisputes: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
}

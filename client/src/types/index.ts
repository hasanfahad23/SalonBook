export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
  isBlocked: boolean;
  phone?: string;
  createdAt?: string;
}

export type ServiceStatus = 'active' | 'inactive';

export interface Service {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number; // in minutes
  image: string;
  status: ServiceStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid';

export interface Appointment {
  _id: string;
  serviceId: Service;
  customerId: User;
  appointmentDate: string;
  timeSlot: string;
  message?: string;
  servicePrice: number;
  paymentStatus: PaymentStatus;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface Transaction {
  _id: string;
  appointmentId: {
    _id: string;
    appointmentDate: string;
    timeSlot: string;
    servicePrice: number;
    serviceId: {
      serviceName: string;
      category: string;
      image: string;
    };
  };
  customerId: {
    _id: string;
    name: string;
    email: string;
    image: string;
    phone?: string;
  };
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: 'paid' | 'failed';
  createdAt: string;
}

export interface CustomerStats {
  totalRequests: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  paidAppointments: number;
  totalSpent: number;
}

export interface AdminStats {
  totalCustomers: number;
  totalActiveServices: number;
  totalServices: number;
  totalAppointmentRequests: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  totalSuccessfulPayments: number;
  totalRevenue: number;
}

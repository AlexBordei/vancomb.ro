// Core data types for Gas Delivery Management System

export type OrderStatus = 'pending' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';
export type TruckStatus = 'available' | 'in_transit' | 'maintenance' | 'offline';
export type GasType = 'LPG' | 'CNG' | 'LNG' | 'Propane' | 'Butane';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  gasType: GasType;
  quantity: number; // in liters or kg
  status: OrderStatus;
  priority: Priority;
  orderDate: string;
  requestedDeliveryDate: string;
  deliveryDate?: string;
  assignedTruckId?: string;
  assignedDriverId?: string;
  notes?: string;
  totalPrice: number;
}

export interface Truck {
  id: string;
  plateNumber: string;
  model: string;
  capacity: number; // max capacity in liters/kg
  currentLoad: number;
  gasType: GasType;
  status: TruckStatus;
  driverId?: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  currentLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  licenseNumber: string;
  licenseExpiry: string;
  assignedTruckId?: string;
  status: 'active' | 'inactive' | 'on_leave';
  totalDeliveries: number;
  rating: number;
}

export interface Route {
  id: string;
  truckId: string;
  driverId: string;
  orderIds: string[];
  startTime: string;
  estimatedEndTime: string;
  actualEndTime?: string;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  totalDistance: number; // in km
  totalOrders: number;
  completedOrders: number;
  waypoints: Waypoint[];
}

export interface Waypoint {
  orderId: string;
  address: string;
  lat: number;
  lng: number;
  estimatedArrival: string;
  actualArrival?: string;
  sequence: number;
  status: 'pending' | 'arrived' | 'completed' | 'skipped';
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  inTransitOrders: number;
  deliveredToday: number;
  availableTrucks: number;
  activeTrucks: number;
  totalRevenue: number;
  averageDeliveryTime: number; // in minutes
}

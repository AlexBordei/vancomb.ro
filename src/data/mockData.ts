import { Order, Truck, Driver, Route, DashboardStats } from '@/types';

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    customerName: 'Ion Popescu',
    customerPhone: '+40 721 234 567',
    address: 'Str. Mihai Viteazu 45',
    city: 'București',
    gasType: 'LPG',
    quantity: 500,
    status: 'delivered',
    priority: 'medium',
    orderDate: '2025-11-15T09:00:00',
    requestedDeliveryDate: '2025-11-16T14:00:00',
    deliveryDate: '2025-11-16T13:45:00',
    assignedTruckId: 'TRK-001',
    assignedDriverId: 'DRV-001',
    totalPrice: 2500,
    notes: 'Client preferat - livrare prioritară'
  },
  {
    id: 'ORD-002',
    customerName: 'Maria Ionescu',
    customerPhone: '+40 722 345 678',
    address: 'Bd. Unirii 123, Ap. 45',
    city: 'Cluj-Napoca',
    gasType: 'CNG',
    quantity: 750,
    status: 'in_transit',
    priority: 'high',
    orderDate: '2025-11-17T10:30:00',
    requestedDeliveryDate: '2025-11-17T16:00:00',
    assignedTruckId: 'TRK-002',
    assignedDriverId: 'DRV-002',
    totalPrice: 3750,
    notes: 'Livrare urgentă - client corporate'
  },
  {
    id: 'ORD-003',
    customerName: 'Vasile Popa',
    customerPhone: '+40 723 456 789',
    address: 'Str. Independenței 78',
    city: 'Timișoara',
    gasType: 'Propane',
    quantity: 300,
    status: 'assigned',
    priority: 'medium',
    orderDate: '2025-11-17T11:00:00',
    requestedDeliveryDate: '2025-11-18T10:00:00',
    assignedTruckId: 'TRK-003',
    assignedDriverId: 'DRV-003',
    totalPrice: 1200
  },
  {
    id: 'ORD-004',
    customerName: 'Elena Gheorghe',
    customerPhone: '+40 724 567 890',
    address: 'Calea Victoriei 234',
    city: 'București',
    gasType: 'LPG',
    quantity: 1000,
    status: 'pending',
    priority: 'urgent',
    orderDate: '2025-11-17T14:00:00',
    requestedDeliveryDate: '2025-11-17T18:00:00',
    totalPrice: 5000,
    notes: 'Urgent! Restaurant - rămâne fără gaz'
  },
  {
    id: 'ORD-005',
    customerName: 'Andrei Munteanu',
    customerPhone: '+40 725 678 901',
    address: 'Str. Florilor 12',
    city: 'Iași',
    gasType: 'LNG',
    quantity: 2000,
    status: 'pending',
    priority: 'low',
    orderDate: '2025-11-17T15:30:00',
    requestedDeliveryDate: '2025-11-19T09:00:00',
    totalPrice: 12000
  }
];

export const mockTrucks: Truck[] = [
  {
    id: 'TRK-001',
    plateNumber: 'B-123-ABC',
    model: 'Mercedes Actros 2024',
    capacity: 3000,
    currentLoad: 1500,
    gasType: 'LPG',
    status: 'available',
    driverId: 'DRV-001',
    lastMaintenanceDate: '2025-11-01',
    nextMaintenanceDate: '2025-12-01',
    currentLocation: {
      lat: 44.4268,
      lng: 26.1025,
      address: 'București, Sector 1'
    }
  },
  {
    id: 'TRK-002',
    plateNumber: 'CJ-456-XYZ',
    model: 'Volvo FH16 2023',
    capacity: 4000,
    currentLoad: 750,
    gasType: 'CNG',
    status: 'in_transit',
    driverId: 'DRV-002',
    lastMaintenanceDate: '2025-10-15',
    nextMaintenanceDate: '2025-11-25',
    currentLocation: {
      lat: 46.7712,
      lng: 23.6236,
      address: 'Cluj-Napoca'
    }
  },
  {
    id: 'TRK-003',
    plateNumber: 'TM-789-DEF',
    model: 'Scania R450 2024',
    capacity: 3500,
    currentLoad: 300,
    gasType: 'Propane',
    status: 'available',
    driverId: 'DRV-003',
    lastMaintenanceDate: '2025-11-10',
    nextMaintenanceDate: '2025-12-10',
    currentLocation: {
      lat: 45.7489,
      lng: 21.2087,
      address: 'Timișoara'
    }
  },
  {
    id: 'TRK-004',
    plateNumber: 'B-321-GHI',
    model: 'MAN TGX 2022',
    capacity: 2500,
    currentLoad: 0,
    gasType: 'LPG',
    status: 'maintenance',
    lastMaintenanceDate: '2025-11-17',
    nextMaintenanceDate: '2025-12-17',
    currentLocation: {
      lat: 44.4268,
      lng: 26.1025,
      address: 'București - Service'
    }
  }
];

export const mockDrivers: Driver[] = [
  {
    id: 'DRV-001',
    name: 'Gheorghe Ionescu',
    phone: '+40 731 111 222',
    email: 'gheorghe.i@gasdelivery.ro',
    licenseNumber: 'ABC123456',
    licenseExpiry: '2027-06-15',
    assignedTruckId: 'TRK-001',
    status: 'active',
    totalDeliveries: 1247,
    rating: 4.8
  },
  {
    id: 'DRV-002',
    name: 'Mihai Popescu',
    phone: '+40 732 222 333',
    email: 'mihai.p@gasdelivery.ro',
    licenseNumber: 'DEF789012',
    licenseExpiry: '2026-03-20',
    assignedTruckId: 'TRK-002',
    status: 'active',
    totalDeliveries: 892,
    rating: 4.9
  },
  {
    id: 'DRV-003',
    name: 'Adrian Dumitrescu',
    phone: '+40 733 333 444',
    email: 'adrian.d@gasdelivery.ro',
    licenseNumber: 'GHI345678',
    licenseExpiry: '2028-01-10',
    assignedTruckId: 'TRK-003',
    status: 'active',
    totalDeliveries: 654,
    rating: 4.7
  }
];

export const mockRoutes: Route[] = [
  {
    id: 'RTE-001',
    truckId: 'TRK-002',
    driverId: 'DRV-002',
    orderIds: ['ORD-002'],
    startTime: '2025-11-17T12:00:00',
    estimatedEndTime: '2025-11-17T16:30:00',
    status: 'active',
    totalDistance: 85,
    totalOrders: 1,
    completedOrders: 0,
    waypoints: [
      {
        orderId: 'ORD-002',
        address: 'Bd. Unirii 123, Cluj-Napoca',
        lat: 46.7712,
        lng: 23.6236,
        estimatedArrival: '2025-11-17T16:00:00',
        sequence: 1,
        status: 'pending'
      }
    ]
  }
];

export const mockDashboardStats: DashboardStats = {
  totalOrders: 5,
  pendingOrders: 2,
  inTransitOrders: 1,
  deliveredToday: 1,
  availableTrucks: 2,
  activeTrucks: 1,
  totalRevenue: 24450,
  averageDeliveryTime: 145
};

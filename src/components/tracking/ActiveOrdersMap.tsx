'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Fix pentru iconițele marker din Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ActiveOrder {
  id: string;
  driverId: string;
  driverName: string;
  vehicleId: string;
  vehiclePlate: string;
  status: string;
  startLocation: [number, number];
  destinationLocation: [number, number];
  currentLocation: [number, number];
  route: [number, number][];
  customerName: string;
  deliveryAddress: string;
  startedAt: Date;
  estimatedArrival?: Date;
}

interface ActiveOrdersMapProps {
  orderId?: string; // Dacă e specificat, focus pe o comandă anume
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export default function ActiveOrdersMap({
  orderId,
  autoRefresh = true,
  refreshInterval = 30000,
}: ActiveOrdersMapProps) {
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(orderId || null);

  // Centrul hărții (București)
  const defaultCenter: [number, number] = [44.4268, 26.1025];
  const [mapCenter, setMapCenter] = useState<[number, number]>(defaultCenter);
  const [mapZoom, setMapZoom] = useState(12);

  // Încarcă comenzile active
  const loadActiveOrders = async () => {
    try {
      setIsLoading(true);
      // TODO: Replace cu API call real
      // const response = await fetch('/api/orders/active');
      // const data = await response.json();

      // Mock data pentru demonstrație
      const mockOrders: ActiveOrder[] = [
        {
          id: 'order-1',
          driverId: 'driver-1',
          driverName: 'Ion Popescu',
          vehicleId: 'vehicle-1',
          vehiclePlate: 'B-123-ABC',
          status: 'IN_PROGRESS',
          startLocation: [44.4268, 26.1025], // București centru
          destinationLocation: [44.4501, 26.0890], // Pipera
          currentLocation: [44.4380, 26.0950], // Pe drum
          route: [
            [44.4268, 26.1025],
            [44.4300, 26.1000],
            [44.4350, 26.0975],
            [44.4380, 26.0950],
            [44.4420, 26.0920],
            [44.4501, 26.0890],
          ],
          customerName: 'Maria Ionescu',
          deliveryAddress: 'Bd. Pipera 42, București',
          startedAt: new Date(Date.now() - 15 * 60000), // Început acum 15 min
          estimatedArrival: new Date(Date.now() + 10 * 60000), // ETA în 10 min
        },
        {
          id: 'order-2',
          driverId: 'driver-2',
          driverName: 'Vasile Gheorghe',
          vehicleId: 'vehicle-2',
          vehiclePlate: 'B-456-DEF',
          status: 'IN_PROGRESS',
          startLocation: [44.4200, 26.1200],
          destinationLocation: [44.4000, 26.1400],
          currentLocation: [44.4100, 26.1300],
          route: [
            [44.4200, 26.1200],
            [44.4150, 26.1250],
            [44.4100, 26.1300],
            [44.4050, 26.1350],
            [44.4000, 26.1400],
          ],
          customerName: 'Alex Dumitrescu',
          deliveryAddress: 'Str. Vitan 123, București',
          startedAt: new Date(Date.now() - 8 * 60000),
          estimatedArrival: new Date(Date.now() + 15 * 60000),
        },
      ];

      const filteredOrders = orderId
        ? mockOrders.filter(o => o.id === orderId)
        : mockOrders;

      setActiveOrders(filteredOrders);

      // Dacă e specificată o comandă, centrează harta pe ea
      if (orderId && filteredOrders.length > 0) {
        const order = filteredOrders[0];
        setMapCenter(order.currentLocation);
        setMapZoom(14);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error loading active orders:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadActiveOrders();

    if (autoRefresh) {
      const interval = setInterval(loadActiveOrders, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [orderId, autoRefresh, refreshInterval]);

  // Iconițe custom pentru markere
  const createIcon = (color: string, label: string) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 40px;
          height: 40px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <span style="
            transform: rotate(45deg);
            color: white;
            font-weight: bold;
            font-size: 16px;
          ">${label}</span>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -40],
    });
  };

  const truckIcon = createIcon('#3b82f6', '🚚');
  const startIcon = createIcon('#22c55e', 'S');
  const endIcon = createIcon('#ef4444', 'E');

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateDuration = (start: Date) => {
    const diff = Date.now() - new Date(start).getTime();
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min`;
  };

  if (isLoading) {
    return (
      <div className="h-[600px] flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Se încarcă harta...</p>
        </div>
      </div>
    );
  }

  if (activeOrders.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold mb-2">Nu există comenzi active</h3>
          <p className="text-gray-600">
            Nicio comandă nu este în curs de livrare în acest moment.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Lista comenzilor active */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeOrders.map((order) => (
          <Card
            key={order.id}
            className={`cursor-pointer transition-all ${
              selectedOrder === order.id
                ? 'ring-2 ring-blue-500 shadow-lg'
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedOrder(order.id)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>{order.driverName}</span>
                <Badge variant="secondary">{order.vehiclePlate}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <p className="font-medium">{order.customerName}</p>
                <p className="text-gray-600 text-xs truncate">{order.deliveryAddress}</p>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">
                  Început: {formatTime(order.startedAt)}
                </span>
                {order.estimatedArrival && (
                  <span className="text-blue-600 font-medium">
                    ETA: {formatTime(order.estimatedArrival)}
                  </span>
                )}
              </div>
              <div className="pt-2 border-t">
                <Badge variant="outline" className="text-xs">
                  În tranzit: {calculateDuration(order.startedAt)}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Harta */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🗺️ Tracking Live - Rute Active
            <Badge variant="secondary" className="ml-auto">
              {activeOrders.length} {activeOrders.length === 1 ? 'comandă' : 'comenzi'} active
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[600px] rounded-lg overflow-hidden">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {activeOrders.map((order) => {
                const isSelected = selectedOrder === order.id;
                const opacity = selectedOrder && !isSelected ? 0.3 : 1;

                return (
                  <div key={order.id}>
                    {/* Start marker */}
                    <Marker position={order.startLocation} icon={startIcon} opacity={opacity}>
                      <Popup>
                        <div className="p-2">
                          <p className="font-semibold">Punct de plecare</p>
                          <p className="text-sm">{order.driverName}</p>
                          <p className="text-xs text-gray-600">
                            {formatTime(order.startedAt)}
                          </p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Current location marker */}
                    <Marker position={order.currentLocation} icon={truckIcon} opacity={opacity}>
                      <Popup>
                        <div className="p-2 min-w-[200px]">
                          <p className="font-semibold text-blue-600 mb-2">
                            🚚 {order.driverName}
                          </p>
                          <div className="space-y-1 text-sm">
                            <p><strong>Vehicul:</strong> {order.vehiclePlate}</p>
                            <p><strong>Client:</strong> {order.customerName}</p>
                            <p><strong>Destinație:</strong> {order.deliveryAddress}</p>
                            <p className="text-xs text-gray-600 mt-2">
                              În tranzit de {calculateDuration(order.startedAt)}
                            </p>
                            {order.estimatedArrival && (
                              <p className="text-xs text-blue-600">
                                ETA: {formatTime(order.estimatedArrival)}
                              </p>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Destination marker */}
                    <Marker position={order.destinationLocation} icon={endIcon} opacity={opacity}>
                      <Popup>
                        <div className="p-2">
                          <p className="font-semibold">Destinație</p>
                          <p className="text-sm">{order.customerName}</p>
                          <p className="text-xs text-gray-600">{order.deliveryAddress}</p>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Route line */}
                    <Polyline
                      positions={order.route}
                      color={isSelected ? '#3b82f6' : '#94a3b8'}
                      weight={isSelected ? 4 : 2}
                      opacity={opacity}
                      dashArray={isSelected ? undefined : '10, 10'}
                    />
                  </div>
                );
              })}
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {/* Info box */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="text-blue-600 text-xl">ℹ️</div>
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900 mb-1">Tracking în timp real</h4>
              <p className="text-sm text-blue-700">
                Harta se actualizează automat la fiecare {refreshInterval / 1000} secunde.
                Click pe un card pentru a evidenția ruta pe hartă. Markerul albastru (🚚) arată
                poziția curentă a vehiculului, verde (S) este punctul de plecare, iar roșu (E) este destinația.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

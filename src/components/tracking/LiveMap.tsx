'use client';

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface GPSPoint {
  id: string;
  latitude: number;
  longitude: number;
  speed?: number;
  timestamp: string;
  isMoving: boolean;
  driver: {
    user: {
      name: string;
    };
  };
  vehicle: {
    plateNumber: string;
    model: string;
  };
}

interface LiveMapProps {
  vehicleId?: string;
  driverId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

// Custom hook pentru centrarea hărții
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);

  return null;
}

export default function LiveMap({
  vehicleId,
  driverId,
  autoRefresh = true,
  refreshInterval = 30000
}: LiveMapProps) {
  const [trackingData, setTrackingData] = useState<GPSPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [center, setCenter] = useState<[number, number]>([44.4268, 26.1025]); // București default
  const mapRef = useRef<L.Map | null>(null);

  // Icoane personalizate pentru vehicule
  const movingIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTIiIGZpbGw9IiMyMmM1NWUiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iOCIgZmlsbD0id2hpdGUiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iNCIgZmlsbD0iIzIyYzU1ZSIvPgo8L3N2Zz4=',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });

  const stoppedIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTIiIGZpbGw9IiNlZjQ0NDQiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iOCIgZmlsbD0id2hpdGUiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iNCIgZmlsbD0iI2VmNDQ0NCIvPgo8L3N2Zz4=',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });

  const fetchTrackingData = async () => {
    try {
      const params = new URLSearchParams();
      if (vehicleId) params.append('vehicleId', vehicleId);
      if (driverId) params.append('driverId', driverId);
      params.append('hours', '24');
      params.append('limit', '100');

      const response = await fetch(`/api/tracking?${params}`);
      if (!response.ok) throw new Error('Failed to fetch tracking data');

      const data = await response.json();
      setTrackingData(data);

      // Centrează harta pe ultima poziție
      if (data.length > 0) {
        setCenter([data[0].latitude, data[0].longitude]);
      }
    } catch (error) {
      console.error('Error fetching tracking data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackingData();

    if (autoRefresh) {
      const interval = setInterval(fetchTrackingData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [vehicleId, driverId, autoRefresh, refreshInterval]);

  // Grupează punctele GPS pe vehicul
  const vehicleGroups = trackingData.reduce((acc, point) => {
    const key = point.vehicle.plateNumber;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(point);
    return acc;
  }, {} as Record<string, GPSPoint[]>);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-500">Se încarcă harta...</div>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={center}
        zoom={13}
        className="h-full w-full"
        ref={mapRef}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MapController center={center} />

        {/* Afișează traseele pentru fiecare vehicul */}
        {Object.entries(vehicleGroups).map(([plateNumber, points]) => {
          const positions: [number, number][] = points
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
            .map(p => [p.latitude, p.longitude]);

          const latestPoint = points[0]; // cel mai recent punct

          return (
            <div key={plateNumber}>
              {/* Traseu */}
              <Polyline
                positions={positions}
                color="#3b82f6"
                weight={3}
                opacity={0.6}
              />

              {/* Marker pentru poziția curentă */}
              <Marker
                position={[latestPoint.latitude, latestPoint.longitude]}
                icon={latestPoint.isMoving ? movingIcon : stoppedIcon}
              >
                <Popup>
                  <div className="p-2">
                    <div className="font-bold text-lg mb-2">
                      {latestPoint.vehicle.plateNumber}
                    </div>
                    <div className="text-sm space-y-1">
                      <div><strong>Model:</strong> {latestPoint.vehicle.model}</div>
                      <div><strong>Șofer:</strong> {latestPoint.driver.user.name}</div>
                      <div><strong>Status:</strong> {latestPoint.isMoving ? '🟢 În mișcare' : '🔴 Oprit'}</div>
                      {latestPoint.speed && (
                        <div><strong>Viteză:</strong> {latestPoint.speed} km/h</div>
                      )}
                      <div className="text-xs text-gray-500 mt-2">
                        Actualizat: {new Date(latestPoint.timestamp).toLocaleString('ro-RO')}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>

      {/* Legendă */}
      <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg z-[1000]">
        <div className="text-sm font-semibold mb-2">Legendă</div>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>În mișcare</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Oprit</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-blue-500"></div>
            <span>Traseu</span>
          </div>
        </div>
      </div>

      {/* Buton refresh manual */}
      <button
        onClick={fetchTrackingData}
        className="absolute top-4 right-4 bg-white p-2 rounded-lg shadow-lg z-[1000] hover:bg-gray-100"
        title="Actualizare"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Refueling {
  id: string;
  fuelType: string;
  liters: number;
  pricePerLiter: number;
  totalAmount: number;
  stationName?: string;
  address?: string;
  odometer?: number;
  tripDistance?: number;
  cardLastDigits?: string;
  refueledAt: string;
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

interface RefuelingHistoryProps {
  vehicleId?: string;
  driverId?: string;
}

export default function RefuelingHistory({ vehicleId, driverId }: RefuelingHistoryProps) {
  const [refuelings, setRefuelings] = useState<Refueling[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLiters: 0,
    totalAmount: 0,
    averagePrice: 0,
    totalDistance: 0,
    averageConsumption: 0,
  });

  const fetchRefuelings = async () => {
    try {
      const params = new URLSearchParams();
      if (vehicleId) params.append('vehicleId', vehicleId);
      if (driverId) params.append('driverId', driverId);
      params.append('days', '30');

      const response = await fetch(`/api/refueling?${params}`);
      if (!response.ok) throw new Error('Failed to fetch refuelings');

      const data = await response.json();
      setRefuelings(data);

      // Calculează statistici
      if (data.length > 0) {
        const totalLiters = data.reduce((sum: number, r: Refueling) => sum + r.liters, 0);
        const totalAmount = data.reduce((sum: number, r: Refueling) => sum + r.totalAmount, 0);
        const totalDistance = data.reduce((sum: number, r: Refueling) => sum + (r.tripDistance || 0), 0);

        setStats({
          totalLiters: Math.round(totalLiters * 10) / 10,
          totalAmount: Math.round(totalAmount * 100) / 100,
          averagePrice: Math.round((totalAmount / totalLiters) * 100) / 100,
          totalDistance: Math.round(totalDistance),
          averageConsumption: totalDistance > 0 ? Math.round((totalLiters / totalDistance * 100) * 10) / 10 : 0,
        });
      }
    } catch (error) {
      console.error('Error fetching refuelings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefuelings();
  }, [vehicleId, driverId]);

  const getFuelTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      DIESEL: 'Motorină',
      PETROL: 'Benzină',
      LPG: 'GPL',
      CNG: 'GNC',
      ELECTRIC: 'Electric',
    };
    return labels[type] || type;
  };

  const getFuelTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      DIESEL: 'bg-yellow-500',
      PETROL: 'bg-red-500',
      LPG: 'bg-blue-500',
      CNG: 'bg-green-500',
      ELECTRIC: 'bg-purple-500',
    };
    return <Badge className={colors[type] || 'bg-gray-500'}>{getFuelTypeLabel(type)}</Badge>;
  };

  if (loading) {
    return <div className="text-center py-8">Se încarcă istoricul alimentărilor...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Statistici */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-500">Total Litri</div>
          <div className="text-2xl font-bold mt-2">{stats.totalLiters} L</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Costuri Totale</div>
          <div className="text-2xl font-bold mt-2">{stats.totalAmount} RON</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Preț Mediu/L</div>
          <div className="text-2xl font-bold mt-2">{stats.averagePrice} RON</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Distanță Totală</div>
          <div className="text-2xl font-bold mt-2">{stats.totalDistance} km</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Consum Mediu</div>
          <div className="text-2xl font-bold mt-2">{stats.averageConsumption} L/100km</div>
        </Card>
      </div>

      {/* Istoric alimentări */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Istoric Alimentări (30 zile)</h3>
        <div className="space-y-3">
          {refuelings.length === 0 ? (
            <Card className="p-6 text-center text-gray-500">
              Nu există înregistrări de alimentări
            </Card>
          ) : (
            refuelings.map((refueling) => (
              <Card key={refueling.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getFuelTypeBadge(refueling.fuelType)}
                      <span className="text-sm text-gray-500">
                        {new Date(refueling.refueledAt).toLocaleString('ro-RO')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <div className="text-xs text-gray-500">Vehicul</div>
                        <div className="font-medium">{refueling.vehicle.plateNumber}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Șofer</div>
                        <div className="font-medium">{refueling.driver.user.name}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Cantitate</div>
                        <div className="font-medium">{refueling.liters} L</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Preț/L</div>
                        <div className="font-medium">{refueling.pricePerLiter} RON</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Total:</span>{' '}
                        <span className="font-bold text-lg">{refueling.totalAmount} RON</span>
                      </div>
                      {refueling.tripDistance && (
                        <div>
                          <span className="text-gray-500">Distanță parcursă:</span>{' '}
                          <span className="font-medium">{refueling.tripDistance} km</span>
                        </div>
                      )}
                      {refueling.odometer && (
                        <div>
                          <span className="text-gray-500">Kilometraj:</span>{' '}
                          <span className="font-medium">{refueling.odometer} km</span>
                        </div>
                      )}
                    </div>

                    {refueling.stationName && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="text-gray-500">Stație:</span> {refueling.stationName}
                        {refueling.address && ` - ${refueling.address}`}
                      </div>
                    )}

                    {refueling.cardLastDigits && (
                      <div className="text-xs text-gray-500 mt-2">
                        Card: **** {refueling.cardLastDigits}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

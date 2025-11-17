'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DriverBreak {
  id: string;
  breakType: string;
  status: string;
  scheduledStart?: string;
  actualStart?: string;
  scheduledEnd?: string;
  actualEnd?: string;
  duration?: number;
  hoursBeforeBreak?: number;
  isCompliant: boolean;
  notes?: string;
  driver: {
    user: {
      name: string;
    };
  };
  vehicle?: {
    plateNumber: string;
  };
}

interface BreaksMonitorProps {
  driverId?: string;
  showActions?: boolean;
}

export default function BreaksMonitor({ driverId, showActions = false }: BreaksMonitorProps) {
  const [breaks, setBreaks] = useState<DriverBreak[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'in_progress' | 'overdue'>('all');

  const fetchBreaks = async () => {
    try {
      const params = new URLSearchParams();
      if (driverId) params.append('driverId', driverId);
      params.append('days', '7');

      const response = await fetch(`/api/breaks?${params}`);
      if (!response.ok) throw new Error('Failed to fetch breaks');

      const data = await response.json();
      setBreaks(data);
    } catch (error) {
      console.error('Error fetching breaks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBreaks();
    const interval = setInterval(fetchBreaks, 60000); // Refresh la 60s
    return () => clearInterval(interval);
  }, [driverId]);

  const endBreak = async (breakId: string) => {
    try {
      const response = await fetch('/api/breaks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: breakId, status: 'COMPLETED' }),
      });

      if (response.ok) {
        fetchBreaks();
      }
    } catch (error) {
      console.error('Error ending break:', error);
    }
  };

  const getBreakTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      SHORT_BREAK: 'Pauză scurtă',
      MEAL_BREAK: 'Pauză masă',
      REST_BREAK: 'Odihnă obligatorie',
      EMERGENCY: 'Oprire urgență',
    };
    return labels[type] || type;
  };

  const getBreakTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      SHORT_BREAK: 'bg-blue-500',
      MEAL_BREAK: 'bg-green-500',
      REST_BREAK: 'bg-purple-500',
      EMERGENCY: 'bg-red-500',
    };
    return <Badge className={colors[type] || 'bg-gray-500'}>{getBreakTypeLabel(type)}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return <Badge variant="secondary">Programată</Badge>;
      case 'IN_PROGRESS':
        return <Badge className="bg-blue-500">În desfășurare</Badge>;
      case 'COMPLETED':
        return <Badge className="bg-green-500">Finalizată</Badge>;
      case 'SKIPPED':
        return <Badge variant="destructive">Sărit</Badge>;
      case 'OVERDUE':
        return <Badge variant="destructive">Depășită</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getRequiredDuration = (breakType: string) => {
    switch (breakType) {
      case 'SHORT_BREAK':
        return '15-30 min';
      case 'MEAL_BREAK':
        return 'min 45 min';
      case 'REST_BREAK':
        return '9-11 ore';
      case 'EMERGENCY':
        return '-';
      default:
        return '-';
    }
  };

  const filteredBreaks = breaks.filter(b => {
    if (activeFilter === 'in_progress') return b.status === 'IN_PROGRESS';
    if (activeFilter === 'overdue') return b.status === 'OVERDUE' || !b.isCompliant;
    return true;
  });

  if (loading) {
    return <div className="text-center py-8">Se încarcă monitorizarea pauzelor...</div>;
  }

  const inProgressCount = breaks.filter(b => b.status === 'IN_PROGRESS').length;
  const overdueCount = breaks.filter(b => b.status === 'OVERDUE' || !b.isCompliant).length;

  return (
    <div className="space-y-6">
      {/* Statistici rapide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-500">Pauze în desfășurare</div>
          <div className="text-3xl font-bold mt-2 text-blue-500">{inProgressCount}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Pauze problematice</div>
          <div className="text-3xl font-bold mt-2 text-red-500">{overdueCount}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Total pauze (7 zile)</div>
          <div className="text-3xl font-bold mt-2">{breaks.length}</div>
        </Card>
      </div>

      {/* Filtre */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-4 py-2 rounded-lg ${
            activeFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          Toate
        </button>
        <button
          onClick={() => setActiveFilter('in_progress')}
          className={`px-4 py-2 rounded-lg ${
            activeFilter === 'in_progress' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          În desfășurare
        </button>
        <button
          onClick={() => setActiveFilter('overdue')}
          className={`px-4 py-2 rounded-lg ${
            activeFilter === 'overdue' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          Problematice
        </button>
      </div>

      {/* Lista pauze */}
      <div className="space-y-3">
        {filteredBreaks.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            Nu există pauze înregistrate
          </Card>
        ) : (
          filteredBreaks.map((breakItem) => (
            <Card
              key={breakItem.id}
              className={`p-4 ${!breakItem.isCompliant ? 'border-l-4 border-l-red-500' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    {getBreakTypeBadge(breakItem.breakType)}
                    {getStatusBadge(breakItem.status)}
                    {!breakItem.isCompliant && (
                      <Badge variant="destructive">Neconformă</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-gray-500">Șofer</div>
                      <div className="font-medium">{breakItem.driver.user.name}</div>
                    </div>
                    {breakItem.vehicle && (
                      <div>
                        <div className="text-xs text-gray-500">Vehicul</div>
                        <div className="font-medium">{breakItem.vehicle.plateNumber}</div>
                      </div>
                    )}
                    <div>
                      <div className="text-xs text-gray-500">Durată necesară</div>
                      <div className="font-medium">{getRequiredDuration(breakItem.breakType)}</div>
                    </div>
                    {breakItem.duration && (
                      <div>
                        <div className="text-xs text-gray-500">Durată efectivă</div>
                        <div className={`font-medium ${!breakItem.isCompliant ? 'text-red-500' : ''}`}>
                          {formatDuration(breakItem.duration)}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-sm space-y-1">
                    {breakItem.hoursBeforeBreak && (
                      <div>
                        <span className="text-gray-500">Ore conduse înainte:</span>{' '}
                        <span className="font-medium">
                          {breakItem.hoursBeforeBreak.toFixed(1)} ore
                        </span>
                      </div>
                    )}
                    {breakItem.actualStart && (
                      <div>
                        <span className="text-gray-500">Început:</span>{' '}
                        {new Date(breakItem.actualStart).toLocaleString('ro-RO')}
                      </div>
                    )}
                    {breakItem.actualEnd && (
                      <div>
                        <span className="text-gray-500">Sfârșit:</span>{' '}
                        {new Date(breakItem.actualEnd).toLocaleString('ro-RO')}
                      </div>
                    )}
                    {breakItem.notes && (
                      <div className="mt-2 text-xs text-gray-600">
                        <strong>Note:</strong> {breakItem.notes}
                      </div>
                    )}
                  </div>
                </div>

                {showActions && breakItem.status === 'IN_PROGRESS' && (
                  <div>
                    <Button
                      onClick={() => endBreak(breakItem.id)}
                      variant="default"
                      size="sm"
                    >
                      Finalizează pauza
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

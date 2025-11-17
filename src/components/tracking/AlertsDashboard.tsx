'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Alert {
  id: string;
  type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  isRead: boolean;
  isResolved: boolean;
  triggeredAt: string;
  driver: {
    user: {
      name: string;
    };
  };
  vehicle: {
    plateNumber: string;
  };
}

interface AlertStats {
  totalAlerts: number;
  criticalAlerts: number;
  unreadAlerts: number;
  unresolvedAlerts: number;
}

export default function AlertsDashboard() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<AlertStats>({
    totalAlerts: 0,
    criticalAlerts: 0,
    unreadAlerts: 0,
    unresolvedAlerts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');

  const fetchAlerts = async () => {
    try {
      const params = new URLSearchParams();
      params.append('days', '7');
      if (filter === 'unread') params.append('isRead', 'false');
      if (filter === 'critical') params.append('severity', 'CRITICAL');

      const [alertsResponse, statsResponse] = await Promise.all([
        fetch(`/api/alerts?${params}`),
        fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'statistics' }),
        }),
      ]);

      if (!alertsResponse.ok || !statsResponse.ok) {
        throw new Error('Failed to fetch alerts');
      }

      const alertsData = await alertsResponse.json();
      const statsData = await statsResponse.json();

      setAlerts(alertsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60000); // Refresh la 60s
    return () => clearInterval(interval);
  }, [filter]);

  const markAsRead = async (alertId: string) => {
    try {
      const response = await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: alertId, isRead: true }),
      });

      if (response.ok) {
        setAlerts(alerts.map(a => a.id === alertId ? { ...a, isRead: true } : a));
      }
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      const response = await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: alertId, isResolved: true }),
      });

      if (response.ok) {
        setAlerts(alerts.map(a => a.id === alertId ? { ...a, isResolved: true } : a));
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <Badge variant="destructive">Critică</Badge>;
      case 'WARNING':
        return <Badge className="bg-yellow-500">Avertisment</Badge>;
      case 'INFO':
        return <Badge variant="secondary">Info</Badge>;
      default:
        return <Badge>-</Badge>;
    }
  };

  const getAlertTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      SPEEDING: 'Viteză excesivă',
      BREAK_OVERDUE: 'Pauză depășită',
      DRIVING_TIME_LIMIT: 'Limită timp conducere',
      REST_TIME_REQUIRED: 'Odihnă obligatorie',
      FUEL_LOW: 'Combustibil scăzut',
      MAINTENANCE_DUE: 'Mentenanță necesară',
      ROUTE_DEVIATION: 'Abatere traseu',
      HARSH_BRAKING: 'Frânare bruscă',
      HARSH_ACCELERATION: 'Accelerare bruscă',
      IDLE_TIME_EXCESSIVE: 'Ralanti excesiv',
    };
    return labels[type] || type;
  };

  if (loading) {
    return <div className="text-center py-8">Se încarcă alertele...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Statistici */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-500">Total Alerte (Azi)</div>
          <div className="text-3xl font-bold mt-2">{stats.totalAlerts}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Alerte Critice</div>
          <div className="text-3xl font-bold mt-2 text-red-500">{stats.criticalAlerts}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Alerte Necitite</div>
          <div className="text-3xl font-bold mt-2 text-blue-500">{stats.unreadAlerts}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500">Alerte Nerezolvate</div>
          <div className="text-3xl font-bold mt-2 text-yellow-500">{stats.unresolvedAlerts}</div>
        </Card>
      </div>

      {/* Filtre */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg ${
            filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          Toate
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg ${
            filter === 'unread' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          Necitite
        </button>
        <button
          onClick={() => setFilter('critical')}
          className={`px-4 py-2 rounded-lg ${
            filter === 'critical' ? 'bg-blue-500 text-white' : 'bg-gray-200'
          }`}
        >
          Critice
        </button>
      </div>

      {/* Lista de alerte */}
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            Nu există alerte
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`p-4 ${!alert.isRead ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getSeverityBadge(alert.severity)}
                    <Badge variant="outline">{getAlertTypeLabel(alert.type)}</Badge>
                    {alert.isResolved && (
                      <Badge className="bg-green-500">Rezolvată</Badge>
                    )}
                  </div>

                  <div className="font-medium text-lg mb-2">{alert.message}</div>

                  <div className="text-sm text-gray-600 space-y-1">
                    <div>
                      <strong>Vehicul:</strong> {alert.vehicle.plateNumber}
                    </div>
                    <div>
                      <strong>Șofer:</strong> {alert.driver.user.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(alert.triggeredAt).toLocaleString('ro-RO')}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {!alert.isRead && (
                    <button
                      onClick={() => markAsRead(alert.id)}
                      className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Marchează citită
                    </button>
                  )}
                  {!alert.isResolved && (
                    <button
                      onClick={() => resolveAlert(alert.id)}
                      className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      Rezolvă
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

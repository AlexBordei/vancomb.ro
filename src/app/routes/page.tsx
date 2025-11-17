'use client';

import { useState } from 'react';
import { mockRoutes, mockOrders, mockTrucks, mockDrivers } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Route as RouteIcon, MapPin, Clock, Truck, User, Package, Plus, Play, Pause, CheckCircle } from 'lucide-react';
import type { Route } from '@/types';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

export default function RoutesPage() {
  const [routes] = useState(mockRoutes);

  const getTruckInfo = (truckId: string) => {
    return mockTrucks.find((t) => t.id === truckId);
  };

  const getDriverInfo = (driverId: string) => {
    return mockDrivers.find((d) => d.id === driverId);
  };

  const getOrderInfo = (orderId: string) => {
    return mockOrders.find((o) => o.id === orderId);
  };

  const getStatusBadgeVariant = (status: Route['status']) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'active':
        return 'secondary';
      case 'planned':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: Route['status']) => {
    switch (status) {
      case 'completed':
        return 'Completată';
      case 'active':
        return 'Activă';
      case 'planned':
        return 'Planificată';
      case 'cancelled':
        return 'Anulată';
      default:
        return status;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateProgress = (route: Route) => {
    return Math.round((route.completedOrders / route.totalOrders) * 100);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
          <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Planificare Rute
          </h1>
          <p className="text-gray-500 mt-1">
            Planifică și urmărește rutele de livrare
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Rută Nouă
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
                <RouteIcon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rute Active</p>
                <p className="text-2xl font-bold">
                  {routes.filter((r) => r.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Planificate</p>
                <p className="text-2xl font-bold">
                  {routes.filter((r) => r.status === 'planned').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completate</p>
                <p className="text-2xl font-bold">
                  {routes.filter((r) => r.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900">
                <Package className="h-6 w-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Comenzi</p>
                <p className="text-2xl font-bold">
                  {routes.reduce((acc, r) => acc + r.totalOrders, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Routes list */}
      <div className="space-y-4">
        {routes.map((route) => {
          const truck = getTruckInfo(route.truckId);
          const driver = getDriverInfo(route.driverId);
          const progress = calculateProgress(route);

          return (
            <Card key={route.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
                      <RouteIcon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{route.id}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatTime(route.startTime)} - {formatTime(route.estimatedEndTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={getStatusBadgeVariant(route.status)}>
                      {getStatusLabel(route.status)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress bar */}
                {route.status === 'active' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Progres</span>
                      <span className="font-medium">
                        {route.completedOrders} / {route.totalOrders} comenzi ({progress}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
                      <div
                        className="h-full bg-blue-500 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Route info */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Truck className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-gray-500">Camion</p>
                        <p className="font-medium">
                          {truck?.plateNumber} - {truck?.model}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-gray-500">Șofer</p>
                        <p className="font-medium">{driver?.name}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-gray-500">Distanță totală</p>
                        <p className="font-medium">{route.totalDistance} km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Package className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-gray-500">Comenzi</p>
                        <p className="font-medium">{route.totalOrders} livrări</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Waypoints */}
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Puncte de livrare</h4>
                  <div className="space-y-3">
                    {route.waypoints.map((waypoint, index) => {
                      const order = getOrderInfo(waypoint.orderId);
                      return (
                        <div
                          key={waypoint.orderId}
                          className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                        >
                          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-semibold text-sm">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{order?.customerName}</p>
                            <p className="text-xs text-gray-500">{waypoint.address}</p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {formatTime(waypoint.estimatedArrival)}
                              </Badge>
                              {order && (
                                <Badge variant="outline" className="text-xs">
                                  {order.gasType} - {order.quantity}L
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Badge
                            variant={
                              waypoint.status === 'completed' ? 'default' :
                              waypoint.status === 'arrived' ? 'secondary' :
                              'outline'
                            }
                          >
                            {waypoint.status === 'completed' ? 'Completat' :
                             waypoint.status === 'arrived' ? 'Sosit' :
                             waypoint.status === 'pending' ? 'Pending' : 'Sărit'}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  {route.status === 'planned' && (
                    <Button className="gap-2">
                      <Play className="h-4 w-4" />
                      Pornește Ruta
                    </Button>
                  )}
                  {route.status === 'active' && (
                    <>
                      <Button variant="outline" className="gap-2">
                        <Pause className="h-4 w-4" />
                        Pauză
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <MapPin className="h-4 w-4" />
                        Vezi pe hartă
                      </Button>
                    </>
                  )}
                  <Button variant="outline">Detalii</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty state if no routes */}
      {routes.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <RouteIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Nicio rută planificată
              </h3>
              <p className="text-gray-500 mb-4">
                Începe prin a crea o nouă rută de livrare
              </p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Creează prima rută
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
          </div>
        </main>
      </div>
    </div>
  );
}

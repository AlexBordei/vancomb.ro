'use client';

import { useState } from 'react';
import { mockTrucks, mockDrivers } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Search, Truck, MapPin, Wrench, Fuel, User } from 'lucide-react';
import type { TruckStatus } from '@/types';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

export default function TrucksPage() {
  const [trucks] = useState(mockTrucks);
  const [drivers] = useState(mockDrivers);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TruckStatus | 'all'>('all');

  const filteredTrucks = trucks.filter((truck) => {
    const matchesSearch =
      truck.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      truck.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      truck.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || truck.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeVariant = (status: TruckStatus) => {
    switch (status) {
      case 'available':
        return 'default';
      case 'in_transit':
        return 'secondary';
      case 'maintenance':
        return 'outline';
      case 'offline':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: TruckStatus) => {
    switch (status) {
      case 'available':
        return 'Disponibil';
      case 'in_transit':
        return 'În tranzit';
      case 'maintenance':
        return 'Mentenanță';
      case 'offline':
        return 'Offline';
      default:
        return status;
    }
  };

  const getDriverName = (driverId?: string) => {
    if (!driverId) return 'Neasignat';
    const driver = drivers.find((d) => d.id === driverId);
    return driver?.name || 'Necunoscut';
  };

  const getCapacityPercentage = (currentLoad: number, capacity: number) => {
    return Math.round((currentLoad / capacity) * 100);
  };

  const getCapacityColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-red-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-green-500';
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
            Flota Camioane
          </h1>
          <p className="text-gray-500 mt-1">
            Gestionează vehiculele și starea lor
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Adaugă Camion
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900">
                <Truck className="h-6 w-6 text-green-600 dark:text-green-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Disponibile</p>
                <p className="text-2xl font-bold">
                  {trucks.filter((t) => t.status === 'available').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
                <MapPin className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">În tranzit</p>
                <p className="text-2xl font-bold">
                  {trucks.filter((t) => t.status === 'in_transit').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900">
                <Wrench className="h-6 w-6 text-orange-600 dark:text-orange-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Mentenanță</p>
                <p className="text-2xl font-bold">
                  {trucks.filter((t) => t.status === 'maintenance').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                <Truck className="h-6 w-6 text-gray-600 dark:text-gray-300" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold">{trucks.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Caută după număr, model, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as TruckStatus | 'all')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toate statusurile</SelectItem>
                <SelectItem value="available">Disponibil</SelectItem>
                <SelectItem value="in_transit">În tranzit</SelectItem>
                <SelectItem value="maintenance">Mentenanță</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Trucks grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTrucks.map((truck) => {
          const capacityPercentage = getCapacityPercentage(truck.currentLoad, truck.capacity);
          return (
            <Card key={truck.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                      <Truck className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{truck.plateNumber}</CardTitle>
                      <p className="text-sm text-gray-500">{truck.model}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(truck.status)}>
                    {getStatusLabel(truck.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Capacity bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Încărcare</span>
                    <span className="font-medium">
                      {truck.currentLoad}L / {truck.capacity}L ({capacityPercentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
                    <div
                      className={`h-full transition-all ${getCapacityColor(capacityPercentage)}`}
                      style={{ width: `${capacityPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Fuel className="h-4 w-4" />
                    <span>Tip: {truck.gasType}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <User className="h-4 w-4" />
                    <span>Șofer: {getDriverName(truck.driverId)}</span>
                  </div>
                  {truck.currentLocation && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{truck.currentLocation.address}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Wrench className="h-4 w-4" />
                    <span>
                      Mentenanță: {new Date(truck.nextMaintenanceDate).toLocaleDateString('ro-RO')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Detalii
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Editează
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
          </div>
        </main>
      </div>
    </div>
  );
}

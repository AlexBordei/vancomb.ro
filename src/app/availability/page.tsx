'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AvailabilityCalendar from '@/components/calendar/AvailabilityCalendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, UserPlus, WrenchIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import LeaveForm from '@/components/calendar/LeaveForm';
import MaintenanceForm from '@/components/calendar/MaintenanceForm';

interface Driver {
  id: string;
  name: string;
  isAvailable: boolean;
}

interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  isActive: boolean;
}

interface Leave {
  id: string;
  driverId: string;
  driverName: string;
  startDate: Date;
  endDate: Date;
  leaveType: string;
  status: string;
}

interface Maintenance {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  scheduledDate: Date;
  scheduledEndDate: Date | null;
  maintenanceType: string;
  status: string;
}

export default function AvailabilityPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [status]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [driversRes, vehiclesRes, leavesRes, maintenanceRes] = await Promise.all([
        fetch('/api/drivers'),
        fetch('/api/vehicles'),
        fetch('/api/leaves'),
        fetch('/api/maintenance'),
      ]);

      if (driversRes.ok) {
        const driversData = await driversRes.json();
        setDrivers(driversData);
      }

      if (vehiclesRes.ok) {
        const vehiclesData = await vehiclesRes.json();
        setVehicles(vehiclesData);
      }

      if (leavesRes.ok) {
        const leavesData = await leavesRes.json();
        setLeaves(leavesData);
      }

      if (maintenanceRes.ok) {
        const maintenanceData = await maintenanceRes.json();
        setMaintenance(maintenanceData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveSubmit = async () => {
    setLeaveDialogOpen(false);
    await fetchData();
  };

  const handleMaintenanceSubmit = async () => {
    setMaintenanceDialogOpen(false);
    await fetchData();
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Se încarcă calendarul...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Calendar Disponibilitate</h1>
          <p className="text-muted-foreground">
            Vizualizează disponibilitatea șoferilor și camioanelor
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Adaugă Concediu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Adaugă Concediu Șofer</DialogTitle>
                <DialogDescription>
                  Completează formularul pentru a adăuga un concediu pentru un șofer
                </DialogDescription>
              </DialogHeader>
              <LeaveForm drivers={drivers} onSubmit={handleLeaveSubmit} />
            </DialogContent>
          </Dialog>

          <Dialog open={maintenanceDialogOpen} onOpenChange={setMaintenanceDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <WrenchIcon className="h-4 w-4 mr-2" />
                Adaugă Service
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Programează Service/Mentenanță</DialogTitle>
                <DialogDescription>
                  Completează formularul pentru a programa un service sau mentenanță
                </DialogDescription>
              </DialogHeader>
              <MaintenanceForm vehicles={vehicles} onSubmit={handleMaintenanceSubmit} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistici rapide */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Șoferi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{drivers.length}</div>
            <p className="text-xs text-muted-foreground">
              {drivers.filter((d) => d.isAvailable).length} disponibili
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Camioane</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicles.length}</div>
            <p className="text-xs text-muted-foreground">
              {vehicles.filter((v) => v.isActive).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Concedii Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leaves.filter((l) => l.status === 'APPROVED').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {leaves.filter((l) => l.status === 'PENDING').length} în așteptare
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Service Programate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                maintenance.filter(
                  (m) => m.status === 'SCHEDULED' || m.status === 'IN_PROGRESS'
                ).length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              {maintenance.filter((m) => m.status === 'COMPLETED').length} finalizate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar */}
      <AvailabilityCalendar
        drivers={drivers}
        vehicles={vehicles}
        leaves={leaves}
        maintenance={maintenance}
      />
          </div>
        </main>
      </div>
    </div>
  );
}

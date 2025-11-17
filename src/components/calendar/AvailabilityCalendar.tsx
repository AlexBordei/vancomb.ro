'use client';

import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Truck, User, Wrench, Calendar } from 'lucide-react';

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

interface AvailabilityCalendarProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  leaves: Leave[];
  maintenance: Maintenance[];
}

export default function AvailabilityCalendar({
  drivers,
  vehicles,
  leaves,
  maintenance,
}: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [view, setView] = useState<'all' | 'drivers' | 'vehicles'>('all');

  // Generăm zilele din calendar (inclusiv zilele din lunile anterioare/următoare pentru a completa săptămânile)
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  // Funcții pentru navigare lună
  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Verifică dacă un șofer este în concediu într-o anumită zi
  const isDriverOnLeave = (driverId: string, date: Date) => {
    return leaves.some(
      (leave) =>
        leave.driverId === driverId &&
        leave.status === 'APPROVED' &&
        date >= new Date(leave.startDate) &&
        date <= new Date(leave.endDate)
    );
  };

  // Verifică dacă un vehicul este în mentenanță într-o anumită zi
  const isVehicleInMaintenance = (vehicleId: string, date: Date) => {
    return maintenance.some((maint) => {
      const maintDate = new Date(maint.scheduledDate);
      const maintEndDate = maint.scheduledEndDate
        ? new Date(maint.scheduledEndDate)
        : maintDate;
      return (
        maint.vehicleId === vehicleId &&
        (maint.status === 'SCHEDULED' || maint.status === 'IN_PROGRESS') &&
        date >= maintDate &&
        date <= maintEndDate
      );
    });
  };

  // Obține concediile pentru o anumită zi
  const getLeavesForDate = (date: Date) => {
    return leaves.filter(
      (leave) =>
        leave.status === 'APPROVED' &&
        date >= new Date(leave.startDate) &&
        date <= new Date(leave.endDate)
    );
  };

  // Obține mentenanțele pentru o anumită zi
  const getMaintenanceForDate = (date: Date) => {
    return maintenance.filter((maint) => {
      const maintDate = new Date(maint.scheduledDate);
      const maintEndDate = maint.scheduledEndDate
        ? new Date(maint.scheduledEndDate)
        : maintDate;
      return (
        (maint.status === 'SCHEDULED' || maint.status === 'IN_PROGRESS') &&
        date >= maintDate &&
        date <= maintEndDate
      );
    });
  };

  // Calculează șoferii disponibili pentru o zi
  const getAvailableDriversForDate = (date: Date) => {
    return drivers.filter(
      (driver) => driver.isAvailable && !isDriverOnLeave(driver.id, date)
    );
  };

  // Calculează vehiculele disponibile pentru o zi
  const getAvailableVehiclesForDate = (date: Date) => {
    return vehicles.filter(
      (vehicle) => vehicle.isActive && !isVehicleInMaintenance(vehicle.id, date)
    );
  };

  // Obține informații pentru afișare în celulă
  const getDayInfo = (date: Date) => {
    const availableDrivers = getAvailableDriversForDate(date);
    const availableVehicles = getAvailableVehiclesForDate(date);
    const leavesOnDate = getLeavesForDate(date);
    const maintenanceOnDate = getMaintenanceForDate(date);

    return {
      availableDrivers: availableDrivers.length,
      totalDrivers: drivers.length,
      availableVehicles: availableVehicles.length,
      totalVehicles: vehicles.length,
      leaves: leavesOnDate.length,
      maintenance: maintenanceOnDate.length,
    };
  };

  // Render zilele săptămânii
  const weekDays = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'];

  return (
    <div className="space-y-4">
      {/* Header cu navigare și filtre */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={previousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-xl font-semibold min-w-[200px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant={view === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('all')}
          >
            Toate
          </Button>
          <Button
            variant={view === 'drivers' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('drivers')}
          >
            <User className="h-4 w-4 mr-2" />
            Șoferi
          </Button>
          <Button
            variant={view === 'vehicles' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('vehicles')}
          >
            <Truck className="h-4 w-4 mr-2" />
            Camioane
          </Button>
        </div>
      </div>

      {/* Calendar grid */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-7 gap-1">
            {/* Zilele săptămânii */}
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center font-semibold text-sm p-2 text-muted-foreground"
              >
                {day}
              </div>
            ))}

            {/* Zilele lunii */}
            {calendarDays.map((day, idx) => {
              const dayInfo = getDayInfo(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isTodayDate = isToday(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    min-h-[100px] p-2 border rounded-lg text-left transition-colors
                    ${!isCurrentMonth ? 'bg-muted/30 text-muted-foreground' : ''}
                    ${isTodayDate ? 'border-primary border-2' : ''}
                    ${isSelected ? 'bg-primary/10' : 'hover:bg-muted/50'}
                  `}
                >
                  <div className="font-semibold text-sm mb-1">
                    {format(day, 'd')}
                  </div>

                  <div className="space-y-1 text-xs">
                    {(view === 'all' || view === 'drivers') && (
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span
                          className={
                            dayInfo.availableDrivers < dayInfo.totalDrivers / 2
                              ? 'text-orange-600'
                              : 'text-green-600'
                          }
                        >
                          {dayInfo.availableDrivers}/{dayInfo.totalDrivers}
                        </span>
                      </div>
                    )}

                    {(view === 'all' || view === 'vehicles') && (
                      <div className="flex items-center gap-1">
                        <Truck className="h-3 w-3" />
                        <span
                          className={
                            dayInfo.availableVehicles < dayInfo.totalVehicles / 2
                              ? 'text-orange-600'
                              : 'text-green-600'
                          }
                        >
                          {dayInfo.availableVehicles}/{dayInfo.totalVehicles}
                        </span>
                      </div>
                    )}

                    {dayInfo.leaves > 0 && (
                      <Badge variant="secondary" className="text-xs px-1 py-0">
                        <Calendar className="h-3 w-3 mr-1" />
                        {dayInfo.leaves} concediu
                      </Badge>
                    )}

                    {dayInfo.maintenance > 0 && (
                      <Badge variant="outline" className="text-xs px-1 py-0">
                        <Wrench className="h-3 w-3 mr-1" />
                        {dayInfo.maintenance} service
                      </Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detalii pentru ziua selectată */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>
              Detalii pentru {format(selectedDate, 'd MMMM yyyy')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Șoferi disponibili */}
            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <User className="h-4 w-4" />
                Șoferi disponibili ({getAvailableDriversForDate(selectedDate).length}/
                {drivers.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {getAvailableDriversForDate(selectedDate).map((driver) => (
                  <Badge key={driver.id} variant="default">
                    {driver.name}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Concedii */}
            {getLeavesForDate(selectedDate).length > 0 && (
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Concedii ({getLeavesForDate(selectedDate).length})
                </h3>
                <div className="space-y-2">
                  {getLeavesForDate(selectedDate).map((leave) => (
                    <div key={leave.id} className="flex items-center gap-2">
                      <Badge variant="secondary">{leave.leaveType}</Badge>
                      <span className="text-sm">{leave.driverName}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(leave.startDate), 'd MMM')} -{' '}
                        {format(new Date(leave.endDate), 'd MMM')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Vehicule disponibile */}
            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Camioane disponibile ({getAvailableVehiclesForDate(selectedDate).length}/
                {vehicles.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {getAvailableVehiclesForDate(selectedDate).map((vehicle) => (
                  <Badge key={vehicle.id} variant="default">
                    {vehicle.plateNumber} - {vehicle.model}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Mentenanță */}
            {getMaintenanceForDate(selectedDate).length > 0 && (
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Service/Mentenanță ({getMaintenanceForDate(selectedDate).length})
                </h3>
                <div className="space-y-2">
                  {getMaintenanceForDate(selectedDate).map((maint) => (
                    <div key={maint.id} className="flex items-center gap-2">
                      <Badge variant="outline">{maint.maintenanceType}</Badge>
                      <span className="text-sm">{maint.vehiclePlate}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(maint.scheduledDate), 'd MMM')}
                        {maint.scheduledEndDate &&
                          ` - ${format(new Date(maint.scheduledEndDate), 'd MMM')}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

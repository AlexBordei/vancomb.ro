import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireReadPermission, requireWritePermission } from '@/lib/auth-utils';
import { Permission } from '@prisma/client';

export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.VEHICLE_READ);
  if (user instanceof NextResponse) return user;

  try {
    const maintenance = await prisma.vehicleMaintenance.findMany({
      include: {
        vehicle: {
          select: {
            id: true,
            plateNumber: true,
            model: true,
          },
        },
      },
      orderBy: {
        scheduledDate: 'desc',
      },
    });

    const formattedMaintenance = maintenance.map((maint) => ({
      id: maint.id,
      vehicleId: maint.vehicleId,
      vehiclePlate: maint.vehicle.plateNumber,
      vehicleModel: maint.vehicle.model,
      scheduledDate: maint.scheduledDate,
      scheduledEndDate: maint.scheduledEndDate,
      maintenanceType: maint.maintenanceType,
      status: maint.status,
      serviceProvider: maint.serviceProvider,
      description: maint.description,
      estimatedCost: maint.estimatedCost,
      actualCost: maint.actualCost,
    }));

    return NextResponse.json(formattedMaintenance);
  } catch (error) {
    console.error('Error fetching maintenance:', error);
    return NextResponse.json(
      { error: 'Eroare la obținerea mentenanțelor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await requireWritePermission(Permission.VEHICLE_UPDATE);
  if (user instanceof NextResponse) return user;

  try {
    const body = await request.json();
    const {
      vehicleId,
      maintenanceType,
      scheduledDate,
      scheduledEndDate,
      serviceProvider,
      description,
      estimatedCost,
      odometer,
    } = body;

    if (!vehicleId || !maintenanceType || !scheduledDate) {
      return NextResponse.json(
        { error: 'Vehiculul, tipul de mentenanță și data programată sunt obligatorii' },
        { status: 400 }
      );
    }

    const maintenance = await prisma.vehicleMaintenance.create({
      data: {
        vehicleId,
        maintenanceType,
        scheduledDate: new Date(scheduledDate),
        scheduledEndDate: scheduledEndDate ? new Date(scheduledEndDate) : null,
        serviceProvider: serviceProvider || null,
        description: description || null,
        estimatedCost: estimatedCost || null,
        odometer: odometer || null,
        status: 'SCHEDULED',
      },
      include: {
        vehicle: {
          select: {
            plateNumber: true,
            model: true,
          },
        },
      },
    });

    return NextResponse.json(maintenance);
  } catch (error) {
    console.error('Error creating maintenance:', error);
    return NextResponse.json(
      { error: 'Eroare la crearea mentenanței' },
      { status: 500 }
    );
  }
}

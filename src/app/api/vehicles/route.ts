import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireReadPermission } from '@/lib/auth-utils';
import { Permission } from '@prisma/client';

export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.VEHICLE_READ);
  if (user instanceof NextResponse) return user;

  try {
    const vehicles = await prisma.vehicle.findMany({
      orderBy: {
        plateNumber: 'asc',
      },
    });

    return NextResponse.json(vehicles);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return NextResponse.json(
      { error: 'Eroare la obținerea vehiculelor' },
      { status: 500 }
    );
  }
}

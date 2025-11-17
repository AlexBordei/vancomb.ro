import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireReadPermission } from '@/lib/auth-utils';
import { Permission } from '@prisma/client';

export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.DRIVER_READ);
  if (user instanceof NextResponse) return user;

  try {
    const drivers = await prisma.driverProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    const formattedDrivers = drivers.map((driver) => ({
      id: driver.id,
      name: driver.user.name || driver.user.email,
      isAvailable: driver.isAvailable,
    }));

    return NextResponse.json(formattedDrivers);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    return NextResponse.json(
      { error: 'Eroare la obținerea șoferilor' },
      { status: 500 }
    );
  }
}

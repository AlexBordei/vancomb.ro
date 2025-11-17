import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireReadPermission, requireWritePermission } from '@/lib/auth-utils';
import { Permission } from '@prisma/client';

export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.DRIVER_READ);
  if (user instanceof NextResponse) return user;

  try {
    const leaves = await prisma.driverLeave.findMany({
      include: {
        driver: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    const formattedLeaves = leaves.map((leave) => ({
      id: leave.id,
      driverId: leave.driverId,
      driverName: leave.driver.user.name || leave.driver.user.email,
      startDate: leave.startDate,
      endDate: leave.endDate,
      days: leave.days,
      leaveType: leave.leaveType,
      status: leave.status,
      reason: leave.reason,
    }));

    return NextResponse.json(formattedLeaves);
  } catch (error) {
    console.error('Error fetching leaves:', error);
    return NextResponse.json(
      { error: 'Eroare la obținerea concediilor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await requireWritePermission(Permission.DRIVER_UPDATE);
  if (user instanceof NextResponse) return user;

  try {
    const body = await request.json();
    const { driverId, leaveType, startDate, endDate, days, reason } = body;

    if (!driverId || !leaveType || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Toate câmpurile obligatorii trebuie completate' },
        { status: 400 }
      );
    }

    const leave = await prisma.driverLeave.create({
      data: {
        driverId,
        leaveType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        days: days || 1,
        reason,
        status: 'APPROVED', // Auto-aprobat pentru administrator
      },
      include: {
        driver: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(leave);
  } catch (error) {
    console.error('Error creating leave:', error);
    return NextResponse.json(
      { error: 'Eroare la crearea concediului' },
      { status: 500 }
    );
  }
}

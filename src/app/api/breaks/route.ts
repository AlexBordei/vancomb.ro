import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-instance';
import { prisma } from '@/lib/prisma';

// GET - Obține pauzele
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const driverId = searchParams.get('driverId');
    const status = searchParams.get('status');
    const days = parseInt(searchParams.get('days') || '7');

    const since = new Date();
    since.setDate(since.getDate() - days);

    const where: any = {
      createdAt: {
        gte: since,
      },
    };

    // Dacă utilizatorul e șofer, arată doar pauzele lui
    if (session.user.role === 'DRIVER') {
      const driverProfile = await prisma.driverProfile.findUnique({
        where: { userId: session.user.id },
      });
      if (driverProfile) {
        where.driverId = driverProfile.id;
      }
    } else if (driverId) {
      where.driverId = driverId;
    }

    if (status) {
      where.status = status;
    }

    const breaks = await prisma.driverBreak.findMany({
      where,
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
        vehicle: {
          select: {
            plateNumber: true,
            model: true,
          },
        },
      },
      orderBy: {
        scheduledStart: 'desc',
      },
    });

    return NextResponse.json(breaks);
  } catch (error) {
    console.error('Error fetching breaks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breaks' },
      { status: 500 }
    );
  }
}

// POST - Creează o nouă pauză sau începe o pauză
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      driverId,
      vehicleId,
      breakType,
      scheduledStart,
      scheduledEnd,
      notes,
    } = body;

    // Validare
    if (!driverId || !breakType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verifică permisiuni
    const driverProfile = await prisma.driverProfile.findUnique({
      where: { id: driverId },
    });

    if (!driverProfile) {
      return NextResponse.json(
        { error: 'Driver not found' },
        { status: 404 }
      );
    }

    if (session.user.role === 'DRIVER' && driverProfile.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Calculează ore conduse înainte de pauză
    let hoursBeforeBreak = null;
    const activeSession = await prisma.drivingSession.findFirst({
      where: {
        driverId,
        status: 'ACTIVE',
      },
    });

    if (activeSession) {
      hoursBeforeBreak = (new Date().getTime() - activeSession.startTime.getTime()) / (1000 * 60 * 60);
    }

    // Obține locația curentă
    const lastGPS = await prisma.gPSTracking.findFirst({
      where: { driverId },
      orderBy: { timestamp: 'desc' },
    });

    // Creează pauza
    const driverBreak = await prisma.driverBreak.create({
      data: {
        driverId,
        vehicleId,
        breakType,
        status: 'IN_PROGRESS',
        scheduledStart,
        actualStart: new Date(),
        scheduledEnd,
        hoursBeforeBreak,
        latitude: lastGPS?.latitude,
        longitude: lastGPS?.longitude,
        notes,
      },
      include: {
        driver: {
          include: {
            user: true,
          },
        },
        vehicle: true,
      },
    });

    // Pune sesiunea de conducere în pauză
    if (activeSession) {
      await prisma.drivingSession.update({
        where: { id: activeSession.id },
        data: { status: 'PAUSED' },
      });
    }

    return NextResponse.json(driverBreak, { status: 201 });
  } catch (error) {
    console.error('Error creating break:', error);
    return NextResponse.json(
      { error: 'Failed to create break' },
      { status: 500 }
    );
  }
}

// PATCH - Actualizează o pauză (finalizare)
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, status, actualEnd } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing break ID' },
        { status: 400 }
      );
    }

    const existingBreak = await prisma.driverBreak.findUnique({
      where: { id },
      include: { driver: true },
    });

    if (!existingBreak) {
      return NextResponse.json(
        { error: 'Break not found' },
        { status: 404 }
      );
    }

    // Verifică permisiuni
    if (session.user.role === 'DRIVER' && existingBreak.driver.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const endTime = actualEnd ? new Date(actualEnd) : new Date();
    const duration = existingBreak.actualStart
      ? Math.round((endTime.getTime() - existingBreak.actualStart.getTime()) / (1000 * 60))
      : null;

    // Verifică conformitatea cu regulamentele
    let isCompliant = true;
    if (existingBreak.breakType === 'REST_BREAK' && duration && duration < 540) {
      // minim 9 ore
      isCompliant = false;
    } else if (existingBreak.breakType === 'MEAL_BREAK' && duration && duration < 45) {
      isCompliant = false;
    }

    const updatedBreak = await prisma.driverBreak.update({
      where: { id },
      data: {
        status: status || 'COMPLETED',
        actualEnd: endTime,
        duration,
        isCompliant,
      },
      include: {
        driver: {
          include: {
            user: true,
          },
        },
        vehicle: true,
      },
    });

    // Generează alertă dacă nu e conformă
    if (!isCompliant) {
      await prisma.drivingAlert.create({
        data: {
          driverId: existingBreak.driverId,
          vehicleId: existingBreak.vehicleId || '',
          type: 'BREAK_OVERDUE',
          severity: 'WARNING',
          message: `Pauză ${existingBreak.breakType} neconformă: ${duration} minute`,
          metadata: {
            breakType: existingBreak.breakType,
            duration,
            required: existingBreak.breakType === 'REST_BREAK' ? 540 : 45,
          },
        },
      });
    }

    return NextResponse.json(updatedBreak);
  } catch (error) {
    console.error('Error updating break:', error);
    return NextResponse.json(
      { error: 'Failed to update break' },
      { status: 500 }
    );
  }
}

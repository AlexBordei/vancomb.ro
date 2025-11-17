import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-instance';
import { prisma } from '@/lib/prisma';
import { $Enums } from '@prisma/client';

// GET - Obține toate poziţiile GPS recente
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !['ADMIN', 'MANAGER', 'DISPATCHER'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    const driverId = searchParams.get('driverId');
    const hours = parseInt(searchParams.get('hours') || '24');
    const limit = parseInt(searchParams.get('limit') || '100');

    const since = new Date();
    since.setHours(since.getHours() - hours);

    const where: any = {
      timestamp: {
        gte: since,
      },
    };

    if (vehicleId) where.vehicleId = vehicleId;
    if (driverId) where.driverId = driverId;

    const trackingData = await prisma.gPSTracking.findMany({
      where,
      include: {
        vehicle: {
          select: {
            plateNumber: true,
            model: true,
          },
        },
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
      orderBy: {
        timestamp: 'desc',
      },
      take: limit,
    });

    return NextResponse.json(trackingData);
  } catch (error) {
    console.error('Error fetching GPS tracking:', error);
    return NextResponse.json(
      { error: 'Failed to fetch GPS tracking data' },
      { status: 500 }
    );
  }
}

// POST - Adaugă o nouă poziție GPS (trimisă de dispozitivul GPS al vehiculului)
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
      vehicleId,
      driverId,
      latitude,
      longitude,
      altitude,
      speed,
      heading,
      accuracy,
      isMoving,
      batteryLevel,
    } = body;

    // Validare
    if (!vehicleId || !driverId || latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verifică dacă vehiculul și șoferul există
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    const driver = await prisma.driverProfile.findUnique({
      where: { id: driverId },
    });

    if (!vehicle || !driver) {
      return NextResponse.json(
        { error: 'Vehicle or driver not found' },
        { status: 404 }
      );
    }

    // Creează înregistrarea GPS
    const tracking = await prisma.gPSTracking.create({
      data: {
        vehicleId,
        driverId,
        latitude,
        longitude,
        altitude,
        speed,
        heading,
        accuracy,
        isMoving,
        batteryLevel,
        timestamp: new Date(),
      },
      include: {
        vehicle: true,
        driver: {
          include: {
            user: true,
          },
        },
      },
    });

    // Actualizează locația curentă în profilul șoferului
    await prisma.driverProfile.update({
      where: { id: driverId },
      data: {
        currentLocation: {
          latitude,
          longitude,
          timestamp: new Date(),
        },
      },
    });

    // Verifică dacă trebuie generate alerte
    await checkForAlerts(tracking);

    return NextResponse.json(tracking, { status: 201 });
  } catch (error) {
    console.error('Error creating GPS tracking:', error);
    return NextResponse.json(
      { error: 'Failed to create GPS tracking' },
      { status: 500 }
    );
  }
}

// Funcție auxiliară pentru verificarea alertelor
async function checkForAlerts(tracking: any) {
  const alerts = [];

  // Verifică viteza excesivă
  if (tracking.speed && tracking.speed > 130) {
    alerts.push({
      driverId: tracking.driverId,
      vehicleId: tracking.vehicleId,
      type: $Enums.AlertType.SPEEDING,
      severity: tracking.speed > 150 ? $Enums.AlertSeverity.CRITICAL : $Enums.AlertSeverity.WARNING,
      message: `Viteză excesivă: ${tracking.speed} km/h`,
      latitude: tracking.latitude,
      longitude: tracking.longitude,
      metadata: {
        speed: tracking.speed,
      },
    });
  }

  // Verifică timpul de conducere
  const session = await prisma.drivingSession.findFirst({
    where: {
      driverId: tracking.driverId,
      status: 'ACTIVE',
    },
  });

  if (session) {
    const drivingHours = (new Date().getTime() - session.startTime.getTime()) / (1000 * 60 * 60);

    if (drivingHours > 4.5) {
      alerts.push({
        driverId: tracking.driverId,
        vehicleId: tracking.vehicleId,
        sessionId: session.id,
        type: $Enums.AlertType.DRIVING_TIME_LIMIT,
        severity: drivingHours > 5 ? $Enums.AlertSeverity.CRITICAL : $Enums.AlertSeverity.WARNING,
        message: `Timp de conducere: ${drivingHours.toFixed(1)} ore. Pauză obligatorie necesară!`,
        latitude: tracking.latitude,
        longitude: tracking.longitude,
        metadata: {
          drivingHours,
        },
      });
    }
  }

  // Creează alertele în baza de date
  if (alerts.length > 0) {
    await prisma.drivingAlert.createMany({
      data: alerts,
    });
  }
}

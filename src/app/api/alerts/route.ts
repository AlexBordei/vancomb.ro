import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-instance';
import { prisma } from '@/lib/prisma';

// GET - Obține alertele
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
    const vehicleId = searchParams.get('vehicleId');
    const severity = searchParams.get('severity');
    const isRead = searchParams.get('isRead');
    const isResolved = searchParams.get('isResolved');
    const days = parseInt(searchParams.get('days') || '7');

    const since = new Date();
    since.setDate(since.getDate() - days);

    const where: any = {
      triggeredAt: {
        gte: since,
      },
    };

    // Dacă utilizatorul e șofer, arată doar alertele lui
    if (session.user.role === 'DRIVER') {
      const driverProfile = await prisma.driverProfile.findUnique({
        where: { userId: session.user.id },
      });
      if (driverProfile) {
        where.driverId = driverProfile.id;
      }
    } else {
      if (driverId) where.driverId = driverId;
      if (vehicleId) where.vehicleId = vehicleId;
    }

    if (severity) where.severity = severity;
    if (isRead !== null) where.isRead = isRead === 'true';
    if (isResolved !== null) where.isResolved = isResolved === 'true';

    const alerts = await prisma.drivingAlert.findMany({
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
        triggeredAt: 'desc',
      },
    });

    return NextResponse.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

// PATCH - Marchează alerta ca citită sau rezolvată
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
    const { id, isRead, isResolved } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing alert ID' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (isRead !== undefined) updateData.isRead = isRead;
    if (isResolved !== undefined) {
      updateData.isResolved = isResolved;
      if (isResolved) {
        updateData.resolvedAt = new Date();
        updateData.resolvedBy = session.user.id;
      }
    }

    const alert = await prisma.drivingAlert.update({
      where: { id },
      data: updateData,
      include: {
        driver: {
          include: {
            user: true,
          },
        },
        vehicle: true,
      },
    });

    return NextResponse.json(alert);
  } catch (error) {
    console.error('Error updating alert:', error);
    return NextResponse.json(
      { error: 'Failed to update alert' },
      { status: 500 }
    );
  }
}

// GET - Statistici alerte pentru dashboard
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !['ADMIN', 'MANAGER', 'DISPATCHER'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action } = body;

    if (action === 'statistics') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [totalAlerts, criticalAlerts, unreadAlerts, unresolvedAlerts] = await Promise.all([
        prisma.drivingAlert.count({
          where: {
            triggeredAt: { gte: today },
          },
        }),
        prisma.drivingAlert.count({
          where: {
            severity: 'CRITICAL',
            triggeredAt: { gte: today },
            isResolved: false,
          },
        }),
        prisma.drivingAlert.count({
          where: {
            isRead: false,
          },
        }),
        prisma.drivingAlert.count({
          where: {
            isResolved: false,
          },
        }),
      ]);

      // Alerte pe tip
      const alertsByType = await prisma.drivingAlert.groupBy({
        by: ['type'],
        where: {
          triggeredAt: { gte: today },
        },
        _count: true,
      });

      return NextResponse.json({
        totalAlerts,
        criticalAlerts,
        unreadAlerts,
        unresolvedAlerts,
        alertsByType,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error fetching alert statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alert statistics' },
      { status: 500 }
    );
  }
}

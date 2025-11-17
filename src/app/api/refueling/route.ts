import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-instance';
import { prisma } from '@/lib/prisma';

// GET - Obține toate alimentările
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !['ADMIN', 'MANAGER', 'DISPATCHER', 'ACCOUNTANT'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    const driverId = searchParams.get('driverId');
    const days = parseInt(searchParams.get('days') || '30');

    const since = new Date();
    since.setDate(since.getDate() - days);

    const where: any = {
      refueledAt: {
        gte: since,
      },
    };

    if (vehicleId) where.vehicleId = vehicleId;
    if (driverId) where.driverId = driverId;

    const refuelings = await prisma.refueling.findMany({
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
        refueledAt: 'desc',
      },
    });

    return NextResponse.json(refuelings);
  } catch (error) {
    console.error('Error fetching refuelings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch refuelings' },
      { status: 500 }
    );
  }
}

// POST - Adaugă o nouă alimentare (detectată din plata cu cardul)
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
      fuelType,
      liters,
      pricePerLiter,
      totalAmount,
      stationName,
      latitude,
      longitude,
      address,
      cardLastDigits,
      transactionId,
      receiptUrl,
    } = body;

    // Validare
    if (!vehicleId || !driverId || !fuelType || !liters || !pricePerLiter || !totalAmount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Calculează kilometrajul din GPS
    let odometer = null;
    let tripDistance = null;

    // Obține ultima poziție GPS
    const lastGPS = await prisma.gPSTracking.findFirst({
      where: { vehicleId },
      orderBy: { timestamp: 'desc' },
    });

    // Obține ultima alimentare pentru a calcula distanța parcursă
    const lastRefueling = await prisma.refueling.findFirst({
      where: { vehicleId },
      orderBy: { refueledAt: 'desc' },
    });

    if (lastRefueling && lastRefueling.odometer) {
      // Calculează distanța aproximativă din datele GPS între ultimele două alimentări
      const gpsData = await prisma.gPSTracking.findMany({
        where: {
          vehicleId,
          timestamp: {
            gte: lastRefueling.refueledAt,
          },
        },
        orderBy: { timestamp: 'asc' },
      });

      if (gpsData.length > 1) {
        let distance = 0;
        for (let i = 1; i < gpsData.length; i++) {
          const d = calculateDistance(
            gpsData[i - 1].latitude,
            gpsData[i - 1].longitude,
            gpsData[i].latitude,
            gpsData[i].longitude
          );
          distance += d;
        }
        tripDistance = Math.round(distance * 10) / 10;
        odometer = lastRefueling.odometer ? lastRefueling.odometer + tripDistance : tripDistance;
      }
    }

    // Creează înregistrarea de alimentare
    const refueling = await prisma.refueling.create({
      data: {
        vehicleId,
        driverId,
        fuelType,
        liters,
        pricePerLiter,
        totalAmount,
        stationName,
        latitude: latitude || lastGPS?.latitude,
        longitude: longitude || lastGPS?.longitude,
        address,
        odometer,
        tripDistance,
        cardLastDigits,
        transactionId,
        receiptUrl,
        refueledAt: new Date(),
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

    return NextResponse.json(refueling, { status: 201 });
  } catch (error) {
    console.error('Error creating refueling:', error);
    return NextResponse.json(
      { error: 'Failed to create refueling record' },
      { status: 500 }
    );
  }
}

// Funcție Haversine pentru calcularea distanței între două puncte GPS
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Raza Pământului în km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

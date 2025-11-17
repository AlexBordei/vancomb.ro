import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireReadPermission } from '@/lib/auth-utils';
import { Permission, OrderStatus } from '@prisma/client';

// GET /api/orders/active - Obține toate comenzile active (în livrare)
export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.ORDER_READ);
  if (user instanceof NextResponse) return user;

  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    // Query pentru comenzile în livrare (status IN_TRANSIT)
    const where = {
      status: OrderStatus.IN_TRANSIT,
      ...(orderId ? { id: orderId } : {}),
    };

    const activeOrders = await prisma.order.findMany({
      where,
      include: {
        driver: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        vehicle: {
          select: {
            id: true,
            plateNumber: true,
            model: true,
          },
        },
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });

    // Transformă datele pentru a include informații despre rută
    const ordersWithRouteInfo = activeOrders.map(order => {
      // Parse coordonatele din deliveryLocation (stocate ca JSON)
      const parseLocation = (location: any): [number, number] | null => {
        if (!location) return null;

        // Dacă e JSON object cu lat și lng
        if (typeof location === 'object' && location.lat && location.lng) {
          return [parseFloat(location.lat), parseFloat(location.lng)];
        }

        // Dacă e string în format "lat,lng"
        if (typeof location === 'string') {
          const parts = location.split(',').map(p => parseFloat(p.trim()));
          if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            return [parts[0], parts[1]];
          }
        }

        return null;
      };

      // Start location - folosim o locație default (București centru) sau driver location
      const startLocation: [number, number] = [44.4268, 26.1025]; // București centru
      const destinationLocation = parseLocation(order.deliveryLocation);

      // Pentru locația curentă, în mod ideal ai avea tracking GPS în timp real
      // Pentru demo, punem un punct intermediar
      const currentLocation = startLocation && destinationLocation
        ? [
            (startLocation[0] + destinationLocation[0]) / 2,
            (startLocation[1] + destinationLocation[1]) / 2,
          ] as [number, number]
        : startLocation;

      // Generează o rută simplă (în producție ar fi din Google Maps/HERE/etc)
      const route = startLocation && destinationLocation
        ? [
            startLocation,
            currentLocation || startLocation,
            destinationLocation,
          ]
        : [];

      // Calculează ETA (estimare simplă - în producție ar fi bazată pe trafic real)
      const estimatedArrival = order.startedAt
        ? new Date(order.startedAt.getTime() + 60 * 60 * 1000) // +1 oră
        : null;

      return {
        id: order.id,
        driverId: order.driver?.user.id || '',
        driverName: order.driver?.user.name || 'Necunoscut',
        vehicleId: order.vehicle?.id || '',
        vehiclePlate: order.vehicle?.plateNumber || 'N/A',
        vehicleModel: order.vehicle?.model || 'N/A',
        status: order.status,
        startLocation,
        destinationLocation,
        currentLocation,
        route,
        customerName: order.client?.name || 'Client necunoscut',
        customerPhone: order.client?.phone || '',
        deliveryAddress: order.deliveryAddress,
        startedAt: order.startedAt,
        estimatedArrival,
        quantity: order.quantity,
        price: order.price,
      };
    });

    return NextResponse.json(ordersWithRouteInfo);
  } catch (error) {
    console.error('Error fetching active orders:', error);
    return NextResponse.json(
      { error: 'Eroare la încărcarea comenzilor active' },
      { status: 500 }
    );
  }
}

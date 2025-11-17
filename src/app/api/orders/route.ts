import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  requireAuth,
  requireReadPermission,
  requireWritePermission,
  filterDataByRole,
} from '@/lib/auth-utils'
import { Permission } from '@prisma/client'

// GET /api/orders - Obține toate comenzile (filtrate pe baza rolului)
export async function GET(request: NextRequest) {
  const user = await requireReadPermission(Permission.ORDER_READ)
  if (user instanceof NextResponse) return user

  try {
    const orders = await prisma.order.findMany({
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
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
        vehicle: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Filtrează comenzile bazate pe rolul utilizatorului
    const filteredOrders = filterDataByRole(orders, user)

    return NextResponse.json(filteredOrders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Eroare la încărcarea comenzilor' },
      { status: 500 }
    )
  }
}

// POST /api/orders - Creează o comandă nouă
export async function POST(request: NextRequest) {
  const user = await requireWritePermission(Permission.ORDER_CREATE)
  if (user instanceof NextResponse) return user

  try {
    const body = await request.json()
    const { deliveryAddress, deliveryLocation, quantity, price, notes } = body

    if (!deliveryAddress || !quantity || !price) {
      return NextResponse.json(
        { error: 'Câmpuri obligatorii lipsă' },
        { status: 400 }
      )
    }

    const order = await prisma.order.create({
      data: {
        clientId: user.id,
        deliveryAddress,
        deliveryLocation,
        quantity: parseFloat(quantity),
        price: parseFloat(price),
        notes,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Eroare la crearea comenzii' },
      { status: 500 }
    )
  }
}

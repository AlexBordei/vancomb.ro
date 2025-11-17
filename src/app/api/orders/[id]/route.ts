import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  requireReadPermission,
  requireWritePermission,
  requireDeletePermission,
  canAccessUserData,
} from '@/lib/auth-utils'
import { Permission, UserRole, OrderStatus } from '@prisma/client'

// GET /api/orders/[id] - Obține o comandă specifică
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireReadPermission(Permission.ORDER_READ)
  if (user instanceof NextResponse) return user

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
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
        vehicle: true,
      },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Comanda nu a fost găsită' },
        { status: 404 }
      )
    }

    // Verifică dacă utilizatorul poate accesa această comandă
    if (user.role === UserRole.CLIENT && order.clientId !== user.id) {
      return NextResponse.json(
        { error: 'Nu aveți acces la această comandă' },
        { status: 403 }
      )
    }

    if (user.role === UserRole.DRIVER && order.driverId !== user.id) {
      return NextResponse.json(
        { error: 'Nu aveți acces la această comandă' },
        { status: 403 }
      )
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Eroare la încărcarea comenzii' },
      { status: 500 }
    )
  }
}

// PATCH /api/orders/[id] - Actualizează o comandă
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireWritePermission(Permission.ORDER_UPDATE)
  if (user instanceof NextResponse) return user

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Comanda nu a fost găsită' },
        { status: 404 }
      )
    }

    // Verifică dacă utilizatorul poate actualiza această comandă
    if (user.role === UserRole.CLIENT && order.clientId !== user.id) {
      return NextResponse.json(
        { error: 'Nu aveți permisiunea de a actualiza această comandă' },
        { status: 403 }
      )
    }

    if (user.role === UserRole.DRIVER && order.driverId !== user.id) {
      return NextResponse.json(
        { error: 'Nu aveți permisiunea de a actualiza această comandă' },
        { status: 403 }
      )
    }

    const body = await request.json()

    // Șoferii pot actualiza doar statusul și notele
    if (user.role === UserRole.DRIVER) {
      const { status, notes, startedAt, deliveredAt } = body
      const updatedOrder = await prisma.order.update({
        where: { id: params.id },
        data: {
          status,
          notes,
          startedAt,
          deliveredAt,
        },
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
      })

      return NextResponse.json(updatedOrder)
    }

    // Alți utilizatori pot actualiza mai multe câmpuri
    const previousOrder = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        driver: {
          include: {
            user: true,
          },
        },
      },
    })

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: body,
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
    })

    // Trigger notificări când statusul se schimbă
    const { orderNotifications } = await import('@/lib/notifications')

    // Notifică șoferul când i se asignează o comandă
    if (body.driverId && body.driverId !== previousOrder?.driverId) {
      orderNotifications.notifyDriverOrderAssigned(
        body.driverId,
        updatedOrder.id,
        {
          customerName: updatedOrder.client?.name || 'Client necunoscut',
          address: updatedOrder.deliveryAddress,
          quantity: updatedOrder.quantity,
        }
      )
    }

    // Notifică adminii când șoferul începe comanda
    if (body.status === OrderStatus.IN_TRANSIT && previousOrder?.status !== OrderStatus.IN_TRANSIT) {
      // Găsește toți adminii
      const admins = await prisma.user.findMany({
        where: { role: 'ADMIN' },
        select: { id: true },
      })

      const driverName = updatedOrder.driver?.user?.name || 'Șofer necunoscut'

      // Notifică fiecare admin
      admins.forEach(admin => {
        orderNotifications.notifyAdminOrderStarted(
          admin.id,
          updatedOrder.id,
          driverName
        )
      })
    }

    return NextResponse.json(updatedOrder)
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Eroare la actualizarea comenzii' },
      { status: 500 }
    )
  }
}

// DELETE /api/orders/[id] - Șterge o comandă
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireDeletePermission(Permission.ORDER_DELETE)
  if (user instanceof NextResponse) return user

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Comanda nu a fost găsită' },
        { status: 404 }
      )
    }

    await prisma.order.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Comanda a fost ștearsă' })
  } catch (error) {
    console.error('Error deleting order:', error)
    return NextResponse.json(
      { error: 'Eroare la ștergerea comenzii' },
      { status: 500 }
    )
  }
}

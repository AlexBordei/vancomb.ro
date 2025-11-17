import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-utils'
import { UserRole, Permission, AccessLevel } from '@prisma/client'

// GET /api/users/[id]/permissions - Obține permisiunile unui utilizator
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireRole([UserRole.ADMIN, UserRole.MANAGER])
  if (user instanceof NextResponse) return user

  try {
    const userPermissions = await prisma.userPermission.findMany({
      where: { userId: params.id },
      orderBy: { permission: 'asc' },
    })

    return NextResponse.json(userPermissions)
  } catch (error) {
    console.error('Error fetching user permissions:', error)
    return NextResponse.json(
      { error: 'Eroare la încărcarea permisiunilor' },
      { status: 500 }
    )
  }
}

// POST /api/users/[id]/permissions - Adaugă o permisiune unui utilizator
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireRole(UserRole.ADMIN)
  if (user instanceof NextResponse) return user

  try {
    const body = await request.json()
    const { permission, accessLevel } = body

    if (!permission || !accessLevel) {
      return NextResponse.json(
        { error: 'Permisiunea și nivelul de acces sunt obligatorii' },
        { status: 400 }
      )
    }

    // Verifică dacă permisiunea există deja
    const existingPermission = await prisma.userPermission.findUnique({
      where: {
        userId_permission: {
          userId: params.id,
          permission: permission as Permission,
        },
      },
    })

    if (existingPermission) {
      // Actualizează permisiunea existentă
      const updatedPermission = await prisma.userPermission.update({
        where: {
          userId_permission: {
            userId: params.id,
            permission: permission as Permission,
          },
        },
        data: {
          accessLevel: accessLevel as AccessLevel,
        },
      })

      return NextResponse.json(updatedPermission)
    }

    // Creează permisiunea nouă
    const newPermission = await prisma.userPermission.create({
      data: {
        userId: params.id,
        permission: permission as Permission,
        accessLevel: accessLevel as AccessLevel,
      },
    })

    return NextResponse.json(newPermission, { status: 201 })
  } catch (error) {
    console.error('Error creating user permission:', error)
    return NextResponse.json(
      { error: 'Eroare la crearea permisiunii' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/[id]/permissions - Șterge o permisiune a unui utilizator
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  const user = await requireRole(UserRole.ADMIN)
  if (user instanceof NextResponse) return user

  try {
    const { searchParams } = new URL(request.url)
    const permission = searchParams.get('permission')

    if (!permission) {
      return NextResponse.json(
        { error: 'Permisiunea este obligatorie' },
        { status: 400 }
      )
    }

    await prisma.userPermission.delete({
      where: {
        userId_permission: {
          userId: params.id,
          permission: permission as Permission,
        },
      },
    })

    return NextResponse.json({ message: 'Permisiunea a fost ștearsă' })
  } catch (error) {
    console.error('Error deleting user permission:', error)
    return NextResponse.json(
      { error: 'Eroare la ștergerea permisiunii' },
      { status: 500 }
    )
  }
}

import { auth } from './auth-instance'
import { NextResponse } from 'next/server'
import { UserRole, Permission } from '@prisma/client'
import { hasPermission, canRead, canWrite, canDelete } from './permissions'

// Obține sesiunea curentă
export async function getCurrentUser() {
  const session = await auth()
  return session?.user
}

// Verifică dacă utilizatorul este autentificat
export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }
  return user
}

// Verifică dacă utilizatorul are un rol specific
export async function requireRole(roles: UserRole | UserRole[]) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }

  const allowedRoles = Array.isArray(roles) ? roles : [roles]
  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json(
      { error: 'Nu aveți permisiunea necesară' },
      { status: 403 }
    )
  }

  return user
}

// Verifică dacă utilizatorul are o permisiune specifică
export async function requirePermission(permission: Permission) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }

  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  if (!hasPermission(user.role, permission, userPermissions)) {
    return NextResponse.json(
      { error: 'Nu aveți permisiunea necesară' },
      { status: 403 }
    )
  }

  return user
}

// Verifică dacă utilizatorul poate citi o resursă
export async function requireReadPermission(permission: Permission) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }

  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  if (!canRead(user.role, permission, userPermissions)) {
    return NextResponse.json(
      { error: 'Nu aveți permisiunea de citire' },
      { status: 403 }
    )
  }

  return user
}

// Verifică dacă utilizatorul poate scrie o resursă
export async function requireWritePermission(permission: Permission) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }

  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  if (!canWrite(user.role, permission, userPermissions)) {
    return NextResponse.json(
      { error: 'Nu aveți permisiunea de scriere' },
      { status: 403 }
    )
  }

  return user
}

// Verifică dacă utilizatorul poate șterge o resursă
export async function requireDeletePermission(permission: Permission) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })
  }

  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  if (!canDelete(user.role, permission, userPermissions)) {
    return NextResponse.json(
      { error: 'Nu aveți permisiunea de ștergere' },
      { status: 403 }
    )
  }

  return user
}

// Verifică dacă utilizatorul poate accesa datele altui utilizator
export async function canAccessUserData(
  targetUserId: string,
  permission: Permission
) {
  const user = await getCurrentUser()
  if (!user) {
    return false
  }

  // Admin poate accesa orice
  if (user.role === UserRole.ADMIN) {
    return true
  }

  // Utilizatorul își poate accesa propriile date
  if (user.id === targetUserId) {
    return true
  }

  // Verifică permisiunea
  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  return hasPermission(user.role, permission, userPermissions)
}

// Filtrează datele bazate pe rolul utilizatorului
export function filterDataByRole<T extends { clientId?: string | null; driverId?: string | null }>(
  data: T[],
  user: { id: string; role: UserRole }
): T[] {
  switch (user.role) {
    case UserRole.ADMIN:
    case UserRole.MANAGER:
    case UserRole.DISPATCHER:
    case UserRole.ACCOUNTANT:
      // Aceste roluri pot vedea toate datele
      return data

    case UserRole.CLIENT:
      // Clienții văd doar comenzile proprii
      return data.filter(item => item.clientId === user.id)

    case UserRole.DRIVER:
      // Șoferii văd doar comenzile atribuite lor
      return data.filter(item => item.driverId === user.id)

    default:
      return []
  }
}

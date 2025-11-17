'use client'

import { useSession } from 'next-auth/react'
import { Permission, UserRole } from '@prisma/client'
import { hasPermission, canRead, canWrite, canDelete } from '@/lib/permissions'

interface PermissionGuardProps {
  children: React.ReactNode
  permission?: Permission
  role?: UserRole | UserRole[]
  requireRead?: Permission
  requireWrite?: Permission
  requireDelete?: Permission
  fallback?: React.ReactNode
}

export function PermissionGuard({
  children,
  permission,
  role,
  requireRead,
  requireWrite,
  requireDelete,
  fallback = null,
}: PermissionGuardProps) {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return <div>Se încarcă...</div>
  }

  if (!session?.user) {
    return <>{fallback}</>
  }

  const user = session.user
  const userPermissions = user.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  // Verifică rolul
  if (role) {
    const allowedRoles = Array.isArray(role) ? role : [role]
    if (!allowedRoles.includes(user.role)) {
      return <>{fallback}</>
    }
  }

  // Verifică permisiunea generală
  if (permission && !hasPermission(user.role, permission, userPermissions)) {
    return <>{fallback}</>
  }

  // Verifică permisiunea de citire
  if (requireRead && !canRead(user.role, requireRead, userPermissions)) {
    return <>{fallback}</>
  }

  // Verifică permisiunea de scriere
  if (requireWrite && !canWrite(user.role, requireWrite, userPermissions)) {
    return <>{fallback}</>
  }

  // Verifică permisiunea de ștergere
  if (requireDelete && !canDelete(user.role, requireDelete, userPermissions)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

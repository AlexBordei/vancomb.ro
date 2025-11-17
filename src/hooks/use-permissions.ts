'use client'

import { useSession } from 'next-auth/react'
import { Permission, UserRole } from '@prisma/client'
import { hasPermission, canRead, canWrite, canDelete, getAccessLevel } from '@/lib/permissions'

export function usePermissions() {
  const { data: session } = useSession()

  const user = session?.user
  const userPermissions = user?.permissions?.map(p => ({
    permission: p.permission,
    accessLevel: p.accessLevel,
  }))

  return {
    user,
    isAuthenticated: !!user,
    role: user?.role,

    // Verifică dacă utilizatorul are un rol specific
    hasRole: (role: UserRole | UserRole[]) => {
      if (!user) return false
      const roles = Array.isArray(role) ? role : [role]
      return roles.includes(user.role)
    },

    // Verifică dacă utilizatorul are o permisiune
    hasPermission: (permission: Permission) => {
      if (!user) return false
      return hasPermission(user.role, permission, userPermissions)
    },

    // Verifică dacă utilizatorul poate citi
    canRead: (permission: Permission) => {
      if (!user) return false
      return canRead(user.role, permission, userPermissions)
    },

    // Verifică dacă utilizatorul poate scrie
    canWrite: (permission: Permission) => {
      if (!user) return false
      return canWrite(user.role, permission, userPermissions)
    },

    // Verifică dacă utilizatorul poate șterge
    canDelete: (permission: Permission) => {
      if (!user) return false
      return canDelete(user.role, permission, userPermissions)
    },

    // Obține nivelul de acces pentru o permisiune
    getAccessLevel: (permission: Permission) => {
      if (!user) return null
      return getAccessLevel(user.role, permission, userPermissions)
    },

    // Verifică dacă utilizatorul este admin
    isAdmin: user?.role === UserRole.ADMIN,

    // Verifică dacă utilizatorul este manager sau mai sus
    isManagerOrAbove: user?.role === UserRole.ADMIN || user?.role === UserRole.MANAGER,

    // Verifică dacă utilizatorul poate gestiona comenzi
    canManageOrders: () => {
      if (!user) return false
      return ([UserRole.ADMIN, UserRole.MANAGER, UserRole.DISPATCHER] as UserRole[]).includes(user.role)
    },

    // Verifică dacă utilizatorul poate gestiona utilizatori
    canManageUsers: () => {
      if (!user) return false
      return ([UserRole.ADMIN, UserRole.MANAGER] as UserRole[]).includes(user.role)
    },

    // Verifică dacă utilizatorul poate vedea rapoarte financiare
    canViewFinancialReports: () => {
      if (!user) return false
      return ([UserRole.ADMIN, UserRole.MANAGER, UserRole.ACCOUNTANT] as UserRole[]).includes(user.role)
    },
  }
}

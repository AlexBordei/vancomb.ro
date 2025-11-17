import { UserRole, Permission, AccessLevel } from '@prisma/client'

// Mapare permisiuni per rol
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    // Acces complet la toate permisiunile
    Permission.ORDER_CREATE,
    Permission.ORDER_READ,
    Permission.ORDER_UPDATE,
    Permission.ORDER_DELETE,
    Permission.ORDER_ASSIGN,
    Permission.CLIENT_CREATE,
    Permission.CLIENT_READ,
    Permission.CLIENT_UPDATE,
    Permission.CLIENT_DELETE,
    Permission.DRIVER_CREATE,
    Permission.DRIVER_READ,
    Permission.DRIVER_UPDATE,
    Permission.DRIVER_DELETE,
    Permission.VEHICLE_CREATE,
    Permission.VEHICLE_READ,
    Permission.VEHICLE_UPDATE,
    Permission.VEHICLE_DELETE,
    Permission.REPORT_VIEW,
    Permission.REPORT_EXPORT,
    Permission.REPORT_FINANCIAL,
    Permission.USER_CREATE,
    Permission.USER_READ,
    Permission.USER_UPDATE,
    Permission.USER_DELETE,
    Permission.USER_MANAGE_ROLES,
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_UPDATE,
    Permission.TRACKING_VIEW,
    Permission.TRACKING_MANAGE,
  ],

  MANAGER: [
    // Gestionează operațiuni și utilizatori
    Permission.ORDER_CREATE,
    Permission.ORDER_READ,
    Permission.ORDER_UPDATE,
    Permission.ORDER_DELETE,
    Permission.ORDER_ASSIGN,
    Permission.CLIENT_CREATE,
    Permission.CLIENT_READ,
    Permission.CLIENT_UPDATE,
    Permission.DRIVER_READ,
    Permission.DRIVER_UPDATE,
    Permission.VEHICLE_READ,
    Permission.VEHICLE_UPDATE,
    Permission.REPORT_VIEW,
    Permission.REPORT_EXPORT,
    Permission.REPORT_FINANCIAL,
    Permission.USER_READ,
    Permission.USER_UPDATE,
    Permission.SETTINGS_VIEW,
    Permission.TRACKING_VIEW,
    Permission.TRACKING_MANAGE,
  ],

  DISPATCHER: [
    // Gestionează comenzi și șoferi
    Permission.ORDER_CREATE,
    Permission.ORDER_READ,
    Permission.ORDER_UPDATE,
    Permission.ORDER_ASSIGN,
    Permission.CLIENT_READ,
    Permission.DRIVER_READ,
    Permission.DRIVER_UPDATE,
    Permission.VEHICLE_READ,
    Permission.TRACKING_VIEW,
    Permission.TRACKING_MANAGE,
  ],

  DRIVER: [
    // Vede și actualizează doar comenzile proprii
    Permission.ORDER_READ,
    Permission.ORDER_UPDATE,
    Permission.TRACKING_VIEW,
  ],

  CLIENT: [
    // Vede doar comenzile proprii
    Permission.ORDER_CREATE,
    Permission.ORDER_READ,
  ],

  ACCOUNTANT: [
    // Acces la rapoarte și facturi
    Permission.ORDER_READ,
    Permission.CLIENT_READ,
    Permission.REPORT_VIEW,
    Permission.REPORT_EXPORT,
    Permission.REPORT_FINANCIAL,
  ],
}

// Mapare nivel acces per rol pentru fiecare permisiune
export const ROLE_ACCESS_LEVELS: Record<
  UserRole,
  Partial<Record<Permission, AccessLevel>>
> = {
  ADMIN: {
    // Admin are FULL pe toate
    [Permission.ORDER_CREATE]: AccessLevel.FULL,
    [Permission.ORDER_READ]: AccessLevel.FULL,
    [Permission.ORDER_UPDATE]: AccessLevel.FULL,
    [Permission.ORDER_DELETE]: AccessLevel.FULL,
    [Permission.ORDER_ASSIGN]: AccessLevel.FULL,
    [Permission.CLIENT_CREATE]: AccessLevel.FULL,
    [Permission.CLIENT_READ]: AccessLevel.FULL,
    [Permission.CLIENT_UPDATE]: AccessLevel.FULL,
    [Permission.CLIENT_DELETE]: AccessLevel.FULL,
    [Permission.DRIVER_CREATE]: AccessLevel.FULL,
    [Permission.DRIVER_READ]: AccessLevel.FULL,
    [Permission.DRIVER_UPDATE]: AccessLevel.FULL,
    [Permission.DRIVER_DELETE]: AccessLevel.FULL,
    [Permission.VEHICLE_CREATE]: AccessLevel.FULL,
    [Permission.VEHICLE_READ]: AccessLevel.FULL,
    [Permission.VEHICLE_UPDATE]: AccessLevel.FULL,
    [Permission.VEHICLE_DELETE]: AccessLevel.FULL,
    [Permission.REPORT_VIEW]: AccessLevel.FULL,
    [Permission.REPORT_EXPORT]: AccessLevel.FULL,
    [Permission.REPORT_FINANCIAL]: AccessLevel.FULL,
    [Permission.USER_CREATE]: AccessLevel.FULL,
    [Permission.USER_READ]: AccessLevel.FULL,
    [Permission.USER_UPDATE]: AccessLevel.FULL,
    [Permission.USER_DELETE]: AccessLevel.FULL,
    [Permission.USER_MANAGE_ROLES]: AccessLevel.FULL,
    [Permission.SETTINGS_VIEW]: AccessLevel.FULL,
    [Permission.SETTINGS_UPDATE]: AccessLevel.FULL,
    [Permission.TRACKING_VIEW]: AccessLevel.FULL,
    [Permission.TRACKING_MANAGE]: AccessLevel.FULL,
  },

  MANAGER: {
    [Permission.ORDER_CREATE]: AccessLevel.FULL,
    [Permission.ORDER_READ]: AccessLevel.FULL,
    [Permission.ORDER_UPDATE]: AccessLevel.FULL,
    [Permission.ORDER_DELETE]: AccessLevel.FULL,
    [Permission.ORDER_ASSIGN]: AccessLevel.FULL,
    [Permission.CLIENT_CREATE]: AccessLevel.FULL,
    [Permission.CLIENT_READ]: AccessLevel.FULL,
    [Permission.CLIENT_UPDATE]: AccessLevel.FULL,
    [Permission.DRIVER_READ]: AccessLevel.FULL,
    [Permission.DRIVER_UPDATE]: AccessLevel.WRITE,
    [Permission.VEHICLE_READ]: AccessLevel.FULL,
    [Permission.VEHICLE_UPDATE]: AccessLevel.WRITE,
    [Permission.REPORT_VIEW]: AccessLevel.FULL,
    [Permission.REPORT_EXPORT]: AccessLevel.FULL,
    [Permission.REPORT_FINANCIAL]: AccessLevel.FULL,
    [Permission.USER_READ]: AccessLevel.READ,
    [Permission.USER_UPDATE]: AccessLevel.WRITE,
    [Permission.SETTINGS_VIEW]: AccessLevel.READ,
    [Permission.TRACKING_VIEW]: AccessLevel.FULL,
    [Permission.TRACKING_MANAGE]: AccessLevel.FULL,
  },

  DISPATCHER: {
    [Permission.ORDER_CREATE]: AccessLevel.WRITE,
    [Permission.ORDER_READ]: AccessLevel.READ,
    [Permission.ORDER_UPDATE]: AccessLevel.WRITE,
    [Permission.ORDER_ASSIGN]: AccessLevel.WRITE,
    [Permission.CLIENT_READ]: AccessLevel.READ,
    [Permission.DRIVER_READ]: AccessLevel.READ,
    [Permission.DRIVER_UPDATE]: AccessLevel.WRITE,
    [Permission.VEHICLE_READ]: AccessLevel.READ,
    [Permission.TRACKING_VIEW]: AccessLevel.READ,
    [Permission.TRACKING_MANAGE]: AccessLevel.WRITE,
  },

  DRIVER: {
    [Permission.ORDER_READ]: AccessLevel.READ,
    [Permission.ORDER_UPDATE]: AccessLevel.WRITE,
    [Permission.TRACKING_VIEW]: AccessLevel.READ,
  },

  CLIENT: {
    [Permission.ORDER_CREATE]: AccessLevel.WRITE,
    [Permission.ORDER_READ]: AccessLevel.READ,
  },

  ACCOUNTANT: {
    [Permission.ORDER_READ]: AccessLevel.READ,
    [Permission.CLIENT_READ]: AccessLevel.READ,
    [Permission.REPORT_VIEW]: AccessLevel.READ,
    [Permission.REPORT_EXPORT]: AccessLevel.WRITE,
    [Permission.REPORT_FINANCIAL]: AccessLevel.FULL,
  },
}

// Verifică dacă un utilizator are o permisiune
export function hasPermission(
  userRole: UserRole,
  permission: Permission,
  customPermissions?: { permission: Permission; accessLevel: AccessLevel }[]
): boolean {
  // Verifică permisiunile custom ale utilizatorului
  if (customPermissions) {
    const customPerm = customPermissions.find(p => p.permission === permission)
    if (customPerm && customPerm.accessLevel !== AccessLevel.NONE) {
      return true
    }
  }

  // Verifică permisiunile rolului
  return ROLE_PERMISSIONS[userRole]?.includes(permission) ?? false
}

// Obține nivelul de acces pentru o permisiune
export function getAccessLevel(
  userRole: UserRole,
  permission: Permission,
  customPermissions?: { permission: Permission; accessLevel: AccessLevel }[]
): AccessLevel {
  // Verifică permisiunile custom ale utilizatorului
  if (customPermissions) {
    const customPerm = customPermissions.find(p => p.permission === permission)
    if (customPerm) {
      return customPerm.accessLevel
    }
  }

  // Returnează nivelul de acces al rolului
  return ROLE_ACCESS_LEVELS[userRole]?.[permission] ?? AccessLevel.NONE
}

// Verifică dacă un utilizator poate șterge
export function canDelete(
  userRole: UserRole,
  permission: Permission,
  customPermissions?: { permission: Permission; accessLevel: AccessLevel }[]
): boolean {
  const level = getAccessLevel(userRole, permission, customPermissions)
  return level === AccessLevel.FULL
}

// Verifică dacă un utilizator poate scrie
export function canWrite(
  userRole: UserRole,
  permission: Permission,
  customPermissions?: { permission: Permission; accessLevel: AccessLevel }[]
): boolean {
  const level = getAccessLevel(userRole, permission, customPermissions)
  return level === AccessLevel.FULL || level === AccessLevel.WRITE
}

// Verifică dacă un utilizator poate citi
export function canRead(
  userRole: UserRole,
  permission: Permission,
  customPermissions?: { permission: Permission; accessLevel: AccessLevel }[]
): boolean {
  const level = getAccessLevel(userRole, permission, customPermissions)
  return level !== AccessLevel.NONE
}

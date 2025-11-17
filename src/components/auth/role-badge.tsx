'use client'

import { UserRole } from '@prisma/client'
import { Badge } from '@/components/ui/badge'

interface RoleBadgeProps {
  role: UserRole
}

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.MANAGER]: 'Manager',
  [UserRole.DISPATCHER]: 'Dispecer',
  [UserRole.DRIVER]: 'Șofer',
  [UserRole.CLIENT]: 'Client',
  [UserRole.ACCOUNTANT]: 'Contabil',
}

const ROLE_VARIANTS: Record<UserRole, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  [UserRole.ADMIN]: 'destructive',
  [UserRole.MANAGER]: 'default',
  [UserRole.DISPATCHER]: 'secondary',
  [UserRole.DRIVER]: 'outline',
  [UserRole.CLIENT]: 'outline',
  [UserRole.ACCOUNTANT]: 'secondary',
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <Badge variant={ROLE_VARIANTS[role]}>
      {ROLE_LABELS[role]}
    </Badge>
  )
}

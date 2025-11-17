'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Truck,
  Route,
  Users,
  BarChart3,
  Settings,
  Fuel,
  MapPin,
  Navigation,
  Calendar
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Comenzi', href: '/orders', icon: Package },
  { name: 'Livrări Active', href: '/active-deliveries', icon: Navigation },
  { name: 'Calendar Disponibilitate', href: '/availability', icon: Calendar },
  { name: 'Flota Camioane', href: '/trucks', icon: Truck },
  { name: 'Planificare Rute', href: '/routes', icon: Route },
  { name: 'Tracking Live', href: '/tracking', icon: MapPin },
  { name: 'Șoferi', href: '/drivers', icon: Users },
  { name: 'Rapoarte', href: '/reports', icon: BarChart3 },
  { name: 'Setări', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-gray-50 dark:bg-gray-900">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Fuel className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            GasFlow
          </h1>
          <p className="text-xs text-gray-500">Management Livrări</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
            AB
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              Admin User
            </p>
            <p className="text-xs text-gray-500">admin@gasflow.ro</p>
          </div>
        </div>
      </div>
    </div>
  );
}

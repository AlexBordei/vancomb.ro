'use client';

import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  type Notification,
} from '@/lib/notifications';

interface NotificationBellProps {
  userId: string;
  onNotificationClick?: (notification: Notification) => void;
}

export default function NotificationBell({ userId, onNotificationClick }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Load notifications
  const loadNotifications = () => {
    const userNotifs = getUserNotifications(userId);
    setNotifications(userNotifs);
    setUnreadCount(userNotifs.filter(n => !n.read).length);
  };

  useEffect(() => {
    setIsMounted(true);
    loadNotifications();

    // Listen for new notifications
    const handleNewNotification = (event: any) => {
      if (event.detail.userId === userId) {
        loadNotifications();
        // Play notification sound (optional)
        playNotificationSound();
      }
    };

    window.addEventListener('new-notification', handleNewNotification);

    // Refresh every 30 seconds
    const interval = setInterval(loadNotifications, 30000);

    return () => {
      window.removeEventListener('new-notification', handleNewNotification);
      clearInterval(interval);
    };
  }, [userId]);

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    loadNotifications();

    if (onNotificationClick) {
      onNotificationClick(notification);
    }

    // Handle different notification types
    if (notification.data?.action === 'view_order') {
      window.location.href = `/orders?id=${notification.data.orderId}`;
    } else if (notification.data?.action === 'track_order') {
      window.location.href = `/tracking?order=${notification.data.orderId}`;
    }
  };

  const handleMarkAllRead = () => {
    markAllAsRead(userId);
    loadNotifications();
  };

  const playNotificationSound = () => {
    // Optional: play a subtle notification sound
    // const audio = new Audio('/notification.mp3');
    // audio.play().catch(() => {});
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'order_assigned':
        return '📦';
      case 'order_started':
        return '🚚';
      case 'order_completed':
        return '✅';
      case 'alert':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  const formatTime = (date: Date) => {
    // Prevent hydration mismatch by only computing on client
    if (!isMounted) return '';

    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Acum';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}z`;
  };

  // Don't render until mounted to prevent hydration issues
  if (!isMounted) {
    return (
      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notificări</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 text-xs"
              onClick={handleMarkAllRead}
            >
              Marchează toate ca citite
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <div className="p-4 text-center text-sm text-gray-500">
            Nu ai notificări
          </div>
        ) : (
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.slice(0, 10).map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`flex flex-col items-start p-3 cursor-pointer ${
                  !notification.read ? 'bg-blue-50 dark:bg-blue-950' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start gap-2 w-full">
                  <span className="text-xl flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm truncate">
                        {notification.title}
                      </p>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        {formatTime(notification.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {notification.message}
                    </p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}

        {notifications.length > 10 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-center text-sm text-blue-600 cursor-pointer">
              Vezi toate notificările
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Sistem de notificări pentru aplicație
 * Suportă notificări in-app și Push Notifications (când sunt configurate)
 */

export interface Notification {
  id: string;
  userId: string;
  type: 'order_assigned' | 'order_started' | 'order_completed' | 'alert' | 'info';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: Date;
}

// Simulare storage pentru notificări (în producție ar fi în DB)
let notifications: Notification[] = [];

/**
 * Creează o notificare nouă
 */
export function createNotification(
  userId: string,
  type: Notification['type'],
  title: string,
  message: string,
  data?: any
): Notification {
  const notification: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type,
    title,
    message,
    data,
    read: false,
    createdAt: new Date(),
  };

  notifications.push(notification);

  // Trigger push notification dacă browserul suportă
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/logo.png',
        badge: '/badge.png',
      });
    }
  }

  // Trigger event custom pentru UI updates
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('new-notification', { detail: notification }));
  }

  return notification;
}

/**
 * Obține notificările unui utilizator
 */
export function getUserNotifications(userId: string, unreadOnly = false): Notification[] {
  return notifications.filter(n =>
    n.userId === userId && (!unreadOnly || !n.read)
  );
}

/**
 * Marchează o notificare ca citită
 */
export function markAsRead(notificationId: string): void {
  const notification = notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
  }
}

/**
 * Marchează toate notificările unui user ca citite
 */
export function markAllAsRead(userId: string): void {
  notifications.forEach(n => {
    if (n.userId === userId) {
      n.read = true;
    }
  });
}

/**
 * Șterge o notificare
 */
export function deleteNotification(notificationId: string): void {
  notifications = notifications.filter(n => n.id !== notificationId);
}

/**
 * Cere permisiune pentru notificări push
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission !== 'denied') {
    return await Notification.requestPermission();
  }

  return Notification.permission;
}

/**
 * Notificări specifice pentru comenzi
 */
export const orderNotifications = {
  /**
   * Notifică șoferul când i-a fost asignată o comandă
   */
  notifyDriverOrderAssigned(driverId: string, orderId: string, orderDetails: any) {
    return createNotification(
      driverId,
      'order_assigned',
      'Comandă Nouă Asignată!',
      `Ai primit comanda #${orderId.slice(0, 8)}. Client: ${orderDetails.customerName}, ${orderDetails.address}`,
      {
        orderId,
        orderDetails,
        action: 'view_order',
      }
    );
  },

  /**
   * Notifică adminii când un șofer a început o comandă
   */
  notifyAdminOrderStarted(adminId: string, orderId: string, driverName: string) {
    return createNotification(
      adminId,
      'order_started',
      'Comandă Începută',
      `${driverName} a început livrarea comenzii #${orderId.slice(0, 8)}`,
      {
        orderId,
        driverName,
        action: 'track_order',
      }
    );
  },

  /**
   * Notifică când o comandă a fost completată
   */
  notifyOrderCompleted(userId: string, orderId: string, details: string) {
    return createNotification(
      userId,
      'order_completed',
      'Comandă Completată',
      `Comanda #${orderId.slice(0, 8)} a fost livrată cu succes. ${details}`,
      {
        orderId,
        action: 'view_order',
      }
    );
  },
};
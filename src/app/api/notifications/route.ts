import { NextRequest, NextResponse } from 'next/server';
import { getUserNotifications, markAsRead, markAllAsRead } from '@/lib/notifications';

// GET /api/notifications - Obține notificările utilizatorului
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    if (!userId) {
      return NextResponse.json(
        { error: 'userId este necesar' },
        { status: 400 }
      );
    }

    const notifications = getUserNotifications(userId, unreadOnly);

    return NextResponse.json({
      notifications,
      unreadCount: notifications.filter(n => !n.read).length,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Eroare la încărcarea notificărilor' },
      { status: 500 }
    );
  }
}

// PATCH /api/notifications - Marchează notificări ca citite
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { notificationId, userId, markAll } = body;

    if (markAll && userId) {
      markAllAsRead(userId);
      return NextResponse.json({ message: 'Toate notificările au fost marcate ca citite' });
    }

    if (notificationId) {
      markAsRead(notificationId);
      return NextResponse.json({ message: 'Notificarea a fost marcată ca citită' });
    }

    return NextResponse.json(
      { error: 'notificationId sau userId + markAll sunt necesare' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Eroare la actualizarea notificării' },
      { status: 500 }
    );
  }
}

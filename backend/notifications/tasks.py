from celery import shared_task

from .models import Notification, NotificationStatus
from .services import fake_send_notification


@shared_task
def send_notification_task(notification_id):
    """
    Send one notification by ID.
    Currently uses fake sender.
    Later we can replace fake_send_notification with SMS/WhatsApp/email providers.
    """

    try:
        notification = Notification.objects.get(id=notification_id)
    except Notification.DoesNotExist:
        return {
            "success": False,
            "detail": f"Notification {notification_id} does not exist.",
        }

    fake_send_notification(notification)

    return {
        "success": True,
        "notification_id": notification.id,
        "status": notification.status,
    }


@shared_task
def send_pending_notifications_task(limit=100):
    """
    Sends pending notifications.

    For MVP, this marks them as SENT using fake sender.
    Later this can call actual SMS/WhatsApp/email APIs.
    """

    notifications = Notification.objects.filter(
        status=NotificationStatus.PENDING,
    ).order_by("created_at")[:limit]

    sent_count = 0

    for notification in notifications:
        fake_send_notification(notification)
        sent_count += 1

    return {
        "sent_count": sent_count,
        "limit": limit,
    }
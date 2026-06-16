from django.core.management.base import BaseCommand

from notifications.models import Notification, NotificationStatus
from notifications.services import fake_send_notification


class Command(BaseCommand):
    help = "Send pending notifications manually."

    def add_arguments(self, parser):
        parser.add_argument(
            "--limit",
            type=int,
            default=100,
            help="Maximum number of pending notifications to send.",
        )

    def handle(self, *args, **options):
        limit = options["limit"]

        notifications = Notification.objects.filter(
            status=NotificationStatus.PENDING,
        ).order_by("created_at")[:limit]

        sent_count = 0

        for notification in notifications:
            fake_send_notification(notification)
            sent_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Pending notifications processed. Sent: {sent_count}"
            )
        )
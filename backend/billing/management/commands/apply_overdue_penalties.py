from django.core.management.base import BaseCommand

from billing.services import apply_overdue_penalties


class Command(BaseCommand):
    help = "Apply overdue penalties manually."

    def handle(self, *args, **options):
        result = apply_overdue_penalties()

        self.stdout.write(
            self.style.SUCCESS(
                f"Overdue penalties applied. "
                f"Created: {result['created_count']}, "
                f"Skipped: {result['skipped_count']}"
            )
        )
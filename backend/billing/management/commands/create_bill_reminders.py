from django.core.management.base import BaseCommand

from billing.services import create_bill_due_reminders


class Command(BaseCommand):
    help = "Create bill due reminder notifications manually."

    def add_arguments(self, parser):
        parser.add_argument(
            "--days",
            type=int,
            default=3,
            help="Number of days before due date.",
        )

    def handle(self, *args, **options):
        days = options["days"]

        result = create_bill_due_reminders(
            days_before_due=days,
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Bill reminders created. "
                f"Created: {result['created_count']}, "
                f"Skipped: {result['skipped_count']}, "
                f"Target due date: {result['target_due_date']}"
            )
        )
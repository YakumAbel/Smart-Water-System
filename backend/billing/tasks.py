from celery import shared_task

from .services import (
    apply_overdue_penalties,
    create_bill_due_reminders,
)


@shared_task
def apply_overdue_penalties_task():
    """
    Celery task for applying overdue penalties system-wide.
    Intended to run daily.
    """

    return apply_overdue_penalties()


@shared_task
def create_bill_due_reminders_task(days_before_due=3):
    """
    Celery task for creating bill due reminder notifications.
    Intended to run daily.
    """

    return create_bill_due_reminders(
        days_before_due=days_before_due,
    )
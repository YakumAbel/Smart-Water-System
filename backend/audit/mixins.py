from audit.models import AuditAction
from audit.services import log_audit_event


class AuditLogMixin:
    """
    Optional mixin for ModelViewSets.

    Usage:

    class TenantViewSet(AuditLogMixin, viewsets.ModelViewSet):
        audit_create_description = "Created tenant"
        audit_update_description = "Updated tenant"
        audit_delete_description = "Deleted tenant"

    This is a foundation. We can gradually apply it to viewsets later.
    """

    audit_create_description = "Created object"
    audit_update_description = "Updated object"
    audit_delete_description = "Deleted object"

    def get_audit_landlord(self, instance):
        if hasattr(instance, "landlord"):
            return instance.landlord

        if hasattr(instance, "tenant") and hasattr(instance.tenant, "landlord"):
            return instance.tenant.landlord

        if hasattr(self.request.user, "landlord_profile"):
            return self.request.user.landlord_profile

        return None

    def get_audit_metadata(self, instance):
        return {
            "object_id": instance.pk,
            "object_repr": str(instance),
        }

    def perform_create(self, serializer):
        instance = serializer.save()

        log_audit_event(
            request=self.request,
            landlord=self.get_audit_landlord(instance),
            action=AuditAction.CREATE,
            description=f"{self.audit_create_description}: {instance}",
            instance=instance,
            metadata=self.get_audit_metadata(instance),
        )

    def perform_update(self, serializer):
        instance = serializer.save()

        log_audit_event(
            request=self.request,
            landlord=self.get_audit_landlord(instance),
            action=AuditAction.UPDATE,
            description=f"{self.audit_update_description}: {instance}",
            instance=instance,
            metadata=self.get_audit_metadata(instance),
        )

    def perform_destroy(self, instance):
        landlord = self.get_audit_landlord(instance)
        metadata = self.get_audit_metadata(instance)
        object_repr = str(instance)

        log_audit_event(
            request=self.request,
            landlord=landlord,
            action=AuditAction.DELETE,
            description=f"{self.audit_delete_description}: {object_repr}",
            instance=instance,
            metadata=metadata,
        )

        instance.delete()
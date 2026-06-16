from .models import AuditLog


def get_client_ip(request):
    if not request:
        return None

    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")

    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()

    return request.META.get("REMOTE_ADDR")


def get_user_agent(request):
    if not request:
        return None

    return request.META.get("HTTP_USER_AGENT", "")


def get_request_method(request):
    if not request:
        return None

    return request.method


def get_request_path(request):
    if not request:
        return None

    return request.get_full_path()


def get_object_metadata(instance):
    if not instance:
        return {
            "app_label": None,
            "model_name": None,
            "object_id": None,
            "object_repr": None,
        }

    return {
        "app_label": instance._meta.app_label,
        "model_name": instance._meta.model_name,
        "object_id": str(instance.pk),
        "object_repr": str(instance),
    }


def log_audit_event(
    *,
    request=None,
    user=None,
    landlord=None,
    action,
    description,
    instance=None,
    metadata=None,
):
    """
    Create an audit log entry.

    Usage:
        log_audit_event(
            request=request,
            action=AuditAction.CREATE,
            description="Created tenant",
            instance=tenant,
            landlord=tenant.landlord,
            metadata={"tenant_id": tenant.id},
        )
    """

    if request and user is None:
        user = request.user if request.user.is_authenticated else None

    object_data = get_object_metadata(instance)

    audit_log = AuditLog.objects.create(
        user=user,
        landlord=landlord,
        action=action,
        description=description,
        app_label=object_data["app_label"],
        model_name=object_data["model_name"],
        object_id=object_data["object_id"],
        object_repr=object_data["object_repr"],
        ip_address=get_client_ip(request),
        user_agent=get_user_agent(request),
        request_method=get_request_method(request),
        request_path=get_request_path(request),
        metadata={
            **(metadata or {}),
            "request_id": getattr(request, "request_id", None),
        },
    )

    return audit_log
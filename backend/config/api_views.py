from django.conf import settings
from django.db import connection
from django.utils import timezone

from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from config.responses import success_response


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        database_status = "ok"

        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
        except Exception:
            database_status = "error"

        overall_status = "ok" if database_status == "ok" else "degraded"

        return success_response(
            message="Health check completed.",
            data={
                "status": overall_status,
                "database": database_status,
                "timestamp": timezone.now(),
            },
        )


class VersionView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return success_response(
            message="API version information.",
            data={
                "app_name": settings.APP_NAME,
                "version": settings.APP_VERSION,
                "environment": settings.ENVIRONMENT,
            },
        )


class APIMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(
            message="API metadata.",
            data={
                "app_name": settings.APP_NAME,
                "version": settings.APP_VERSION,
                "environment": settings.ENVIRONMENT,
                "authenticated_user": {
                    "id": request.user.id,
                    "username": request.user.username,
                    "role": request.user.role,
                },
                "roles": [
                    "ADMIN",
                    "LANDLORD",
                    "METER_READER",
                    "TENANT",
                ],
                "modules": [
                    "accounts",
                    "landlords",
                    "tenants",
                    "properties",
                    "meters",
                    "billing",
                    "wallets",
                    "payments",
                    "notifications",
                    "analytics",
                    "audit",
                ],
                "important_endpoints": {
                    "auth_login": "/api/auth/login/",
                    "auth_me": "/api/auth/me/",
                    "admin_dashboard": "/api/dashboard/admin/",
                    "landlord_dashboard": "/api/dashboard/landlord/",
                    "tenant_dashboard": "/api/dashboard/tenant/",
                    "swagger_docs": "/api/docs/",
                    "schema": "/api/schema/",
                },
            },
        )
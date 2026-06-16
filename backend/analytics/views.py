from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    IsAdminRole,
    IsLandlordRole,
    IsTenantRole,
)
from .serializers import (
    AdminDashboardSerializer,
    LandlordDashboardSerializer,
    TenantDashboardSerializer,
)
from .services import (
    get_admin_dashboard_data,
    get_landlord_dashboard_data,
    get_tenant_dashboard_data,
)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        data = get_admin_dashboard_data()
        serializer = AdminDashboardSerializer(data)
        return Response(serializer.data)


class LandlordDashboardView(APIView):
    permission_classes = [IsLandlordRole]

    def get(self, request):
        landlord = request.user.landlord_profile
        data = get_landlord_dashboard_data(landlord)
        serializer = LandlordDashboardSerializer(data)
        return Response(serializer.data)


class TenantDashboardView(APIView):
    permission_classes = [IsTenantRole]

    def get(self, request):
        tenant = request.user.tenant_profile
        data = get_tenant_dashboard_data(tenant)
        serializer = TenantDashboardSerializer(data)
        return Response(serializer.data)
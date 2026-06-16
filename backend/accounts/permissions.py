from rest_framework.permissions import BasePermission
from .models import UserRole
from rest_framework.permissions import BasePermission
from .models import UserRole


class IsAdminOrLandlordRole(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (
                request.user.role in [
                    UserRole.ADMIN,
                    UserRole.LANDLORD,
                ]
                or request.user.is_superuser
            )
        )

class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (
                request.user.role == UserRole.ADMIN
                or request.user.is_superuser
            )
        )


class IsLandlordRole(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.LANDLORD
        )


class IsMeterReaderRole(BasePermission):
    def has_permission(self, request, view):
        print("USER:", request.user)
        print("AUTH:", request.user.is_authenticated)
        print("ROLE:", request.user.role)
        print("EXPECTED:", UserRole.METER_READER)

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.METER_READER
        )


class IsTenantRole(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == UserRole.TENANT
        )
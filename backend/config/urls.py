from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from rest_framework.permissions import AllowAny
from rest_framework.routers import DefaultRouter

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

from accounts.views import MeView

from landlords.views import LandlordViewSet

from billing.views import (
    BillingCategoryViewSet,
    LandlordBillingCategoryViewSet,
    BillingPeriodViewSet,
    BillViewSet,
    PenaltyRuleViewSet,
    PenaltyViewSet,
    InvoiceViewSet,
)

from tenants.views import TenantViewSet

from wallets.views import (
    TenantWalletViewSet,
    WalletTransactionViewSet,
)

from properties.views import (
    PropertyViewSet,
    BuildingViewSet,
    ZoneViewSet,
    UnitViewSet,
)

from meters.views import (
    MeterViewSet,
    MeterReaderProfileViewSet,
    MeterReaderAssignmentViewSet,
    MeterReadingViewSet,
)

from payments.views import (
    PaymentViewSet,
    ReceiptViewSet,
)

from notifications.views import (
    NotificationTemplateViewSet,
    NotificationViewSet,
)

from analytics.views import (
    AdminDashboardView,
    LandlordDashboardView,
    TenantDashboardView,
)

from audit.views import AuditLogViewSet
from config.api_views import (
    APIMetadataView,
    HealthCheckView,
    VersionView,
)


router = DefaultRouter()

# Landlords
router.register(
    r"landlords",
    LandlordViewSet,
    basename="landlord",
)

# Billing categories
router.register(
    r"billing-categories",
    BillingCategoryViewSet,
    basename="billing-category",
)

router.register(
    r"landlord-billing-categories",
    LandlordBillingCategoryViewSet,
    basename="landlord-billing-category",
)

# Billing periods and bills
router.register(
    r"billing-periods",
    BillingPeriodViewSet,
    basename="billing-period",
)

router.register(
    r"bills",
    BillViewSet,
    basename="bill",
)

# Penalties
router.register(
    r"penalty-rules",
    PenaltyRuleViewSet,
    basename="penalty-rule",
)

router.register(
    r"penalties",
    PenaltyViewSet,
    basename="penalty",
)

# Invoices
router.register(
    r"invoices",
    InvoiceViewSet,
    basename="invoice",
)

# Tenants
router.register(
    r"tenants",
    TenantViewSet,
    basename="tenant",
)

# Wallets
router.register(
    r"wallets",
    TenantWalletViewSet,
    basename="wallet",
)

router.register(
    r"wallet-transactions",
    WalletTransactionViewSet,
    basename="wallet-transaction",
)

# Properties
router.register(
    r"properties",
    PropertyViewSet,
    basename="property",
)

router.register(
    r"buildings",
    BuildingViewSet,
    basename="building",
)

router.register(
    r"zones",
    ZoneViewSet,
    basename="zone",
)

router.register(
    r"units",
    UnitViewSet,
    basename="unit",
)

# Meters
router.register(
    r"meters",
    MeterViewSet,
    basename="meter",
)

router.register(
    r"meter-readers",
    MeterReaderProfileViewSet,
    basename="meter-reader",
)

router.register(
    r"meter-reader-assignments",
    MeterReaderAssignmentViewSet,
    basename="meter-reader-assignment",
)

router.register(
    r"meter-readings",
    MeterReadingViewSet,
    basename="meter-reading",
)

# Payments and receipts
router.register(
    r"payments",
    PaymentViewSet,
    basename="payment",
)

router.register(
    r"receipts",
    ReceiptViewSet,
    basename="receipt",
)

# Notifications
router.register(
    r"notification-templates",
    NotificationTemplateViewSet,
    basename="notification-template",
)

router.register(
    r"notifications",
    NotificationViewSet,
    basename="notification",
)

# Audit logs
router.register(
    r"audit-logs",
    AuditLogViewSet,
    basename="audit-log",
)


urlpatterns = [
    # Django admin
    path(
        "admin/",
        admin.site.urls,
    ),

    # Authentication
    path(
        "api/auth/login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),
    path(
        "api/auth/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
    path(
        "api/auth/me/",
        MeView.as_view(),
        name="auth_me",
    ),

    # API router routes
    path(
        "api/",
        include(router.urls),
    ),

    # Dashboards
    path(
        "api/dashboard/admin/",
        AdminDashboardView.as_view(),
        name="admin-dashboard",
    ),
    path(
        "api/dashboard/landlord/",
        LandlordDashboardView.as_view(),
        name="landlord-dashboard",
    ),
    path(
        "api/dashboard/tenant/",
        TenantDashboardView.as_view(),
        name="tenant-dashboard",
    ),

    # API schema
    path(
        "api/schema/",
        SpectacularAPIView.as_view(
            permission_classes=[AllowAny],
            authentication_classes=[],
        ),
        name="schema",
    ),

    # Swagger docs
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(
            url_name="schema",
            permission_classes=[AllowAny],
            authentication_classes=[],
        ),
        name="swagger-ui",
    ),

    # System/API info
    path(
        "api/health/",
        HealthCheckView.as_view(),
        name="api-health",
),
    path(
        "api/version/",
        VersionView.as_view(),
        name="api-version",
),
    path(
        "api/metadata/",
        APIMetadataView.as_view(),
        name="api-metadata",
),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
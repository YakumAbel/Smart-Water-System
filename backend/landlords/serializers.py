from django.db import transaction

from rest_framework import serializers

from accounts.models import User, UserRole
from accounts.serializers import UserSerializer

from billing.models import LandlordBillingCategory

from .models import Landlord

from billing.models import LandlordBillingCategory
from billing.serializers import BillingCategorySerializer


class AssignedCategorySerializer(serializers.ModelSerializer):
    category = BillingCategorySerializer(read_only=True)

    class Meta:
        model = LandlordBillingCategory
        fields = [
            "id",
            "category",
            "is_active",
        ]

class LandlordSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    categories = serializers.SerializerMethodField()

    class Meta:
        model = Landlord
        fields = [
            "id",
            "user",
            "business_name",
            "contact_phone",
            "contact_email",
            "address",
            "status",
            "created_at",
            "updated_at",
            "categories",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_categories(self, obj):
        assignments = obj.category_assignments.select_related("category")

        return [
            {
                "id": a.category.id,
                "name": a.category.name,
                "description": a.category.description,
                "is_active": a.is_active,
            }
            for a in assignments
        ]

class CreateLandlordSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)

    password = serializers.CharField(
        write_only=True,
        min_length=6,
    )

    email = serializers.EmailField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    first_name = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    last_name = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    categories = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False,
        default=[],
    )

    class Meta:
        model = Landlord
        fields = [
            "id",
            "username",
            "password",
            "email",
            "first_name",
            "last_name",
            "business_name",
            "contact_phone",
            "contact_email",
            "address",
            "status",
            "categories",
        ]

        read_only_fields = [
            "id",
            "status",
        ]

    def validate_username(self, value):
        if User.objects.filter(
            username=value
        ).exists():
            raise serializers.ValidationError(
                "A user with this username already exists."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        username = validated_data.pop(
            "username"
        )

        password = validated_data.pop(
            "password"
        )

        email = validated_data.pop(
            "email",
            "",
        )

        first_name = validated_data.pop(
            "first_name",
            "",
        )

        last_name = validated_data.pop(
            "last_name",
            "",
        )

        categories = validated_data.pop(
            "categories",
            [],
        )

        user = User.objects.create_user(
            username=username,
            password=password,
            email=email,
            first_name=first_name,
            last_name=last_name,
            role=UserRole.LANDLORD,
            phone_number=validated_data.get(
                "contact_phone"
            ),
        )

        landlord = Landlord.objects.create(
            user=user,
            **validated_data,
        )

        for category_id in categories:
            LandlordBillingCategory.objects.create(
                landlord=landlord,
                category_id=category_id,
                is_active=True,
            )

        return landlord


class UpdateLandlordSerializer(serializers.ModelSerializer):
    categories = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Landlord
        fields = [
            "business_name",
            "contact_phone",
            "contact_email",
            "address",
            "status",
            "categories",
        ]

    @transaction.atomic
    def update(
        self,
        instance,
        validated_data,
    ):
        categories = validated_data.pop(
            "categories",
            None,
        )

        for attr, value in validated_data.items():
            setattr(
                instance,
                attr,
                value,
            )

        instance.save()

        if categories is not None:
            LandlordBillingCategory.objects.filter(
                landlord=instance
            ).delete()

            for category_id in categories:
                LandlordBillingCategory.objects.create(
                    landlord=instance,
                    category_id=category_id,
                    is_active=True,
                )

        return instance
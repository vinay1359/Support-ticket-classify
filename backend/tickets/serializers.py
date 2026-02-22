from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "title", "description", "category", "priority", "status", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_category(self, value):
        valid = ["billing", "technical", "account", "general"]
        if value not in valid:
            raise serializers.ValidationError(f"Must be one of: {', '.join(valid)}")
        return value

    def validate_priority(self, value):
        valid = ["low", "medium", "high", "critical"]
        if value not in valid:
            raise serializers.ValidationError(f"Must be one of: {', '.join(valid)}")
        return value

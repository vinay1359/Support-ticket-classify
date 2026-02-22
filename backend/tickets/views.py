from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .llm import classify_ticket
from .models import Ticket
from .serializers import TicketSerializer


@api_view(["GET", "POST"])
def ticket_list_create(request):
    if request.method == "POST":
        serializer = TicketSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    queryset = Ticket.objects.all()

    category = request.query_params.get("category")
    priority = request.query_params.get("priority")
    ticket_status = request.query_params.get("status")
    search = request.query_params.get("search")

    if category:
        queryset = queryset.filter(category=category)
    if priority:
        queryset = queryset.filter(priority=priority)
    if ticket_status:
        queryset = queryset.filter(status=ticket_status)
    if search:
        queryset = queryset.filter(
            Q(title__icontains=search) | Q(description__icontains=search)
        )

    serializer = TicketSerializer(queryset, many=True)
    return Response(serializer.data)


@api_view(["PATCH"])
def ticket_detail(request, pk):
    try:
        ticket = Ticket.objects.get(pk=pk)
    except Ticket.DoesNotExist:
        return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

    serializer = TicketSerializer(ticket, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def ticket_stats(request):
    aggregates = Ticket.objects.aggregate(
        total_tickets=Count("id"),
        open_tickets=Count("id", filter=Q(status="open")),
        priority_low=Count("id", filter=Q(priority="low")),
        priority_medium=Count("id", filter=Q(priority="medium")),
        priority_high=Count("id", filter=Q(priority="high")),
        priority_critical=Count("id", filter=Q(priority="critical")),
        category_billing=Count("id", filter=Q(category="billing")),
        category_technical=Count("id", filter=Q(category="technical")),
        category_account=Count("id", filter=Q(category="account")),
        category_general=Count("id", filter=Q(category="general")),
    )

    total = aggregates["total_tickets"]
    avg_per_day = 0.0

    if total > 0:
        first_ticket = Ticket.objects.order_by("created_at").values("created_at").first()
        first_date = first_ticket["created_at"].date()
        today = timezone.now().date()
        day_span = max((today - first_date).days, 1)
        avg_per_day = round(total / day_span, 1)

    return Response(
        {
            "total_tickets": total,
            "open_tickets": aggregates["open_tickets"],
            "avg_tickets_per_day": avg_per_day,
            "priority_breakdown": {
                "low": aggregates["priority_low"],
                "medium": aggregates["priority_medium"],
                "high": aggregates["priority_high"],
                "critical": aggregates["priority_critical"],
            },
            "category_breakdown": {
                "billing": aggregates["category_billing"],
                "technical": aggregates["category_technical"],
                "account": aggregates["category_account"],
                "general": aggregates["category_general"],
            },
        }
    )


@api_view(["POST"])
def ticket_classify(request):
    description = request.data.get("description", "")
    if not description:
        return Response(
            {"suggested_category": None, "suggested_priority": None},
            status=status.HTTP_200_OK,
        )
    result = classify_ticket(description)
    return Response(result, status=status.HTTP_200_OK)

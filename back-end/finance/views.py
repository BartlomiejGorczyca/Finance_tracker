from django.contrib.auth import get_user_model
from rest_framework import viewsets

from .models import Category, Transaction
from .serializers import CategorySerializer, TransactionSerializer

User = get_user_model()


def current_owner():
    """MVP without authentication: every transaction is assigned to the admin account.

    This helper disappears once JWT is in place — the owner will be request.user.
    """
    return User.objects.filter(is_superuser=True).order_by("id").first()


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/categories/ — category list used by the transaction form."""
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer


class TransactionViewSet(viewsets.ModelViewSet):
    """Full CRUD: GET/POST /api/transactions/, GET/PUT/PATCH/DELETE /api/transactions/<id>/.

    ModelViewSet = list + create + retrieve + update + destroy in one class;
    DRF picks the handler based on the HTTP method.
    """
    # select_related("category") = JOIN, so listing transactions does not cause N+1 queries.
    # .all() returns a fresh QuerySet; DRF clones it per request (without it the results
    # would be cached between requests).
    queryset = Transaction.objects.select_related("category").all().order_by("-date", "-id")
    serializer_class = TransactionSerializer

    def perform_create(self, serializer):
        """Called by DRF right before saving — this is where we inject the owner.

        The serializer has no `owner` field (clients must not set it),
        so we assign it on the server side.
        """
        serializer.save(owner=current_owner())

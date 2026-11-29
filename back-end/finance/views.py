from django.contrib.auth import get_user_model
from rest_framework import viewsets

from .models import Category, Transaction
from .serializers import CategorySerializer, TransactionSerializer

User = get_user_model()


def current_owner():
    """MVP bez logowania: każdą transakcję przypisujemy do konta administratora.

    Po dodaniu JWT ta funkcja zniknie — właścicielem będzie request.user.
    """
    return User.objects.filter(is_superuser=True).order_by("id").first()


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/categories/ — lista kategorii (potrzebna do <select> w formularzu)."""
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer


class TransactionViewSet(viewsets.ModelViewSet):
    """Pełny CRUD: GET/POST /api/transactions/, GET/PUT/DELETE /api/transactions/<id>/.

    ModelViewSet = list + create + retrieve + update + destroy w jednej klasie.
    DRF sam wybiera metodę na podstawie HTTP method.
    """
    # select_related("category") = JOIN, żeby lista nie robiła N+1 zapytań do bazy.
    # .all() = świeży QuerySet; DRF klonuje go przy każdym żądaniu (bez tego wyniki
    # byłyby cache'owane między requestami).
    queryset = Transaction.objects.select_related("category").all().order_by("-date", "-id")
    serializer_class = TransactionSerializer

    def perform_create(self, serializer):
        """Wywoływane przez DRF tuż przed zapisem — tu wstrzykujemy właściciela.

        Serializer nie ma pola `owner` (nie chcemy, żeby klient je podawał),
        więc ustawiamy je po stronie serwera.
        """
        serializer.save(owner=current_owner())

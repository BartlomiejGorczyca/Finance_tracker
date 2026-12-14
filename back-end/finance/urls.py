from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, MeView, RegisterView, TransactionViewSet

router = DefaultRouter()
router.register("transactions", TransactionViewSet)
router.register("categories", CategoryViewSet)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("me/", MeView.as_view(), name="me"),
    *router.urls,
]

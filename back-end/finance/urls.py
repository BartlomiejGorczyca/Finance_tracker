from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, TransactionViewSet

# Router sam generuje:
#   /api/transactions/      (list, create)
#   /api/transactions/<id>/ (retrieve, update, destroy)
#   /api/categories/        (list)
router = DefaultRouter()
router.register("transactions", TransactionViewSet)   # bez ukośników w prefiksie
router.register("categories", CategoryViewSet)

urlpatterns = router.urls

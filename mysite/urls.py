from django.contrib import admin
from django.urls import path
from tienda.views import lista_videojuegos

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', lista_videojuegos, name='inicio'),
    path('productos/', lista_videojuegos, name='productos'),
]

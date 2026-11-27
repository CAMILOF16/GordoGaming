from django.contrib import admin
from .models import Videojuego


@admin.register(Videojuego)
class VideojuegoAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'genero', 'precio', 'precio_original', 'descuento')
    list_filter = ('genero',)
    search_fields = ('titulo', 'descripcion')

import json
from decimal import Decimal
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction
from tienda.models import Videojuego


class Command(BaseCommand):
    help = 'Carga los 22 juegos originales de GordoGaming sin duplicarlos.'

    @transaction.atomic
    def handle(self, *args, **options):
        datos = json.loads(Path(__file__).with_name('juegos.json').read_text(encoding='utf-8'))
        nuevos = 0
        for juego in datos:
            _, creado = Videojuego.objects.get_or_create(
                titulo=juego['title'],
                defaults={
                    'genero': juego['genre'],
                    'descripcion': juego['description'],
                    'precio': Decimal(str(juego['price'])),
                    'precio_original': Decimal(str(juego['originalPrice'])),
                    'descuento': juego['discount'],
                    'degradado': juego['gradient'],
                    'icono': juego['icon'],
                },
            )
            nuevos += int(creado)
        self.stdout.write(self.style.SUCCESS(f'Catalogo cargado: {nuevos} nuevos; {Videojuego.objects.count()} juegos en total.'))

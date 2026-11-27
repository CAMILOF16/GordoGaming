from django.shortcuts import render
from django.templatetags.static import static
from .models import Videojuego
import re


def lista_videojuegos(request):
    juegos = list(Videojuego.objects.order_by('id'))
    datos = []
    for juego in juegos:
        # Las portadas opcionales son archivos dentro de tienda/static/.
        portada = juego.portada.strip()
        if not re.fullmatch(r'[a-zA-Z0-9_/-]+[.](png|jpg|jpeg|webp|svg)', portada, re.I):
            portada = ''
        datos.append({
            'id': juego.id,
            'title': juego.titulo,
            'genre': juego.genero,
            'description': juego.descripcion,
            'price': float(juego.precio),
            'originalPrice': float(juego.precio_original),
            'discount': juego.descuento,
            'gradient': juego.degradado,
            'icon': juego.icono,
            'cover': static(portada) if portada else '',
        })
    destacado = next((j for j in juegos if j.titulo == 'Elden Rincón'), juegos[0] if juegos else None)
    return render(request, 'tienda/index.html', {
        'juegos': datos, 'destacado': destacado, 'total': len(juegos),
    })

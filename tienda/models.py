from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Videojuego(models.Model):
    titulo = models.CharField(max_length=100)
    genero = models.CharField(max_length=50)
    precio = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    portada = models.CharField(max_length=200, blank=True)
    descripcion = models.TextField(blank=True)
    precio_original = models.DecimalField(max_digits=8, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    descuento = models.PositiveSmallIntegerField(default=0, validators=[MaxValueValidator(100)])
    degradado = models.CharField(max_length=150, default='from-cyan-500 via-slate-800 to-slate-950')
    icono = models.CharField(max_length=50, default='gamepad-2')

    def __str__(self):
        return self.titulo

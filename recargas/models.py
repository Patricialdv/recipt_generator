from django.db import models


class Cliente(models.Model):
    nombre = models.CharField(max_length=150)
    telefono = models.CharField(max_length=20, unique=True)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nombre} ({self.telefono})"


class Recarga(models.Model):
    cliente = models.ForeignKey(Cliente, on_delete=models.PROTECT, related_name='recargas')
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    fecha_hora = models.DateTimeField(auto_now_add=True)
    numero_referencia = models.CharField(max_length=30, unique=True)
    tiene_bono = models.BooleanField(default=False)
    nombre_paquete = models.CharField(max_length=100, blank=True)
    detalle_bono = models.TextField(blank=True)
    notas = models.TextField(blank=True)

    def __str__(self):
        return f"{self.numero_referencia} - {self.cliente.nombre} - {self.monto} CUP"

    class Meta:
        ordering = ['-fecha_hora']
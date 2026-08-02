from django.contrib import admin
from .models import Cliente, Recarga


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'telefono', 'fecha_registro')
    search_fields = ('nombre', 'telefono')


@admin.register(Recarga)
class RecargaAdmin(admin.ModelAdmin):
    list_display = ('numero_referencia', 'cliente', 'monto', 'tiene_bono', 'fecha_hora')
    list_filter = ('tiene_bono', 'fecha_hora')
    search_fields = ('numero_referencia', 'cliente__nombre', 'cliente__telefono')
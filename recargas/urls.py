from django.urls import path
from . import views

urlpatterns = [
    path('', views.inicio, name='inicio'),
    path('nueva-recarga/', views.nueva_recarga, name='nueva_recarga'),
    path('historial/', views.historial, name='historial'),
    path('recibo/<int:recarga_id>/', views.recibo, name='recibo'),
    path('clientes/', views.clientes, name='clientes'),
    path('clientes/<int:cliente_id>/', views.detalle_cliente, name='detalle_cliente'),
]
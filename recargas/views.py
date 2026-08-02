from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect
from django.urls import reverse
from django.utils import timezone
from django.db import models
from .models import Cliente, Recarga
from .forms import RecargaForm

def generar_referencia():
    year = timezone.now().year
    ultima = Recarga.objects.order_by('-id').first()
    siguiente = (ultima.id if ultima else 0) + 1
    return f"TE-{year}-{siguiente:06d}"


@login_required
def inicio(request):
    hoy = timezone.localdate()
    inicio_mes = hoy.replace(day=1)

    recargas_hoy = Recarga.objects.filter(fecha_hora__date=hoy)
    recargas_mes = Recarga.objects.filter(fecha_hora__date__gte=inicio_mes)

    total_hoy = recargas_hoy.aggregate(total=models.Sum('monto'))['total'] or 0
    total_mes = recargas_mes.aggregate(total=models.Sum('monto'))['total'] or 0
    total_clientes = Cliente.objects.count()

    recientes = Recarga.objects.select_related('cliente').all()[:6]

    contexto = {
        'cantidad_hoy': recargas_hoy.count(),
        'total_hoy': total_hoy,
        'cantidad_mes': recargas_mes.count(),
        'total_mes': total_mes,
        'total_clientes': total_clientes,
        'recientes': recientes,
    }
    return render(request, 'recargas/inicio.html', contexto)


@login_required
def nueva_recarga(request):
    if request.method == 'POST':
        form = RecargaForm(request.POST)
        if form.is_valid():
            data = form.cleaned_data

            cliente, _ = Cliente.objects.get_or_create(
                telefono=data['telefono'],
                defaults={'nombre': data['nombre_cliente']},
            )

            es_bono = data['tipo'] == 'bono'
            detalle_bono = ''
            if es_bono:
                detalle_bono = f"{data.get('bono_horario', '')} · vigencia {data.get('bono_vigencia', '')}".strip(' ·')

            recarga = Recarga.objects.create(
                cliente=cliente,
                monto=data['monto'],
                numero_referencia=generar_referencia(),
                tiene_bono=es_bono,
                nombre_paquete=data.get('bono_nombre', ''),
                detalle_bono=detalle_bono,
                notas=data.get('notas', ''),
            )

            return redirect(reverse('recibo', args=[recarga.id]))
    else:
        form = RecargaForm()

    return render(request, 'recargas/nueva_recarga.html', {'form': form})


@login_required
def historial(request):
    recargas = Recarga.objects.select_related('cliente').all()

    cliente_q = request.GET.get('cliente', '').strip()
    fecha_desde = request.GET.get('desde', '').strip()
    fecha_hasta = request.GET.get('hasta', '').strip()
    tipo = request.GET.get('tipo', '').strip()
    monto_min = request.GET.get('monto_min', '').strip()
    monto_max = request.GET.get('monto_max', '').strip()
    orden = request.GET.get('orden', '-fecha_hora')

    if cliente_q:
        recargas = recargas.filter(
            models.Q(cliente__nombre__icontains=cliente_q) |
            models.Q(cliente__telefono__icontains=cliente_q)
        )
    if fecha_desde:
        recargas = recargas.filter(fecha_hora__date__gte=fecha_desde)
    if fecha_hasta:
        recargas = recargas.filter(fecha_hora__date__lte=fecha_hasta)
    if tipo == 'bono':
        recargas = recargas.filter(tiene_bono=True)
    elif tipo == 'normal':
        recargas = recargas.filter(tiene_bono=False)
    if monto_min:
        recargas = recargas.filter(monto__gte=monto_min)
    if monto_max:
        recargas = recargas.filter(monto__lte=monto_max)

    ordenes_validos = ['monto', '-monto', 'fecha_hora', '-fecha_hora']
    if orden in ordenes_validos:
        recargas = recargas.order_by(orden)

    contexto = {
        'recargas': recargas,
        'cliente_q': cliente_q,
        'fecha_desde': fecha_desde,
        'fecha_hasta': fecha_hasta,
        'tipo': tipo,
        'monto_min': monto_min,
        'monto_max': monto_max,
        'orden': orden,
    }
    return render(request, 'recargas/historial.html', contexto)

@login_required
def clientes(request):
    lista = Cliente.objects.annotate(
        total_recargado=models.Sum('recargas__monto')
    ).order_by('-fecha_registro')
    return render(request, 'recargas/clientes.html', {'clientes': lista})


@login_required
def detalle_cliente(request, cliente_id):
    cliente = Cliente.objects.get(id=cliente_id)
    recargas = cliente.recargas.all()
    total = recargas.aggregate(total=models.Sum('monto'))['total'] or 0
    return render(request, 'recargas/detalle_cliente.html', {
        'cliente': cliente,
        'recargas': recargas,
        'total': total,
    })


@login_required
def recibo(request, recarga_id):
    recarga = Recarga.objects.select_related('cliente').get(id=recarga_id)
    return render(request, 'recargas/recibo.html', {'recarga': recarga})
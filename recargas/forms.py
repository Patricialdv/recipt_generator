from django import forms


class RecargaForm(forms.Form):
    TIPO_CHOICES = [
        ('normal', 'Normal'),
        ('bono', 'Bono'),
    ]


    nombre_cliente = forms.CharField(max_length=150)
    telefono = forms.CharField(max_length=20)
    tipo = forms.ChoiceField(choices=TIPO_CHOICES)
    monto = forms.DecimalField(max_digits=10, decimal_places=2, min_value=0.01)
    bono_nombre = forms.CharField(max_length=100, required=False)
    bono_horario = forms.CharField(max_length=100, required=False)
    bono_vigencia = forms.CharField(max_length=50, required=False)
    notas = forms.CharField(widget=forms.Textarea, required=False)

    def clean(self):
        cleaned = super().clean()
        if cleaned.get('tipo') == 'bono' and not cleaned.get('bono_nombre'):
            self.add_error('bono_nombre', 'Indica el nombre del bono.')
        return cleaned
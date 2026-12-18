import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncarDecimales'
})
export class TruncarDecimalesPipe implements PipeTransform {

 transform(value: any, decimales: number = 2): string {
    if (value === null || value === undefined || value === '') return '';
    const num = Number(value);
    if (isNaN(num)) return value;

    // Truncar (no redondear): se mueve el punto y se vuelve a mover
    const factor = Math.pow(10, decimales);
    const truncado = Math.trunc(num * factor) / factor;

    // Formatear con separador de miles y decimales fijos
    return truncado.toLocaleString('en-US', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
      useGrouping: true
    });
  }

}

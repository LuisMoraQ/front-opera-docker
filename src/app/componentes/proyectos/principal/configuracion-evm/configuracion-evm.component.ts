import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { concatMap, debounceTime, groupBy, mergeMap } from 'rxjs/operators';
import { SubcontratosService } from 'src/app/servicios/subcontratos.service';

@Component({
  selector: 'app-configuracion-evm',
  templateUrl: './configuracion-evm.component.html',
  styleUrls: ['./configuracion-evm.component.scss']
})
export class ConfiguracionEvmComponent implements OnInit, OnDestroy {
  subvista = 1;
  mostrar_carga_todo = false;
  id_proyecto = 1; // Simulado, deberías obtenerlo de tu sesión/ruta
  scrollbut = false;

  // --- LÓGICA DE DEBOUNCE ---
  private guardarSubject = new Subject<{ tipo: number; index: number }>();
  private guardarSubscription!: Subscription;
  private pendientes = new Set<string>();
  public TIEMPO_DEBOUNCE = 3000;

  // --- DATOS DE LAS TABLAS ---
  rangoPresupuesto = { superior: 15.00, inferior: 2.50 };
  rangoPlazo = { superior: 30.00, inferior: 5.00 };

  tablaPresupuesto: any[] = [];
  tablaPlazo: any[] = [];
  tablaSCI: any[] = [];
  tablaCPI: any[] = [];
  tablaSPI: any[] = [];

  private nombreTabla: { [k: number]: string } = {
    1: 'tablaPresupuesto', 2: 'tablaPlazo', 3: 'tablaSCI', 4: 'tablaCPI', 5: 'tablaSPI'
  };

  private idsRango: { [k: number]: number } = { 6: 0, 7: 0 };
  constructor(private service: SubcontratosService) { }

  ngOnInit(): void {
    this.guardarSubscription = this.guardarSubject.pipe(
      groupBy(x => `${x.tipo}-${x.index}`),                     // un debounce por fila
      mergeMap(g => g.pipe(debounceTime(this.TIEMPO_DEBOUNCE))),
      concatMap(x => this.ejecutarGuardadoEnBD(x))              // guardados en orden, uno a uno
    ).subscribe();
    this.cargarDatosIniciales();
  }

  ngOnDestroy(): void {
    if (this.guardarSubscription) {
      this.guardarSubscription.unsubscribe();
    }
  }

  async cargarDatosIniciales() {
    this.mostrar_carga_todo = true;
    try {
      const res = await this.service.listarIncidencia({ id_proyecto: this.id_proyecto, id_registro: 0 });
      console.log('cargarDatosIniciales', res)
      if (res && res.length > 0) {
        this.mapearDatosDesdeBD(res);
      } else {
        this.cargarValoresPorDefecto();
      }
    } catch (error) {
      console.error('Error al listar', error);
      this.cargarValoresPorDefecto();
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  // --- LÓGICA DE GUARDADO (DEBOUNCE) ---

  // Esta función se llama desde el HTML en (ngModelChange)
  onInputChange(tablaNombre: string, index: number, campo: string, valor: any, tipoTabla: number) {
    // Si queda vacío, no se modifica el modelo ni se guarda: se conserva el valor anterior
    if (this.esVacio(valor)) return;

    const tabla = this[tablaNombre];
    const antes = this.getLimites(tipoTabla, tabla, index);   // límites antes del cambio

    tabla[index][campo] = valor;
    this.pendientes.add(`${tipoTabla}-${index}`);
    this.guardarSubject.next({ tipo: tipoTabla, index });

    // Continuidad: solo si el campo editado contiene límites
    const camposLimite = tipoTabla === 1 ? ['superior', 'inferior'] : (tipoTabla === 2 ? ['estado'] : ['rango']);
    if (camposLimite.indexOf(campo) >= 0) {
      const despues = this.getLimites(tipoTabla, tabla, index);
      this.propagarContinuidad(tipoTabla, index, antes, despues);
    }
  }

  private esVacio(v: any): boolean {
    return v === null || v === undefined || String(v).trim() === '';
  }

  onRangoChange(objeto: 'rangoPresupuesto' | 'rangoPlazo', campo: 'superior' | 'inferior', valor: any) {
    if (this.esVacio(valor)) return;
    this[objeto][campo] = Number(valor);

    const tipo = objeto === 'rangoPresupuesto' ? 6 : 7;
    this.pendientes.add(`${tipo}-0`);
    this.guardarSubject.next({ tipo, index: 0 });
  }

  // Al perder el foco, si el input quedó vacío se muestra otra vez el valor anterior
  restaurarSiVacio(event: Event, valorActual: any) {
    const input = event.target as HTMLInputElement;
    if (this.esVacio(input.value)) {
      input.value = valorActual ?? '';
    }
  }

  async ejecutarGuardadoEnBD({ tipo, index }: { tipo: number; index: number }) {
    if (!this.pendientes.delete(`${tipo}-${index}`)) return;    // cancelado por un reinicio
    if (tipo === 6 || tipo === 7) { await this.guardarRango(tipo); return; }
    const tabla = this.getTablaPorTipo(tipo);
    const actual = tabla[index];
    if (!actual) return;

    // Si la tabla aún no existe en BD, se insertan todas sus filas (para no perder las demás).
    // Si ya existe, solo se actualiza la fila editada (y cualquier fila sin id).
    for (let i = 0; i < tabla.length; i++) {
      const fila = tabla[i];
      if (fila !== actual && fila.id_registro) continue;
      try {
        const res = await this.service.guardarIncidencia(this.construirObjeto(tipo, i, fila));
        const id = res?.[0]?.id_registro;
        if (id) fila.id_registro = id;
      } catch (error) {
        console.error('Error al guardar', error);
      }
    }
  }

  private async guardarRango(tipo: number) {
    const r = tipo === 6 ? this.rangoPresupuesto : this.rangoPlazo;
    try {
      const res = await this.service.guardarIncidencia({
        id_proyecto: this.id_proyecto,
        id_registro: this.idsRango[tipo] || 0,
        tipo,
        index: 0,
        rango_superior: r.superior,
        rango_inferior: r.inferior,
        descripcion: '', incidencia: '', accion: '', interpretacion: '', estado: '', rango: ''
      });
      const id = res?.[0]?.id_registro;
      if (id) this.idsRango[tipo] = id;
    } catch (error) {
      console.error('Error al guardar rango', error);
    }
  }
  async reiniciarTabla(tipo: number) {
    if (!confirm('¿Restablecer esta tabla a los valores predeterminados?')) return;

    // cancelar guardados pendientes de esa tabla
    Array.from(this.pendientes).filter(k => k.startsWith(`${tipo}-`))
      .forEach(k => this.pendientes.delete(k));

    const ids = this.getTablaPorTipo(tipo).filter(f => f.id_registro > 0).map(f => f.id_registro);
    this.mostrar_carga_todo = true;
    try {
      if (ids.length) {
        await this.service.eliminarIncidencia({ id_proyecto: this.id_proyecto, ids: ids.join(',') });
      }
      this[this.nombreTabla[tipo]] = this.valoresPorDefecto(tipo);
    } catch (e) {
      console.error('Error al reiniciar', e);
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  private construirObjeto(tipo: number, index: number, fila: any) {
    return {
      id_proyecto: this.id_proyecto,
      id_registro: fila.id_registro || 0,
      tipo,
      index,
      rango_superior: tipo === 1 ? (Number(fila.superior) || 0) : 0,
      rango_inferior: tipo === 1 ? (Number(fila.inferior) || 0) : 0,
      descripcion: fila.monto ?? '',
      incidencia: fila.color ?? '',                              // aquí se guarda el color
      accion: fila.accion ?? '',
      interpretacion: tipo === 2 ? (fila.recomendacion ?? '') : (fila.interpretacion ?? ''),
      estado: fila.estado ?? '',
      rango: fila.rango ?? ''
    };
  }

  actualizarIdLocal(tipo: number, index: number, id_registro: number) {
    let tablaRef: any[] = this.getTablaPorTipo(tipo);
    if (tablaRef && tablaRef[index]) {
      tablaRef[index].id_registro = id_registro;
    }
  }

  getTablaPorTipo(tipo: number): any[] {
    switch (tipo) {
      case 1: return this.tablaPresupuesto;
      case 2: return this.tablaPlazo;
      case 3: return this.tablaSCI;
      case 4: return this.tablaCPI;
      case 5: return this.tablaSPI;
      default: return [];
    }
  }

  cargarValoresPorDefecto() {
    [1, 2, 3, 4, 5].forEach(t => this[this.nombreTabla[t]] = this.valoresPorDefecto(t));
  }

  valoresPorDefecto(tipo: number): any[] {
    switch (tipo) {
      case 1: return [
        { monto: 'Mayores a 5 Millones', superior: 0.20, inferior: 0.10, id_registro: 0 },
        { monto: 'Entre 2.5 y 5 Millones', superior: 0.25, inferior: 0.20, id_registro: 0 },
        { monto: 'Entre 1 y 2.5 Millones', superior: 0.50, inferior: 0.25, id_registro: 0 },
        { monto: 'Menores a 1 Millón', superior: 0.75, inferior: 0.50, id_registro: 0 }
      ];
      case 2: return [
        { estado: 'Mayor al 50%', recomendacion: 'Muy crítico, se recomienda intervención', color: 'danger', id_registro: 0 },
        { estado: 'Entre 50% y 25%', recomendacion: 'Crítico, se solicita verificación', color: 'warning', id_registro: 0 },
        { estado: 'Entre 25% y 10%', recomendacion: 'Precaución, solicitar correcciones', color: 'warning', id_registro: 0 },
        { estado: 'Entre 10% y 0%', recomendacion: 'Admisible, tomar medidas correctivas', color: 'success', id_registro: 0 }
      ];
      case 3: return [
        { rango: '> 1.15', estado: 'Excelente', interpretacion: 'Muy eficiente (costo + tiempo)', accion: 'Validar datos', color: 'success', id_registro: 0 },
        { rango: '1.05 – 1.15', estado: 'Óptimo', interpretacion: 'Buen desempeño global', accion: 'Mantener', color: 'success', id_registro: 0 },
        { rango: '0.95 – 1.05', estado: 'Estable', interpretacion: 'Dentro de lo esperado', accion: 'Monitorear', color: 'warning', id_registro: 0 },
        { rango: '0.85 – 0.95', estado: 'Riesgo', interpretacion: 'Desviación moderada', accion: 'Ajustar', color: 'warning', id_registro: 0 },
        { rango: '< 0.85', estado: 'Crítico', interpretacion: 'Problemas serios', accion: 'Acción inmediata', color: 'danger', id_registro: 0 }
      ];
      case 4: return [
        { rango: '> 1.20', estado: 'Muy eficiente', interpretacion: 'Ahorro alto', accion: 'Validar datos', color: 'success', id_registro: 0 },
        { rango: '1.05 – 1.20', estado: 'Óptimo', interpretacion: 'Buen control', accion: 'Continuar', color: 'success', id_registro: 0 },
        { rango: '0.95 – 1.05', estado: 'Normal', interpretacion: 'Dentro de lo esperado', accion: 'Monitorear', color: 'warning', id_registro: 0 },
        { rango: '0.85 – 0.95', estado: 'Alerta', interpretacion: 'Ligero sobrecosto', accion: 'Ajustar', color: 'warning', id_registro: 0 },
        { rango: '< 0.85', estado: 'Crítico', interpretacion: 'Sobrecosto fuerte', accion: 'Acción inmediata', color: 'danger', id_registro: 0 }
      ];
      case 5: return [
        { rango: '> 1.20', estado: 'Muy adelantado', interpretacion: 'Avance muy superior al plan', accion: 'Validar datos', color: 'success', id_registro: 0 },
        { rango: '1.05 – 1.20', estado: 'Adelantado', interpretacion: 'Buen ritmo', accion: 'Mantener', color: 'success', id_registro: 0 },
        { rango: '0.95 – 1.05', estado: 'En línea', interpretacion: 'Según cronograma', accion: 'Monitorear', color: 'warning', id_registro: 0 },
        { rango: '0.85 – 0.95', estado: 'Atraso leve', interpretacion: 'Riesgo moderado', accion: 'Ajustar', color: 'warning', id_registro: 0 },
        { rango: '< 0.85', estado: 'Atraso crítico', interpretacion: 'Retraso fuerte', accion: 'Acción inmediata', color: 'danger', id_registro: 0 }
      ];
      default: return [];
    }
  }

  mapearDatosDesdeBD(res: any[]) {
    [1, 2, 3, 4, 5].forEach(t => this[this.nombreTabla[t]] = []);

    res.forEach(row => {
      if (row.tipo === 6 || row.tipo === 7) {
        const r = row.tipo === 6 ? this.rangoPresupuesto : this.rangoPlazo;
        r.superior = Number(row.rango_superior);
        r.inferior = Number(row.rango_inferior);
        this.idsRango[row.tipo] = row.id_registro;
        return;
      }
      const item: any = { id_registro: row.id_registro };
      switch (row.tipo) {
        case 1:
          item.monto = row.descripcion;
          item.superior = Number(row.rango_superior);
          item.inferior = Number(row.rango_inferior);
          break;
        case 2:
          item.estado = row.estado;
          item.recomendacion = row.interpretacion;
          item.color = row.incidencia;
          break;
        default:
          item.rango = row.rango;
          item.estado = row.estado;
          item.interpretacion = row.interpretacion;
          item.accion = row.accion;
          item.color = row.incidencia;
      }
      const tabla = this.getTablaPorTipo(row.tipo);
      if (tabla) tabla.push(item);
    });

    // cada tabla vacía en BD usa sus valores predeterminados
    [1, 2, 3, 4, 5].forEach(t => {
      if (this.getTablaPorTipo(t).length === 0) this[this.nombreTabla[t]] = this.valoresPorDefecto(t);
    });
  }

  // --- ELIMINAR ---
  async eliminarFila(tablaNombre: string, index: number) {
    const fila = this[tablaNombre][index];
    if (fila.id_registro && fila.id_registro > 0) {
      if (confirm('¿Seguro que desea eliminar este registro?')) {
        try {
          await this.service.eliminarIncidencia({ id_proyecto: this.id_proyecto, ids: fila.id_registro.toString() });
          this[tablaNombre].splice(index, 1);
        } catch (e) {
          console.error('Error al eliminar', e);
        }
      }
    } else {
      // Si no tiene ID en BD, solo lo quitamos del front
      this[tablaNombre].splice(index, 1);
    }
  }

  // --- UTILIDADES ---
  quitarfoco(element: any) {
    element.target.blur();
    element.target.parentElement.blur();
  }

  cambioVista(ind: any) {
    if (ind == this.subvista) return;
    this.subvista = ind;
  }
  private configTexto(tipo: number, index: number, n: number): { campo: string; roles: ('sup' | 'inf')[] } {
    if (tipo === 2) {
      // "Mayor al 50%" -> [inf]  |  "Entre 50% y 25%" -> [sup, inf]
      return { campo: 'estado', roles: index === 0 ? ['inf'] : ['sup', 'inf'] };
    }
    // EVM: "> 1.15" -> [inf]  |  "1.05 – 1.15" -> [inf, sup]  |  "< 0.85" -> [sup]
    const roles: ('sup' | 'inf')[] = index === 0 ? ['inf'] : (index === n - 1 ? ['sup'] : ['inf', 'sup']);
    return { campo: 'rango', roles };
  }

  // Devuelve los límites de una fila (o null si el texto aún está incompleto)
  private getLimites(tipo: number, tabla: any[], index: number): { sup: any; inf: any } | null {
    const fila = tabla[index];
    if (!fila) return null;

    if (tipo === 1) {
      return { sup: Number(fila.superior), inf: Number(fila.inferior) };
    }

    const cfg = this.configTexto(tipo, index, tabla.length);
    const tokens: string[] = String(fila[cfg.campo] ?? '').match(/\d+(?:[.,]\d+)?/g) || [];
    if (tokens.length !== cfg.roles.length) return null;

    const res: any = { sup: null, inf: null };
    cfg.roles.forEach((r, k) => res[r] = tokens[k]);
    return res;
  }

  // Escribe un límite en una fila. Devuelve true si realmente cambió.
  private setLimite(tipo: number, tabla: any[], index: number, rol: 'sup' | 'inf', valor: any): boolean {
    const fila = tabla[index];
    if (!fila) return false;

    if (tipo === 1) {
      const campo = rol === 'sup' ? 'superior' : 'inferior';
      if (Number(fila[campo]) === Number(valor)) return false;
      fila[campo] = Number(valor);
      return true;
    }

    const cfg = this.configTexto(tipo, index, tabla.length);
    const pos = cfg.roles.indexOf(rol);
    if (pos < 0) return false;                                   // esa fila no tiene ese límite

    const texto = String(fila[cfg.campo] ?? '');
    const tokens = texto.match(/\d+(?:[.,]\d+)?/g) || [];
    if (tokens.length !== cfg.roles.length) return false;        // texto incompleto
    if (tokens[pos] === String(valor)) return false;

    let k = 0;
    fila[cfg.campo] = texto.replace(/\d+(?:[.,]\d+)?/g, m => (k++ === pos ? String(valor) : m));
    return true;
  }

  // Copia el límite modificado a la fila vecina que lo comparte
  private propagarContinuidad(tipo: number, index: number, antes: any, despues: any) {
    if (!despues) return;
    const tabla = this.getTablaPorTipo(tipo);
    const crece = tipo === 1;   // presupuesto crece con el índice; el resto decrece

    (['sup', 'inf'] as ('sup' | 'inf')[]).forEach(rol => {
      if (despues[rol] === null || despues[rol] === undefined) return;
      if (antes && antes[rol] === despues[rol]) return;          // ese límite no cambió

      let vecino: number;
      let rolVecino: 'sup' | 'inf';
      if (crece) {
        if (rol === 'sup') { vecino = index + 1; rolVecino = 'inf'; }
        else { vecino = index - 1; rolVecino = 'sup'; }
      } else {
        if (rol === 'inf') { vecino = index + 1; rolVecino = 'sup'; }
        else { vecino = index - 1; rolVecino = 'inf'; }
      }
      if (vecino < 0 || vecino >= tabla.length) return;

      if (this.setLimite(tipo, tabla, vecino, rolVecino, despues[rol])) {
        // la fila vecina también se guarda en BD
        this.pendientes.add(`${tipo}-${vecino}`);
        this.guardarSubject.next({ tipo, index: vecino });
      }
    });
  }
}

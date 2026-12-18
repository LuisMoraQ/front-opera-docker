import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, UntypedFormControl, UntypedFormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { EncriptadorService } from 'src/app/servicios/encriptador.service';
import { EquiposServiciosService } from 'src/app/servicios/equipos-servicios.service';
import { FormsService } from 'src/app/servicios/forms.service';
import { LogisticaService } from 'src/app/servicios/logistica.service';
import { SubcontratosService } from 'src/app/servicios/subcontratos.service';
import { SwalService } from 'src/app/servicios/swal.service';
import { ModalBasicComponent } from 'src/app/shared/modal-basic/modal-basic.component';
import { RecursosHumanosService } from 'src/app/servicios/recursoshumanos.service';

export interface subcontrato {
  item: string;
  descripcion: string;
  // placa: string;
  fecha_solicitud: string | null;
  unidad: string | null;
  cantidad: number | string;          // Puede venir string de input, pero para operaciones se castea a number
  precio_unitario: number | string;   // Puede venir string de input, pero para operaciones se castea a number
  parcial: number;
  estado: number;
  index_grupo: number;
  id_grupo: number;
  id_subcontrato: number;
  id_registro: number | null;
  id_fila: number | null;
  ind_rep: number | null;
  index_elemento: number;
  id_proyecto: number;
  tipo_registro: string;
  tipo: string;
  nroprov: number;
  tiempo_registrado: number;
  valorGlobal: any;                   // Cambiado de 'null' literal a 'any' o 'number | null'
  desagregadosCompleto: Array<any>;
  total_registrado: number;
}

@Component({
  selector: 'app-subcontratos',
  templateUrl: './subcontratos.component.html',
  styleUrls: ['./subcontratos.component.scss']
})

export class SubcontratosComponent implements OnInit {
  id_proyecto = null
  scrollbut = false;
  @Input() set tabproyecto(value: any) {
    this.id_proyecto = value.get('id_proyecto').value;
    const aspectosGen = value.get('aspectos_generales') as UntypedFormGroup;
    const datosproy = aspectosGen.get('datos_proyecto') as UntypedFormGroup;

  }
  mostrar_carga_todo = false
  listaRegistros = []
  buscando6 = false
  id_registro = null
  tablaRegActividades: any[] = [];
  reqCompletos = []
  tablaRequerimientos = []
  filSelRegAct = null
  filSelReq = null
  tablaSubcontratos = []
  tablaSubcontratosCompleto = []
  filSelSubc = null
  calendario = []
  mesSeleccionado = null
  calendarioFiltrado = null
  grupoSeleccionado = ''
  tablaPlanilla = []
  celdaSel = [null, null];
  sumaPorDiaPlanilla = []
  totalMes = 0
  detalleMensual = []
  actualizarSubcontratos = false
  idSubcontratosEliminar = []
  selFilPlan = null
  verDetalle = ''
  subcontratoEditado = false
  estadoModificado = null
  private acumuladoCantidades: number[] = [];
  private acumuladoParciales: number[] = [];
  resumenPorAnio: any[] = [];
  iduser_local = null
  subvista = 1
  private evitandoDobleEjecucion = false;
  todosExpandidos = true
  tablaSubcontratosAgregar = []
  id_subcontrato_modificar = null
  tipoSeleccionado = 'H-M'
  todosExpandidosNueva = true
  todosExpandidosNueva2 = true
  buscando = false
  columnasEstatica = false
  @ViewChild("modalSubContratoCabecera") modalSubContratoCabecera: ModalBasicComponent;
  @ViewChild("modalSubContrato") modalSubContrato: ModalBasicComponent;
  @ViewChild("modalEstado") modalEstado: ModalBasicComponent;
  @ViewChild('modalPartida') modalPartida: ModalBasicComponent;
  formDesagregado = new UntypedFormGroup({
    id_desagregado: new UntypedFormControl('', []),
    ordenServicio: new UntypedFormControl('', []),
    proveedor: new UntypedFormControl('', []),
    telefono: new UntypedFormControl('', []),
    correo: new UntypedFormControl('', []),
    coste_unitario: new UntypedFormControl('', []),
    unidad: new UntypedFormControl('', []),
    tiempo_programado: new UntypedFormControl('', []),
    tiempo_utilizado: new UntypedFormControl('', []),
    saldo_utilizar: new UntypedFormControl('', []),
    fechaRegistroGlobal: new UntypedFormControl('', []),
    tiempos: new FormArray([]),
    horas_dia: new UntypedFormControl('', []),
    minutos_dia: new UntypedFormControl('', []),
    coste_dia: new UntypedFormControl('', []),
    observaciones: new UntypedFormControl('', [])
  })
  get id_desagregado(): UntypedFormControl { return this.formDesagregado.get('id_desagregado') as UntypedFormControl }
  get ordenServicio(): UntypedFormControl { return this.formDesagregado.get('ordenServicio') as UntypedFormControl }
  get proveedor(): UntypedFormControl { return this.formDesagregado.get('proveedor') as UntypedFormControl }
  get telefono(): UntypedFormControl { return this.formDesagregado.get('telefono') as UntypedFormControl }
  get correo(): UntypedFormControl { return this.formDesagregado.get('correo') as UntypedFormControl }
  get coste_unitario(): UntypedFormControl { return this.formDesagregado.get('coste_unitario') as UntypedFormControl }
  get unidad(): UntypedFormControl { return this.formDesagregado.get('unidad') as UntypedFormControl }
  get tiempo_programado(): UntypedFormControl { return this.formDesagregado.get('tiempo_programado') as UntypedFormControl }
  get tiempo_utilizado(): UntypedFormControl { return this.formDesagregado.get('tiempo_utilizado') as UntypedFormControl }
  get saldo_utilizar(): UntypedFormControl { return this.formDesagregado.get('saldo_utilizar') as UntypedFormControl }
  get horas_dia(): UntypedFormControl { return this.formDesagregado.get('horas_dia') as UntypedFormControl }
  get minutos_dia(): UntypedFormControl { return this.formDesagregado.get('minutos_dia') as UntypedFormControl }
  get coste_dia(): UntypedFormControl { return this.formDesagregado.get('coste_dia') as UntypedFormControl }
  get observaciones(): UntypedFormControl { return this.formDesagregado.get('observaciones') as UntypedFormControl }
  get tiempos(): FormArray {
    return this.formDesagregado.get('tiempos') as FormArray;
  }
  get tiempoTotal(): string {
    let totalMinutos = 0;
    this.tiempos.controls.forEach(control => {
      const tiempo = control.get('tiempo')?.value;
      if (tiempo) {
        const [horas, minutos] = tiempo.split(':').map(Number);
        totalMinutos += (horas * 60) + minutos;
      }
    });

    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;
    return `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}`;
  }
  get fechaRegistroGlobal(): UntypedFormControl {
    return this.formDesagregado.get('fechaRegistroGlobal') as UntypedFormControl;
  }
  formSubcontratoCabecera = new UntypedFormGroup({
    id_subcontrato: new UntypedFormControl('', []),
    descripcion: new UntypedFormControl('', [Validators.required])
  })
  get id_subcontrato(): UntypedFormControl { return this.formSubcontratoCabecera.get('id_subcontrato') as UntypedFormControl }
  get descripcion_subcontrato(): UntypedFormControl { return this.formSubcontratoCabecera.get('descripcion') as UntypedFormControl }

  formSubcontratos = new UntypedFormGroup({
    fila_requerimiento: new UntypedFormControl('', [Validators.required]),
    subcontratos: new FormArray([])
  })
  get fila_requerimiento(): UntypedFormControl { return this.formSubcontratos.get('fila_requerimiento') as UntypedFormControl }
  get subcontratos(): FormArray {
    return this.formSubcontratos.get('subcontratos') as FormArray;
  }
  listaPresupuesto: any[] = [];
  partidaSeleccionada: any = null;
  idxTiempoVinculando: number | null = null;
  vinculandoTodasFilas = false;
  crearSubcontratosAutomatico: boolean = false;
  decimalesVisualizacion: number = 2;
  opcionesDecimales = [2, 3, 4, 5];
  subcontratosSincronizadosGlobal: any[] = [];
  requerimientosDisponibles: any[] = [];
  mostrarDetalleHoras = false; // lo usa la subvista 3
  private ctxEdicion: { idxFila: number; idxDia: number | null; tipo: string } | null = null;
  private idSubcontratoDetalle = null; // (no se usa si no lo necesitas, puedes omitirlo)

  private get tipoActivo(): string { return this.ctxEdicion?.tipo ?? this.tipoSeleccionado; }

  get mostrarTablaTiempos(): boolean {
    if (this.selFilPlan === null) return false;
    if (this.tipoSeleccionado === 'MES') return true;
    return this.celdaSel[0] !== null && this.celdaSel[1] !== null;
  }
  tipoVisual(t: string): string { return t === 'GLOBAL' ? 'PROPIA' : (t || ''); }

  private r5(n: number): number { return Number((n || 0).toFixed(5)); }
  cargarTodosLosSaldos: boolean = false;

  trackReq = (_: number, r: any) => r.indexOriginal;
  indexGrupoParaAgregar: number | null = null;
  totalManual = false;
  private horasDiaPrevio = 0;
  private regsActividadHuerfanos: number[] = [];
  constructor(private RecursosHumanosService: RecursosHumanosService, private fb: FormBuilder, public formService: FormsService, private _logisticaService: LogisticaService, private equiposServiciosService: EquiposServiciosService, private encriptadorService: EncriptadorService, private subcontratosService: SubcontratosService, private toaster: ToastrService) { }

  async ngOnInit() {
    try {
      this.mostrar_carga_todo = true;

      let res = await this._logisticaService.ListarAdquisicionesProy({ id_proyecto: this.id_proyecto });
      this.listaRegistros = res
      this.buscando6 = false;
      if (res?.length > 0) {
        this.id_registro = res[0].id_registro
        await this.cambioDataRegistro()
      }
      else {
      }
      this.mostrar_carga_todo = false
    } catch (error) {
      this.mostrar_carga_todo = false
      SwalService.error()
    }
  }

  quitarfoco(element: any) {
    element.target.blur();
    element.target.parentElement.blur();
  }

  async cambioDataRegistro() {
    this.mostrar_carga_todo = true
    await new Promise(resolve => setTimeout(resolve, 0));

    this.limpiarVariables()
    const obj = { id_proyecto: this.id_proyecto, id_registro: this.id_registro, tipocontra: 4 }
    const resp = await this.equiposServiciosService.listarAgrupamientoRequerimientos(obj)
    const desagregados = await this.listarDesagregadosSubcontratos()
    await this.listarSubcontratos(desagregados)

    const tablaRegActividades = resp.agrupacion
      .filter(element => element.indice == null)
      .map(element => {
        element.servicios = this.tablaSubcontratosCompleto.filter(ele =>
          ele.id_grupo == Number(element.idgrupo) &&
          ele.id_registro == element.id_registro
        );
        return element;
      });
    this.tablaRegActividades = await this.procesarCantidadAcumulada(tablaRegActividades)
    this.reqCompletos = resp.desagregados
    this.grupoSeleccionado = ''
    await this.calcularTotales()
    this.iduser_local = this.encriptadorService.recuperarlocalstory('idusuario');
    this.mostrar_carga_todo = false
  }

  async listarDesagregadosSubcontratos() {
    try {
      const resp = await this.subcontratosService.listarDesagregadosSubcontratos({ id_proyecto: this.id_proyecto })
      return resp
    } catch (error) {
      console.log(error)
      SwalService.error()
    }

  }

  async listarSubcontratos(desagregados: any[]) {
    const obj = { id_proyecto: this.id_proyecto, id_registro: this.id_registro };
    const response = await this.subcontratosService.listarSubcontratos(obj);
    const lista = desagregados || [];

    if (response?.length) {
      for (const element of response) {
        if (element.index_grupo !== 0) {
          element.desagregadosCompleto = lista.filter(ele => ele.id_subcontrato == element.id_subcontrato);
          const precio = Number(element.precio_unitario) || 0;
          element.precio_unitario = precio;
          element.parcial = (Number(element.cantidad) || 0) * precio;
          // para todos los tipos (incluida PROPIA/GLOBAL) lo registrado = suma de desagregados
          element.tiempo_registrado = this.calcularTotalDesagregado(element);
          element.total_registrado = element.tiempo_registrado * precio;
        }
      }
      this.tablaSubcontratosCompleto = response;
    }
  }

  calcularTotalDesagregado(servicio: any): number {
    const lista = servicio.desagregadosCompleto || [];
    return lista.reduce((total: number, d: any) => {
      if (servicio.tipo === 'MES') {
        const detalle = d.horas_detalle
          ? String(d.horas_detalle).split('/').reduce((s: number, r: string) => s + (parseFloat(r.split('|')[2]) || 0), 0)
          : 0;
        return total + (detalle > 0 ? detalle : (Number(d.horas_dia) || 0));
      }
      // H-M, DIA y GLOBAL: horas_dia (en GLOBAL = suma de cantidades del día)
      return total + (Number(d.horas_dia) || 0);
    }, 0);
  }

  limpiarVariables() {
    this.tablaRegActividades = [];
    this.reqCompletos = []
    this.tablaRequerimientos = []
    this.filSelRegAct = null
    this.filSelReq = null
    this.tablaSubcontratos = []
    this.tablaSubcontratosCompleto = []
    this.filSelSubc = null
    // this.id_registro = null
    this.calendario = []
    this.mesSeleccionado = null
    this.calendarioFiltrado = null
    this.grupoSeleccionado = ''
    this.tablaPlanilla = []
    this.celdaSel = [null, null];
    this.sumaPorDiaPlanilla = []
    this.totalMes = 0
    this.detalleMensual = []
    this.actualizarSubcontratos = false
    this.idSubcontratosEliminar = []
    this.selFilPlan = null
    this.verDetalle = ''
    this.subcontratoEditado = false
    // this.tipoSeleccionado = 'H-M';
    this.estadoModificado = null
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];
    this.resumenPorAnio = [];
  }

  procesarCantidadAcumulada(data) {
    return data.map(actividad => {
      const servicios = actividad.servicios || [];
      const totalActividad = servicios
        .filter(s => s.index_elemento !== 0)
        .reduce((t, s) => t + (Number(s.total_registrado) || 0), 0);

      const saldo = actividad.parcial - totalActividad;
      const porcentaje = actividad.parcial !== 0 ? (saldo / actividad.parcial) * 100 : 0;

      return {
        ...actividad,
        presupuestoEjecutado: totalActividad,
        saldo,
        porcentaje,
        servicios: servicios.map(s => ({ ...s, presupuestoEjecutado: Number(s.total_registrado) || 0 }))
      };
    });
  }

  calcularTotales() {
    for (const element of this.tablaRequerimientos) {
      const filtrados = this.tablaSubcontratos.filter((ele: subcontrato) =>
        Number(ele.id_registro) === Number(element.id_registro) &&
        Number(ele.ind_rep) === Number(element.indrep) &&
        Number(ele.id_grupo) === Number(element.idgrupo) &&
        Number(ele.id_fila) === Number(element.idfila)
      );

      if (filtrados.length === 0) continue; // Protección si no hay registros

      const primerServicio = filtrados[0];
      const tienenMismoTipo = filtrados.every(s => s.tipo === primerServicio?.tipo);
      const tienenMismoPrecio = filtrados.every(s => Number(s.precio_unitario) === Number(primerServicio?.precio_unitario));
      const sonHomogeneos = tienenMismoTipo && tienenMismoPrecio;

      const sumaTotalTiempo = filtrados.reduce((acc, item) => acc + (Number(item.tiempo_registrado) || 0), 0);
      const sumaTotalRegistrado = filtrados.reduce((sum, ele) =>
        sum + ((ele.tiempo_registrado !== 0 && ele.precio_unitario !== 0) ? (Number(ele.total_registrado) || 0) : 0), 0);

      // Mantenimiento de valores acumulados siempre
      element.parcial_usada = sumaTotalRegistrado;

      if (sonHomogeneos) {
        element.cantidad_usada = sumaTotalTiempo;
        element.precio_usada = primerServicio.precio_unitario;
      } else {
        // Si es valor global/heterogéneo, mantén las sumas totales acumuladas si tu UI lo requiere
        element.cantidad_usada = sumaTotalTiempo;
        element.precio_usada = null; // O el valor promedio/global
      }

      element.saldo = (Number(element.parcial) || 0) - (Number(element.parcial_usada) || 0);
    }

    // Recalcular acumulados por grupo
    let acumuladoGrupo = 0;
    let acumuladoTotal = 0;

    for (let i = this.tablaSubcontratos.length - 1; i >= 0; i--) {
      const element = this.tablaSubcontratos[i];
      if (element.index_grupo === 0) {
        element.parcial = acumuladoGrupo;
        acumuladoTotal += acumuladoGrupo;
        acumuladoGrupo = 0;
      } else {
        acumuladoGrupo += Number(element.parcial) || 0;
      }
    }
  }

  async cambioVista(ind: any) {
    if (ind == this.subvista) {
      return
    }
    if (this.subcontratoEditado) {
      this.evitandoDobleEjecucion = true;
      await this.guardarActualizarCambiosDesagregado(true);
      this.evitandoDobleEjecucion = false;
    }
    this.subvista = ind;
    if (this.subvista == 2 || this.subvista == 3) {
      this.mostrar_carga_todo = true
      const resp = await this.equiposServiciosService.obtenerCalendarioProyecto({ id_proyecto: this.id_proyecto, meses_adicionales: 5 })
      if (resp.calendario_por_meses?.length) {
        this.selFilPlan = null
        this.verDetalle = ''
        this.detalleMensual = []
        this.calendario = resp.calendario_por_meses
        this.mesSeleccionado = 0
        this.calendarioFiltrado = this.calendario[this.mesSeleccionado]
        this.celdaSel = [null, null]
        this.subcontratoEditado = false
        this.formDesagregado.reset()
        this.formDesagregado.disable()
        this.formDesagregado.get('tiempos')?.disable();
        this.grupoSeleccionado = ''
        const desagredados = await this.listarDesagregadosSubcontratos()
        await this.filtrarPlanillaSubcontratos(desagredados)

      } else {

      }
      this.mostrar_carga_todo = false
    } else {
      this.mostrar_carga_todo = true
      let res = await this._logisticaService.ListarAdquisicionesProy({ id_proyecto: this.id_proyecto });
      this.listaRegistros = res
      this.buscando6 = false;
      if (res?.length > 0) {
        this.id_registro = res[0].id_registro
        await this.cambioDataRegistro()
      }
      this.mostrar_carga_todo = false
    }

  }

  async selTablaRegAct(row, i) {
    if (i !== this.filSelRegAct) {
      this.mostrar_carga_todo = true;
      this.filSelRegAct = i;
      this.filSelSubc = null;
      this.filSelReq = null;

      const tablaRequerimientos = this.reqCompletos.filter(ele => row.idgrupo == ele.idgrupo);
      const id_prov = row.nroprov;

      this.tablaRequerimientos = tablaRequerimientos.map(servicio => {
        let precioSeleccionado = 0;
        let marcaSeleccionada = '';

        switch (Number(id_prov)) {
          case 1:
            precioSeleccionado = Number(servicio.preciosol1) || 0;
            marcaSeleccionada = servicio.marca1 || '';
            break;
          case 2:
            precioSeleccionado = Number(servicio.preciosol2) || 0;
            marcaSeleccionada = servicio.marca2 || '';
            break;
          case 3:
            precioSeleccionado = Number(servicio.preciosol3) || 0;
            marcaSeleccionada = servicio.marca3 || '';
            break;
        }
        const cantidad = Number(servicio.cantidad) || 0;
        const parcial = precioSeleccionado * cantidad;
        const encontrados = this.tablaSubcontratosCompleto.filter(ele =>
          Number(servicio.idgrupo) === Number(ele.id_grupo) &&
          Number(servicio.idfila) === Number(ele.id_fila)
        );
        const resultado = this.procesarElementosEncontrados(encontrados);
        // --- EVALUACIÓN DEL ESTADO ---
        // Comparación de parciales con margen para evitar fallos por flotantes
        const sonParcialesIguales = parcial > 0 && Math.abs(parcial - resultado.parcial_usada) < 0.01;

        // Es CULMINADO (2) si los parciales son iguales O si todos los encontrados están en estado 2
        const esCulminado = sonParcialesIguales || resultado.todos_culminados;
        const estadoCalculado = esCulminado ? 2 : 1;

        return {
          ...servicio,
          precio: precioSeleccionado,
          marca: marcaSeleccionada,
          parcial: parcial,
          precio_usada: resultado.precio_usada,
          cantidad_usada: resultado.cantidad_usada,
          parcial_usada: resultado.parcial_usada,
          todos_iguales: resultado.todos_iguales,
          saldo: parcial - resultado.parcial_usada,
          estado: estadoCalculado // <--- Asignamos el estado evaluado
        };
      });

      // Filtrar y ordenar la vista de servicios
      const tablaServicios = this.tablaSubcontratosCompleto.filter(ele =>
        Number(ele.id_grupo) === Number(row.idgrupo)
      );

      this.tablaSubcontratos = [...tablaServicios]
        .sort((a, b) => a.index_grupo - b.index_grupo || a.index_elemento - b.index_elemento)
        .map(item => ({
          ...item,
          icomost: '1',
          visible: true
        }));

      this.todosExpandidos = true;
      this.mostrar_carga_todo = false;
    }
  }

  procesarElementosEncontrados(encontrados: any[]) {
    if (!encontrados || encontrados.length === 0) {
      return {
        precio_usada: null,
        cantidad_usada: null,
        parcial_usada: 0,
        todos_iguales: null,
        todos_culminados: false
      };
    }

    // Convertimos explícitamente a Number
    const primerPrecio = Number(encontrados[0].precio_unitario) || 0;
    const primerTipo = encontrados[0].tipo;

    const todosMismoPrecio = encontrados.every(
      ele => Number(ele.precio_unitario) === primerPrecio
    );
    const todosMismoTipo = encontrados.every(ele => ele.tipo === primerTipo);

    // Verificamos si absolutamente TODOS los elementos asociados ya están culminados (estado == 2)
    const todosCulminados = encontrados.every(ele => Number(ele.estado) === 2);

    const sumaTotalRegistrado = encontrados.reduce(
      (sum, ele) => sum + (Number(ele.total_registrado) || 0), 0
    );

    const sumaTiempoRegistrado = encontrados.reduce(
      (sum, ele) => sum + (Number(ele.tiempo_registrado) || 0), 0
    );

    return {
      precio_usada: todosMismoPrecio && todosMismoTipo ? primerPrecio : null,
      cantidad_usada: sumaTiempoRegistrado,
      parcial_usada: sumaTotalRegistrado,
      todos_iguales: todosMismoPrecio && todosMismoTipo,
      todos_culminados: todosCulminados
    };
  }

  selTablaReq(row, i) {
    this.filSelReq = i
  }

  abrirModalSubcontrato() {
    this.formSubcontratoCabecera.reset();
    this.crearSubcontratosAutomatico = false;   // <-- AÑADIR
    this.modalSubContratoCabecera.show();
  }

  cerrarModalSubcontrato() {
    this.modalSubContratoCabecera.hide()
  }

  // async agregarSubcontrato() {
  //   try {
  //     if (this.formSubcontratoCabecera.invalid) {
  //       this.formSubcontratoCabecera.markAllAsTouched()
  //       this.toaster.error(
  //         'Formulario incompleto',
  //         'Error',
  //         {
  //           closeButton: false,
  //           positionClass: 'toast-bottom-right',
  //           timeOut: 4000,
  //         }
  //       );
  //       return
  //     }
  //     this.mostrar_carga_todo = true
  //     const gruposExistentes = this.tablaSubcontratos.filter(ele => ele.index_elemento == 0)
  //     const elementoMayorIndex = gruposExistentes.reduce((max, ele) =>
  //       ele.index_grupo > max.index_grupo ? ele : max
  //       , gruposExistentes[0]);
  //     const filaRegAct = this.tablaRegActividades[this.filSelRegAct]
  //     const subcontrato: subcontrato = {
  //       cantidad: null,
  //       descripcion: this.descripcion_subcontrato.value,
  //       id_grupo: filaRegAct.idgrupo,
  //       fecha_solicitud: null,
  //       id_registro: filaRegAct.id_registro,
  //       index_grupo: elementoMayorIndex?.index_grupo ? (elementoMayorIndex.index_grupo + 1) : 1,
  //       estado: null,
  //       item: null,
  //       parcial: 0,
  //       // placa: null,
  //       precio_unitario: null,
  //       unidad: null,
  //       id_subcontrato: null,
  //       id_fila: filaRegAct.idfila,
  //       ind_rep: null,
  //       index_elemento: 0,
  //       id_proyecto: this.id_proyecto,
  //       tipo: null,
  //       tipo_registro: null,
  //       nroprov: null,
  //       tiempo_registrado: 0,
  //       valorGlobal: null,
  //       desagregadosCompleto: [],
  //       total_registrado: 0,
  //     }
  //     const subcontratosArray = [subcontrato];
  //     const idsInsertados = await this.subcontratosService.guardarSubcontrato(subcontratosArray)
  //     if (idsInsertados && idsInsertados.length > 0) {
  //       subcontratosArray.forEach((serv, index) => {
  //         if (index < idsInsertados.length) {
  //           serv.id_subcontrato = idsInsertados[index];
  //         }
  //       });
  //       this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.concat(subcontratosArray)
  //       const row = this.tablaRegActividades[this.filSelRegAct]
  //       const i = this.filSelRegAct
  //       this.filSelRegAct = null
  //       await this.selTablaRegAct(row, i)
  //       this.modalSubContratoCabecera.hide();
  //     } else {
  //       SwalService.error('No se pudieron guardar los servicios');
  //     }

  //     this.mostrar_carga_todo = false
  //   } catch (error) {
  //     this.mostrar_carga_todo = false
  //     SwalService.error()
  //     console.log(error)
  //   }
  // }

  async agregarSubcontrato() {
    try {
      if (this.formSubcontratoCabecera.invalid) {
        this.formSubcontratoCabecera.markAllAsTouched();
        this.toaster.error('Formulario incompleto', 'Error', { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000 });
        return;
      }
      this.mostrar_carga_todo = true;
      const filaRegAct = this.tablaRegActividades[this.filSelRegAct];

      const gruposExistentes = this.tablaSubcontratos.filter(ele => ele.index_elemento == 0);
      const mayor = gruposExistentes.length
        ? gruposExistentes.reduce((max, ele) => (ele.index_grupo > max.index_grupo ? ele : max), gruposExistentes[0])
        : null;
      const nuevoIndexGrupo = mayor?.index_grupo ? (mayor.index_grupo + 1) : 1;

      const cabecera: subcontrato = {
        cantidad: null, descripcion: this.descripcion_subcontrato.value, id_grupo: filaRegAct.idgrupo,
        fecha_solicitud: null, id_registro: filaRegAct.id_registro, index_grupo: nuevoIndexGrupo,
        estado: null, item: null, parcial: 0, precio_unitario: null, unidad: null, id_subcontrato: null,
        id_fila: filaRegAct.idfila, ind_rep: null, index_elemento: 0, id_proyecto: this.id_proyecto,
        tipo: null, tipo_registro: null, nroprov: null, tiempo_registrado: 0, valorGlobal: null,
        desagregadosCompleto: [], total_registrado: 0
      };

      const auto: subcontrato[] = [];
      if (this.crearSubcontratosAutomatico) {
        const requerimientos = this.reqCompletos.filter(ele => Number(ele.idgrupo) === Number(filaRegAct.idgrupo));
        let orden = 1;

        for (const req of requerimientos) {
          const requerida = Number(req.cantidad) || 0;
          const hermanos = this.obtenerHermanosTabla(req.idfila, req.indrep, filaRegAct.idgrupo)
            .filter(e => Number(e.id_registro) === Number(filaRegAct.id_registro));
          const yaCreada = hermanos.reduce((s, e) => s + (Number(e.cantidad) || 0), 0);
          const saldo = requerida - yaCreada;
          if (saldo <= 0) continue;

          const precio = this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov);
          // hereda de hermanos; si no hay, deduce por unidad (HM/DIA/MES) o GLOBAL
          const tipo = this.tipoInicialRequerimiento(req.idfila, req.indrep, req.unidad, filaRegAct.idgrupo);
          const tipoRegistro = hermanos[0]?.tipo_registro || 'ALQUILADO';

          auto.push({
            cantidad: saldo, descripcion: req.descripcion, id_grupo: filaRegAct.idgrupo, fecha_solicitud: null,
            id_registro: filaRegAct.id_registro, index_grupo: nuevoIndexGrupo, estado: 1,
            item: 'E-' + req.idfila + (Number(req.indrep) > 0 ? '-' + req.indrep : ''),
            parcial: saldo * precio, precio_unitario: precio, unidad: req.unidad, id_subcontrato: null,
            id_fila: req.idfila, ind_rep: req.indrep, index_elemento: orden++, id_proyecto: this.id_proyecto,
            tipo, tipo_registro: tipoRegistro, nroprov: filaRegAct.nroprov, tiempo_registrado: 0,
            valorGlobal: null, desagregadosCompleto: [], total_registrado: 0
          });
        }

        if (auto.length === 0) {
          this.toaster.warning(
            'No se puede crear el subcontrato. Todos los requerimientos de este grupo ya alcanzaron su cantidad máxima.',
            'Tope Alcanzado', { positionClass: 'toast-bottom-right', timeOut: 5000 });
          this.mostrar_carga_todo = false;
          return;
        }
      }

      const subcontratosArray = [cabecera, ...auto];
      const idsInsertados = await this.subcontratosService.guardarSubcontrato(subcontratosArray);
      if (!idsInsertados || !idsInsertados.length) {
        SwalService.error('No se pudieron guardar los subcontratos');
        this.mostrar_carga_todo = false;
        return;
      }
      subcontratosArray.forEach((serv, index) => {
        if (index < idsInsertados.length) serv.id_subcontrato = idsInsertados[index];
      });
      this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.concat(subcontratosArray);

      const row = this.tablaRegActividades[this.filSelRegAct];
      const i = this.filSelRegAct;
      this.filSelRegAct = null;
      await this.selTablaRegAct(row, i);
      await this.calcularTotales();

      this.modalSubContratoCabecera.hide();
      this.crearSubcontratosAutomatico = false;
      this.toaster.success(
        auto.length ? `Subcontrato creado con ${auto.length} registro(s) automático(s)` : 'Se guardó correctamente',
        'Éxito', { positionClass: 'toast-bottom-right', timeOut: 3000 });
      this.mostrar_carga_todo = false;
    } catch (error) {
      this.mostrar_carga_todo = false;
      SwalService.error();
      console.log(error);
    }
  }

  calcularSum(row, i) {
    let total = 0
    if (i < this.tablaSubcontratos.length - 1) {
      for (let index = i + 1; index < this.tablaSubcontratos.length; index++) {
        if (this.tablaSubcontratos[index]?.index_elemento !== 0) {
          total = this.tablaSubcontratos[index].total_registrado + total;
        } else {
          break
        }
      }
    }
    return total
  }

  abrirModalSubcontratos(row?: subcontrato, esEdicion: boolean = false) {
    this.actualizarSubcontratos = false;
    this.subcontratos.clear();
    this.subcontratosSincronizadosGlobal = [];
    this.fila_requerimiento.reset('');
    this.formSubcontratos.markAsPristine();
    this.formSubcontratos.markAsUntouched();
    this.tablaSubcontratosAgregar = [];
    this.idSubcontratosEliminar = [];
    this.cargarTodosLosSaldos = false;
    this.indexGrupoParaAgregar = null;

    this.requerimientosDisponibles = this.construirRequerimientosDisponibles();

    if (row) {
      if (row.index_elemento === 0) {
        this.indexGrupoParaAgregar = row.index_grupo;
        if (esEdicion) {
          this.actualizarSubcontratos = true;
        }
      } else {
        this.actualizarSubcontratos = true;
      }

      if (this.actualizarSubcontratos) {
        const elementosGrupo = this.tablaSubcontratos.filter(
          ele => ele.index_grupo == row.index_grupo && ele.index_elemento !== 0
        );

        for (const req of elementosGrupo) {
          const fecha_solicitud = req.fecha_solicitud ? req.fecha_solicitud.split('T')[0] : null;
          const tipo = this.obtenerHermanosTabla(req.id_fila, req.ind_rep)[0]?.tipo || req.tipo;
          const bloquear = this.itemTieneDesagregados(req.id_fila, req.ind_rep);

          // 🟢 1. Calculamos el tope real para este requerimiento
          const reqOriginal = this.reqCompletos.find(
            r => Number(r.idfila) === Number(req.id_fila) && Number(r.indrep) === Number(req.ind_rep)
          );
          const requeridaTotal = Number(reqOriginal?.cantidad) || Number(req.cantidad) || 0;

          // 🟢 2. Buscamos cuánto se ha usado en OTROS subcontratos (excluyendo este que estamos editando)
          const hermanos = this.obtenerHermanosTabla(req.id_fila, req.ind_rep, req.id_grupo)
            .filter(e => Number(e.id_registro) === Number(req.id_registro) && Number(e.id_subcontrato) !== Number(req.id_subcontrato));

          const cantidadOtros = hermanos.reduce((s, e) => s + (Number(e.cantidad) || 0), 0);

          // 🟢 3. El máximo permitido es el total requerido menos lo usado en otros
          const maxCantidad = requeridaTotal - cantidadOtros;

          const form = this.fb.group({
            item: ['E-' + req.id_fila + (Number(req.ind_rep) > 0 ? '-' + req.ind_rep : '')],
            descripcion: [req?.descripcion || '', Validators.required],
            fecha_solicitud: [fecha_solicitud],
            unidad: [req.unidad, [Validators.required]],
            cantidad: [req.cantidad, [Validators.required, Validators.min(0.00001)]],
            precio_unitario: [req.precio_unitario, [Validators.required]],
            parcial: [req.cantidad * req.precio_unitario],
            estado: [req?.estado],
            index_grupo: [req?.index_grupo],
            id_grupo: [req?.id_grupo],
            id_subcontrato: [req?.id_subcontrato],
            id_registro: [req.id_registro],
            id_fila: [req?.id_fila],
            ind_rep: [req?.ind_rep],
            index_elemento: [req?.index_elemento],
            id_proyecto: [req?.id_proyecto],
            tipo_registro: [req?.tipo_registro],
            tipo: [{ value: tipo, disabled: bloquear }],
            nroprov: [req?.nroprov],
            desagregadosCompleto: [req?.desagregadosCompleto],
            tiempo_registrado: [req?.tiempo_registrado],
            total_registrado: [req?.total_registrado]
          });

          // 🟢 4. AQUÍ APLICAMOS EL VALIDADOR DE TOPE
          this.aplicarValidadorTope(form, maxCantidad);

          this.subcontratos.push(form);
          this.escucharCambioTipo(form);

        }
        this.revalidarTopes()
      }
    }
    this.modalSubContrato.show();
  }

  tipoDebeBloquearse(requerimiento: any): boolean {
    // 1) El subcontrato actual ya tiene registros propios -> bloquear
    if (requerimiento?.desagregadosCompleto?.length > 0 || Number(requerimiento?.tiempo_registrado) > 0) {
      return true;
    }

    // 2) Buscar a TODOS los hermanos (mismo id_fila e ind_rep) en toda la tabla general
    //    Si CUALQUIERA de ellos tiene registros -> bloquear
    const hermanosConRegistros = this.tablaSubcontratosCompleto.filter(ele =>
      Number(ele.id_fila) === Number(requerimiento?.id_fila) &&
      Number(ele.ind_rep) === Number(requerimiento?.ind_rep) &&
      Number(ele.id_subcontrato) !== Number(requerimiento?.id_subcontrato) &&
      (ele.desagregadosCompleto?.length > 0 || Number(ele.tiempo_registrado) > 0)
    );

    return hermanosConRegistros.length > 0;
  }

  cerrarModalEquipo() {
    this.modalSubContrato.hide()
    this.subcontratosSincronizadosGlobal = [];
  }

  // Verifica si un requerimiento ya fue registrado/agregado como GLOBAL
  requerimientoEsGlobal(idFila: any, indexIgnorarModal: number = -1): boolean {
    if (!idFila) return false;

    // 1. Validar en registros guardados en la tabla principal
    const existeEnTabla = this.tablaSubcontratosCompleto.some(
      item => Number(item.id_fila) === Number(idFila)
    );

    if (existeEnTabla) return true;

    // 2. Validar en el FormArray del modal actual (por si se agregaron varias filas antes de guardar)
    const existeEnModal = this.subcontratos.controls.some((ctrl, index) => {
      if (index === indexIgnorarModal) return false; // Para permitir edición sobre la misma fila si fuera necesario
      const val = ctrl.value;
      return Number(val.id_fila) === Number(idFila);
    });

    return existeEnModal;
  }

  selTablaServ(row, i) {
    this.filSelSubc = i
  }


  agregarFila() {
    const idx = this.formSubcontratos.get('fila_requerimiento')?.value;
    if (idx === '' || idx === null) return;
    const req = this.requerimientosDisponibles.find(r => r.indexOriginal == idx);
    if (!req) return;

    const yaEnTabla = this.subcontratos.controls.some(
      c => c.get('id_fila')?.value == req.idfila && c.get('ind_rep')?.value == req.indrep
    );
    if (yaEnTabla) {
      this.toaster.warning('Este requerimiento ya está en la lista', 'Aviso', {
        positionClass: 'toast-bottom-right', timeOut: 3000
      });
      return;
    }

    const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
    const hermanos = this.obtenerHermanosTabla(req.idfila, req.indrep, filaRegAct.idgrupo)
      .filter(e => Number(e.id_registro) === Number(filaRegAct.id_registro));
    const yaCreada = hermanos.reduce((s, e) => s + (Number(e.cantidad) || 0), 0);
    const saldo = (Number(req.cantidad) || 0) - yaCreada;
    if (saldo <= 0) {
      this.toaster.warning('Este requerimiento ya alcanzó su tope', 'Aviso', {
        positionClass: 'toast-bottom-right', timeOut: 3000
      });
      return;
    }

    const precio = this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov);
    const tipo = this.tipoInicialRequerimiento(req.idfila, req.indrep, req.unidad, filaRegAct.idgrupo);
    const tipoRegistro = hermanos[0]?.tipo_registro || 'ALQUILADO';

    const form = this.fb.group({
      id_subcontrato: [null],
      item: ['E-' + req.idfila + (Number(req.indrep) > 0 ? '-' + req.indrep : '')],
      descripcion: [req.descripcion, Validators.required],
      unidad: [req.unidad, Validators.required],
      cantidad: [saldo, [Validators.required, Validators.min(0.00001)]],
      precio_unitario: [precio],
      parcial: [saldo * precio],
      total_registrado: [0],
      tiempo_registrado: [0],
      tipo_registro: [tipoRegistro],
      tipo: [tipo],
      estado: [1],
      id_fila: [req.idfila],
      ind_rep: [req.indrep],
      indexOriginal: [req.idfila],
      maxCantidad: [saldo]
    });

    this.aplicarValidadorTope(form, saldo);
    this.subcontratos.push(form);
    this.revalidarTopes()
    this.formSubcontratos.get('fila_requerimiento')?.setValue('');
    this.tablaSubcontratosAgregar = [...this.subcontratos.controls];
  }

  crearFilaServicio(): FormGroup {
    const requerimiento = this.tablaRequerimientos[this.fila_requerimiento.value];
    const regAct = this.tablaRegActividades[this.filSelRegAct];
    const idFila = requerimiento?.idfila;
    const indRep = requerimiento?.indrep;

    const saldo = this.saldoRequerimiento(requerimiento);       // por defecto el saldo restante
    const precio = Number(requerimiento?.precio) || 0;
    const hermanosTabla = this.obtenerHermanosTabla(idFila, indRep, regAct?.idgrupo);
    const tipo = this.tipoInicialRequerimiento(idFila, indRep, requerimiento?.unidad, regAct?.idgrupo);
    const bloquear = hermanosTabla.length > 0 || this.itemTieneDesagregados(idFila, indRep);
    const tipoRegistro = hermanosTabla[0]?.tipo_registro || 'ALQUILADO';

    const form = this.fb.group({
      item: ['E-' + idFila + (Number(indRep) > 0 ? '-' + indRep : '')],
      descripcion: [requerimiento?.descripcion || '', Validators.required],
      placa: [''],
      fecha_solicitud: [requerimiento?.fecha_sol],
      unidad: [requerimiento?.unidad],
      cantidad: [saldo, [Validators.required, Validators.min(0.00001)]],
      precio_unitario: [precio, [Validators.required]],
      parcial: [saldo * precio, [Validators.required]],
      estado: [1],
      index_grupo: [0],
      id_grupo: [0],
      id_subcontrato: [null],
      id_registro: [requerimiento?.id_registro],
      id_fila: [idFila],
      ind_rep: [indRep],
      index_elemento: [this.subcontratos.length],
      id_proyecto: [this.id_proyecto],
      tipo_registro: [tipoRegistro],
      tipo: [{ value: tipo, disabled: bloquear }],
      nroprov: [regAct?.nroprov],
      desagregadosCompleto: [[]],
      tiempo_registrado: [0],
      total_registrado: [{ value: 0, disabled: true }]
    });

    this.escucharCambioTipo(form);
    return form;
  }


  eliminarFilaModal(index: number) {
    // 1. Obtenemos el grupo actual del FormArray
    const equipoFormGroup = this.subcontratos.at(index);
    const valorForm = equipoFormGroup.value;

    // 2. Evaluamos desagregados (o desagregadosCompleto según cómo lo hayas nombrado)
    const desagregados = valorForm.desagregados || valorForm.desagregadosCompleto || [];

    if (desagregados && desagregados.length > 0) {
      this.toaster.error(
        'El equipo tiene registros en planilla, elimine todos los registros en planilla para poder eliminar',
        '',
        {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        }
      );
      return; // Cancela la eliminación
    }

    // 3. Si es en modo actualización, registramos el ID para eliminar en el backend
    if (this.actualizarSubcontratos) {
      const id = valorForm.id_subcontrato;
      if (id && !this.idSubcontratosEliminar.includes(id)) {
        this.idSubcontratosEliminar.push(id);
      }
    }

    // 4. Eliminamos la fila y reordenamos
    this.subcontratos.removeAt(index);
    this.reordenarPorGrupo();
  }

  reordenarPorGrupo() {
    const valores = this.subcontratos.value;

    const grupos = {};

    for (let i = 0; i < valores.length; i++) {
      const grupo = valores[i].index_grupo;
      if (!grupos[grupo]) {
        grupos[grupo] = [];
      }
      grupos[grupo].push({ index: i, valor: valores[i] });
    }

    for (let grupo in grupos) {
      const elementos = grupos[grupo];
      elementos.sort((a, b) => (a.valor.index_elemento || 0) - (b.valor.index_elemento || 0));

      for (let j = 0; j < elementos.length; j++) {
        this.subcontratos.at(elementos[j].index).patchValue({
          index_elemento: j + 1  // Empieza en 1
        });
      }
    }
  }

  // async agregarEquipo() {
  //   try {
  //     if (this.formSubcontratos.invalid || !this.subcontratos.value?.length) {
  //       this.formSubcontratos.markAllAsTouched();
  //       this.toaster.error(
  //         'Formulario incompleto',
  //         'Error',
  //         {
  //           closeButton: false,
  //           positionClass: 'toast-bottom-right',
  //           timeOut: 4000,
  //         }
  //       );
  //       return;
  //     }

  //     this.mostrar_carga_todo = true;
  //     const filaServicio = this.tablaSubcontratos[this.filSelSubc];

  //     const filtrados = this.tablaSubcontratos.filter(
  //       ele => ele.index_grupo == filaServicio.index_grupo && ele.index_elemento !== 0
  //     );
  //     const filaRegAct = this.tablaRegActividades[this.filSelRegAct];

  //     let serviciosArray = [];
  //     let i = filtrados.length + 1;

  //     for (const element of this.subcontratos.getRawValue()) {

  //       // Si es GLOBAL y por algún motivo el total_registrado venía en 0, 
  //       // aseguramos que tome el valor de 'parcial' o la multiplicación de cantidad * precio
  //       const totalRegistradoCalculado = element.tipo === 'GLOBAL'
  //         ? (element.total_registrado || (element.precio_unitario * element.cantidad))
  //         : (element.total_registrado || 0);

  //       const equipo: subcontrato = {
  //         cantidad: this.formService.redondeo(element.cantidad, 5),
  //         descripcion: element.descripcion,
  //         id_grupo: filaRegAct.idgrupo,
  //         fecha_solicitud: element.fecha_solicitud,
  //         id_registro: element.id_registro,
  //         id_fila: element.id_fila,
  //         ind_rep: element.ind_rep,
  //         index_grupo: filaServicio.index_grupo,
  //         estado: 1,
  //         item: element.item,
  //         parcial: element.precio_unitario * element.cantidad,
  //         // placa: element.placa,
  //         precio_unitario: this.formService.redondeo(element.precio_unitario, 5),
  //         unidad: element.unidad,
  //         id_subcontrato: null,
  //         index_elemento: i,
  //         id_proyecto: this.id_proyecto,
  //         tipo: element.tipo,
  //         tipo_registro: element.tipo_registro,
  //         nroprov: element.nroprov,

  //         // FIX: Mantenemos los valores que vienen del FormArray en lugar de forzar 0
  //         tiempo_registrado: element.tiempo_registrado ?? 0,
  //         valorGlobal: element.valorGlobal ?? null,
  //         desagregadosCompleto: element.desagregadosCompleto ?? [],
  //         total_registrado: totalRegistradoCalculado
  //       };

  //       serviciosArray.push(equipo);
  //       i++;
  //     }
  //     const idsInsertados = await this.subcontratosService.guardarSubcontrato(serviciosArray);

  //     if (idsInsertados && idsInsertados.length > 0) {
  //       serviciosArray.forEach((serv, index) => {
  //         if (index < idsInsertados.length) {
  //           serv.id_subcontrato = idsInsertados[index];
  //         }
  //       });

  //       this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.concat(serviciosArray);
  //       const row = this.tablaRegActividades[this.filSelRegAct];
  //       const indexAct = this.filSelRegAct;
  //       this.filSelRegAct = null;

  //       await this.selTablaRegAct(row, indexAct);
  //       this.modalSubContrato.hide();
  //       this.toaster.success('Se guardó correctamente', 'Éxito');
  //     } else {
  //       SwalService.error('No se pudieron guardar los servicios');
  //     }

  //     this.mostrar_carga_todo = false;
  //   } catch (error) {
  //     this.mostrar_carga_todo = false;
  //     SwalService.error();
  //     console.error(error);
  //   }
  // }
  async agregarEquipo() {
    try {
      // 1. Validaciones iniciales
      if (this.subcontratos.length === 0) {
        this.toaster.warning('Agregue al menos un subcontrato', 'Aviso', { positionClass: 'toast-bottom-right', timeOut: 3000 });
        return;
      }
      this.subcontratos.markAllAsTouched();
      if (this.subcontratos.invalid) {
        this.toaster.error('Formulario incompleto', 'Error', { positionClass: 'toast-bottom-right', timeOut: 4000 });
        return;
      }

      const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
      if (!filaRegAct) return;

      this.mostrar_carga_todo = true;

      let nuevoIndexGrupo = this.indexGrupoParaAgregar;
      let requiereCabecera = false;

      // 2. Si no estamos agregando a un grupo existente, calculamos un nuevo index_grupo
      if (!nuevoIndexGrupo) {
        const gruposExistentes = this.tablaSubcontratos.filter(ele => ele.index_elemento == 0);
        const mayor = gruposExistentes.length
          ? gruposExistentes.reduce((max, ele) => (ele.index_grupo > max.index_grupo ? ele : max), gruposExistentes[0])
          : null;
        nuevoIndexGrupo = mayor?.index_grupo ? mayor.index_grupo + 1 : 1;
        requiereCabecera = true;
      }

      // 3. Calcular el siguiente index_elemento para ese grupo
      let orden = 1;
      if (!requiereCabecera) {
        // Buscamos todos los elementos del grupo al que vamos a agregar
        const elementosGrupo = this.tablaSubcontratosCompleto.filter(e =>
          Number(e.index_grupo) === Number(nuevoIndexGrupo) &&
          Number(e.id_grupo) === Number(filaRegAct.idgrupo)
        );
        if (elementosGrupo.length > 0) {
          // Tomamos el mayor index_elemento y le sumamos 1
          orden = Math.max(...elementosGrupo.map(e => Number(e.index_elemento) || 0)) + 1;
        }
      }

      const auto: subcontrato[] = [];

      // 4. Recorremos el FormArray con los requerimientos seleccionados
      for (const ctrl of this.subcontratos.controls) {
        const v = ctrl.getRawValue();
        const cant = Number(v.cantidad) || 0;
        const pu = Number(v.precio_unitario) || 0;
        const parcial = cant * pu;

        auto.push({
          cantidad: cant,
          descripcion: v.descripcion,
          id_grupo: filaRegAct.idgrupo,
          fecha_solicitud: null,
          id_registro: filaRegAct.id_registro,
          index_grupo: nuevoIndexGrupo,
          estado: 1,
          item: v.item,
          parcial: parcial,
          precio_unitario: pu,
          unidad: v.unidad,
          id_subcontrato: null,
          id_fila: v.id_fila,
          ind_rep: Number(v.ind_rep) || 0,
          index_elemento: orden++,
          id_proyecto: this.id_proyecto,
          tipo: v.tipo,
          tipo_registro: v.tipo_registro,
          nroprov: filaRegAct.nroprov || 0,
          tiempo_registrado: 0,
          valorGlobal: null,
          desagregadosCompleto: [],
          total_registrado: 0
        });
      }

      const subcontratosArray: subcontrato[] = [];

      // 5. Solo insertar cabecera si estamos creando un grupo NUEVO
      if (requiereCabecera) {
        const cabecera: subcontrato = {
          cantidad: null, descripcion: 'Subcontrato ' + nuevoIndexGrupo, id_grupo: filaRegAct.idgrupo,
          fecha_solicitud: null, id_registro: filaRegAct.id_registro, index_grupo: nuevoIndexGrupo,
          estado: null, item: null, parcial: 0, precio_unitario: null, unidad: null, id_subcontrato: null,
          id_fila: filaRegAct.idfila, ind_rep: null, index_elemento: 0, id_proyecto: this.id_proyecto,
          tipo: null, tipo_registro: null, nroprov: null, tiempo_registrado: 0, valorGlobal: null,
          desagregadosCompleto: [], total_registrado: 0
        };
        subcontratosArray.push(cabecera);
      }

      subcontratosArray.push(...auto);

      // 6. Guardar en BD
      const idsInsertados = await this.subcontratosService.guardarSubcontrato(subcontratosArray);

      if (!idsInsertados || !idsInsertados.length) {
        SwalService.error('No se pudieron guardar los subcontratos');
        this.mostrar_carga_todo = false;
        return;
      }

      // 7. Asignar IDs devueltos
      subcontratosArray.forEach((s, i) => {
        if (i < idsInsertados.length) s.id_subcontrato = idsInsertados[i];
      });

      // 8. Actualizar tabla local (aquí se reflejará sin crear el "Subcontrato 3")
      this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.concat(subcontratosArray);

      // 9. Refrescar vista
      const row = this.tablaRegActividades[this.filSelRegAct];
      const idx = this.filSelRegAct;
      this.filSelRegAct = null;
      await this.selTablaRegAct(row, idx);
      await this.calcularTotales();

      // 10. Limpiar y cerrar
      this.subcontratos.clear();
      this.cargarTodosLosSaldos = false;
      this.indexGrupoParaAgregar = null; // 🟢 Importante limpiarlo
      this.formSubcontratos.get('fila_requerimiento')?.setValue('');
      this.modalSubContrato.hide();

      this.toaster.success(`Se guardó correctamente`, 'Éxito', { positionClass: 'toast-bottom-right', timeOut: 3000 });
      this.mostrar_carga_todo = false;

    } catch (error) {
      this.mostrar_carga_todo = false;
      console.error(error);
      SwalService.error();
    }
  }


  async actualizarSubcontratosServicio() {
    try {
      if (this.subcontratos.invalid) {
        this.subcontratos.markAllAsTouched()
        this.toaster.error('Formulario incompleto', 'Error', {
          closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000,
        });
        return;
      }
      this.mostrar_carga_todo = true;

      let elementosActualizar: subcontrato[] = [];

      // ── 1. Filas visibles del modal ─────────────────────────────────
      for (const element of this.subcontratos.getRawValue()) {
        const cantidadNum = Number(element.cantidad) || 0;
        const precioNum = Number(element.precio_unitario) || 0;

        const equipo: subcontrato = {
          cantidad: cantidadNum,
          descripcion: element.descripcion,
          id_grupo: element.id_grupo,
          fecha_solicitud: element.fecha_solicitud,
          id_registro: element.id_registro,
          id_fila: element.id_fila,
          ind_rep: element.ind_rep,
          index_grupo: element.index_grupo,
          estado: element.estado,
          item: element.item,
          parcial: precioNum * cantidadNum,
          precio_unitario: precioNum,
          unidad: element.unidad,
          id_subcontrato: element.id_subcontrato,
          index_elemento: element.index_elemento,
          id_proyecto: element.id_proyecto,
          tipo: element.tipo,
          tipo_registro: element.tipo_registro,
          nroprov: element.nroprov,
          tiempo_registrado: element.tiempo_registrado,
          valorGlobal: element.valorGlobal,
          desagregadosCompleto: element.desagregadosCompleto,
          total_registrado: element.total_registrado
        };
        elementosActualizar.push(equipo);
      }

      // ── 2. Subcontratos de OTROS servicios alterados por sincronización de tipo ──
      for (const sub of this.subcontratosSincronizadosGlobal) {
        const idSubcontrato = sub.id_subcontrato;
        if (!idSubcontrato) continue; // aún no persistido → no se actualiza por este endpoint
        if (elementosActualizar.some(e => e.id_subcontrato === idSubcontrato)) continue; // ya incluido

        const cantidadNum = Number(sub.cantidad) || 0;
        const precioNum = Number(sub.precio_unitario) || 0;

        elementosActualizar.push({
          cantidad: cantidadNum,
          descripcion: sub.descripcion,
          id_grupo: sub.id_grupo,
          fecha_solicitud: sub.fecha_solicitud,
          id_registro: sub.id_registro,
          id_fila: sub.id_fila,
          ind_rep: sub.ind_rep,
          index_grupo: sub.index_grupo,
          estado: sub.estado,
          item: sub.item,
          parcial: precioNum * cantidadNum,
          precio_unitario: precioNum,
          unidad: sub.unidad,
          id_subcontrato: idSubcontrato,
          index_elemento: sub.index_elemento,
          id_proyecto: sub.id_proyecto,
          tipo: sub.tipo, // 👈 nuevo tipo sincronizado
          tipo_registro: sub.tipo_registro,
          nroprov: sub.nroprov,
          tiempo_registrado: sub.tiempo_registrado,
          valorGlobal: sub.valorGlobal,
          desagregadosCompleto: sub.desagregadosCompleto,
          total_registrado: sub.total_registrado
        });
      }

      const payload = {
        elementosActualizar,
        idsEliminar: this.idSubcontratosEliminar,
        id_proyecto: this.id_proyecto
      };

      // console.log('payload', payload);

      const response = await this.subcontratosService.actualizarEliminarSubcontratos(payload);

      if (response && response.success) {
        if (this.idSubcontratosEliminar.length > 0) {
          this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.filter(
            item => !this.idSubcontratosEliminar.includes(item.id_subcontrato)
          );
        }

        // Reflejar los cambios en tablaSubcontratosCompleto (incluye hermanos globales)
        for (const nuevo of elementosActualizar) {
          if (nuevo.id_subcontrato === null) continue;

          const indexExistente = this.tablaSubcontratosCompleto.findIndex(
            item => item.id_subcontrato === nuevo.id_subcontrato
          );

          if (indexExistente !== -1) {
            const existente = this.tablaSubcontratosCompleto[indexExistente];

            existente.cantidad = nuevo.cantidad;
            existente.descripcion = nuevo.descripcion;
            existente.id_grupo = nuevo.id_grupo;
            existente.fecha_solicitud = nuevo.fecha_solicitud;
            existente.id_registro = nuevo.id_registro;
            existente.id_fila = nuevo.id_fila;
            existente.ind_rep = nuevo.ind_rep;
            existente.index_grupo = nuevo.index_grupo;
            existente.estado = nuevo.estado;
            existente.item = nuevo.item;
            existente.parcial = Number(nuevo.precio_unitario) * Number(nuevo.cantidad);
            existente.precio_unitario = nuevo.precio_unitario;
            existente.unidad = nuevo.unidad;
            existente.index_elemento = nuevo.index_elemento;
            existente.tipo = nuevo.tipo;
            existente.tipo_registro = nuevo.tipo_registro;
            existente.nroprov = nuevo.nroprov;
            existente.tiempo_registrado = nuevo.tiempo_registrado;
            existente.valorGlobal = nuevo.valorGlobal;
            existente.total_registrado = nuevo.total_registrado;
          }
        }

        this.tablaSubcontratosCompleto.sort((a, b) => {
          if (a.index_grupo !== b.index_grupo) {
            return a.index_grupo - b.index_grupo;
          }
          return a.index_elemento - b.index_elemento;
        });

        // Refrescar la tabla visible del grupo actual
        const row = this.tablaRegActividades[this.filSelRegAct];
        const i = this.filSelRegAct;
        this.filSelRegAct = null;
        await this.selTablaRegAct(row, i);
        await this.calcularTotales();

        // Limpieza
        this.idSubcontratosEliminar = [];
        this.subcontratos.clear();
        this.subcontratosSincronizadosGlobal = []; // 👈 Limpiar la lista
        this.modalSubContrato.hide();

        this.toaster.success(
          `Actualizados: ${response.idsActualizados?.length || 0} - Eliminados: ${response.idsEliminados?.length || 0}`,
          'Éxito'
        );
      } else {
        this.toaster.error(response?.message || 'Error en la operación', 'Error');
      }

      this.mostrar_carga_todo = false;
    } catch (e) {
      this.mostrar_carga_todo = false;
      SwalService.error();
      console.log(e);
    }
  }

  async eliminarGrupo(row, i) {

    const novalido = this.tablaSubcontratos.find(ele => ele.index_grupo == row.index_grupo && ele.desagregadosCompleto.length)
    if (novalido) {
      this.toaster.error(
        'El servicio tiene equipos con registros en planilla',
        '',
        {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 6000,
        }
      );
      return
    }
    const sw = await SwalService.confirm('Estas seguro?', 'Se eliminarà la servicio con los equipos  relacionados')
    if (sw.isConfirmed) {
      this.mostrar_carga_todo = true
      const idsSubcontratosEliminados = [];
      const indicesPrimeros = []; // Array para guardar los índices
      this.tablaSubcontratosCompleto.forEach((item, index) => {
        if (item.id_registro === row.id_registro && item.index_grupo === row.index_grupo && item.id_grupo == row.id_grupo) {
          indicesPrimeros.push(index);
          idsSubcontratosEliminados.push(item.id_subcontrato);
        }
      });

      try {

        const payload = {
          elementosActualizar: [],
          idsEliminar: idsSubcontratosEliminados,
          id_proyecto: this.id_proyecto
        };
        const response = await this.subcontratosService.actualizarEliminarSubcontratos(payload);
        if (response && response.success) {
          this.tablaSubcontratosCompleto = this.tablaSubcontratosCompleto.filter(item => {
            return !(item.id_registro === row.id_registro && item.index_grupo === row.index_grupo && item.id_grupo == row.id_grupo);
          });

          if (this.tablaSubcontratos) {
            this.tablaSubcontratos = this.tablaSubcontratos.filter(item =>
              !(item.id_registro === row.id_registro && item.index_grupo === row.index_grupo && item.id_grupo == row.id_grupo)
            );
          }
        }
        await this.actualizarDataCompleta()
      } catch (error) {
        this.mostrar_carga_todo = false
        console.error('Error al llamar al endpoint:', error);
        SwalService.error()
        throw error;
      }
    }
    this.mostrar_carga_todo = false
  }

  async actualizarDataCompleta() {
    const i = this.filSelRegAct;

    // 1. Re-agrupar los servicios en la tabla de actividades
    const tablaRegActividades = this.tablaRegActividades.map(element => {
      element.servicios = this.tablaSubcontratosCompleto.filter(
        ele => Number(ele.id_grupo) === Number(element.idgrupo) && Number(ele.id_registro) === Number(element.id_registro)
      );
      return element;
    });

    this.tablaRegActividades = await this.procesarCantidadAcumulada(tablaRegActividades);

    // 2. Si había una fila seleccionada, re-seleccionarla para actualizar requerimientos y servicios
    if (i !== null && this.tablaRegActividades[i]) {
      const row = this.tablaRegActividades[i];
      this.filSelRegAct = null; // Para forzar que selTablaRegAct entre al IF
      await this.selTablaRegAct(row, i); // <-- Esto YA ejecuta calcularTotales() internamente
    }
  }

  abrirModalEstado(row) {
    this.modalEstado.show()
    this.estadoModificado = null
    this.id_subcontrato_modificar = null
    this.estadoModificado = row.estado?.toString() || '1'
    this.id_subcontrato_modificar = row.id_subcontrato
  }

  cerrarModalEstado() {
    this.modalEstado.hide()
  }

  async actualizarEstadoSubcontrato() {
    try {
      this.mostrar_carga_todo = true
      const obj = {
        id_proyecto: this.id_proyecto,
        id_subcontrato: this.id_subcontrato_modificar,
        estado: this.estadoModificado
      }

      const response = await this.subcontratosService.actualizarEstadoSubcontrato(obj)
      // Verificar si la respuesta es exitosa
      if (response && Array.isArray(response) && response.length > 0 && response[0].mensaje === "Registro actualizado correctamente") {

        // Convertir estado a número si es necesario (depende de cómo lo tengas en tu array)
        const nuevoEstado = typeof this.estadoModificado === 'string'
          ? parseInt(this.estadoModificado)
          : this.estadoModificado

        // Actualizar en tablaServicios
        const indexServicios = this.tablaSubcontratos.findIndex(
          item => item.id_subcontrato === this.id_subcontrato_modificar
        )

        if (indexServicios !== -1) {
          this.tablaSubcontratos[indexServicios].estado = nuevoEstado
        }

        // Actualizar en tablaServiciosCompleto
        const indexServiciosCompleto = this.tablaSubcontratosCompleto.findIndex(
          item => item.id_subcontrato === this.id_subcontrato_modificar
        )

        if (indexServiciosCompleto !== -1) {
          this.tablaSubcontratosCompleto[indexServiciosCompleto].estado = nuevoEstado
        }

        // Mostrar mensaje de éxito
        this.toaster.success('Estado actualizado correctamente', 'Éxito')

        // Cerrar el modal si es necesario
        this.modalEstado.hide()

        // Opcional: Recargar la selección actual si es necesario
        if (this.filSelRegAct !== null && this.tablaRegActividades[this.filSelRegAct]) {
          const row = this.tablaRegActividades[this.filSelRegAct]
          const i = this.filSelRegAct
          await this.selTablaRegAct(row, i)
        }

      } else {
        // Si la respuesta no es la esperada
        this.toaster.error(response?.message || 'Error al actualizar el estado', 'Error')
      }
      this.mostrar_carga_todo = false
    } catch (error) {
      console.error('Error al actualizar estado:', error)
      SwalService.error()
    }
  }


  async cambioMes() {
    this.mostrar_carga_todo = true;
    setTimeout(async () => {
      if (this.subcontratoEditado) {
        this.evitandoDobleEjecucion = true;
        await this.guardarActualizarCambiosDesagregado(true);
        this.evitandoDobleEjecucion = false;
      }
      this.resetearSeleccionPlanilla();
      this.calendarioFiltrado = this.calendario[this.mesSeleccionado];
      const desagregados = await this.listarDesagregadosSubcontratos();
      await this.filtrarPlanillaSubcontratos(desagregados);
      this.mostrar_carga_todo = false;
    }, 0);
  }

  // async guardarActualizarCambiosDesagregado(cambio = false): Promise<boolean | void> {

  //   if (!this.subcontratoEditado) {
  //     this.toaster.info('Ningún cambio realizado', '', {
  //       closeButton: false,
  //       positionClass: 'toast-bottom-right',
  //       timeOut: 4000,
  //     });
  //     return;
  //   }

  //   try {
  //     // ==========================================
  //     // 1. VALIDACIÓN Y SERIALIZACIÓN DE TIEMPOS
  //     // ==========================================
  //     if (this.tiempos.invalid) {
  //       if (!cambio) {
  //         this.tiempos.markAllAsTouched();
  //         this.toaster.error('Datos ingresados incorrectos', 'Error', {
  //           closeButton: false,
  //           positionClass: 'toast-bottom-right',
  //           timeOut: 4000,
  //         });
  //       } else {
  //         this.subcontratoEditado = false;
  //       }
  //       return;
  //     }

  //     const puBase = Number(this.formDesagregado.get('coste_unitario')?.value || 0);

  //     const horasDetalleArray = this.tiempos.value.map((ele: any) => {
  //       const cantidad = Number(ele.cantidad || 0);
  //       const parcial = Number(ele.parcial || (cantidad * puBase));
  //       return `${cantidad}|${puBase}|${parcial}|${ele.idPartida ?? ''}`;   // <-- agregado
  //     });
  //     const horasDetalle = horasDetalleArray.join('/');

  //     const data = this.formDesagregado.getRawValue();
  //     const tieneContenidoGuardable = Boolean(horasDetalle || Number(data.horas_dia) > 0);

  //     // Si NO tiene datos Y Tampoco tiene id_desagregado (era nuevo y se limpió) -> Cancelar operación
  //     if (!tieneContenidoGuardable && !data.id_desagregado) {
  //       this.subcontratoEditado = false;
  //       return;
  //     }

  //     this.mostrar_carga_todo = true;

  //     // ==========================================
  //     // 2. DETERMINACIÓN DE OBJETIVOS Y FECHA
  //     // ==========================================
  //     const targetIndex = this.celdaSel[0] ?? this.selFilPlan;
  //     const diaSeleccionado = this.calendarioFiltrado?.dias?.[this.celdaSel[1]];
  //     const targetRow = this.tablaPlanilla[targetIndex];
  //     const fechaPayload = diaSeleccionado?.fecha;

  //     if (!fechaPayload) {
  //       this.mostrar_carga_todo = false;
  //       if (cambio) this.subcontratoEditado = false;
  //       return false;
  //     }

  //     if (tieneContenidoGuardable) {
  //       if (data.id_desagregado) {
  //         // ==========================================
  //         // A. ACTUALIZACIÓN DE REGISTRO
  //         // ==========================================
  //         const obj = {
  //           id_desagregado: data.id_desagregado,
  //           id_proyecto: this.id_proyecto,
  //           id_subcontrato: targetRow.id_subcontrato,
  //           fecha: fechaPayload,
  //           id_proveedor: null,
  //           horas_dia: data.horas_dia,
  //           minutos_dia: data.minutos_dia || 0,
  //           costo_dia: data.coste_dia,
  //           horas_detalle: horasDetalle,
  //           observaciones: data.observaciones ?? '',
  //         };

  //         const resp = await this.subcontratosService.actualizarDesagregadoSubcontrato(obj);

  //         if (resp[0]?.mensaje === '1') {
  //           const rowClonada = { ...targetRow };
  //           const arrayCompleto = [...(rowClonada.desagregadosCompleto || [])];
  //           const indice = arrayCompleto.findIndex(ele => ele.id_desagregado === obj.id_desagregado);

  //           const objetoActualizado = {
  //             ...obj,
  //             costo_dia: Number(data.coste_dia) || 0,
  //             horas_dia: Number(data.horas_dia) || 0
  //           };

  //           if (indice !== -1) {
  //             arrayCompleto[indice] = objetoActualizado;
  //           } else {
  //             arrayCompleto.push(objetoActualizado);
  //           }
  //           rowClonada.desagregadosCompleto = arrayCompleto;

  //           const planillaCopy = [...(rowClonada.planilla || [])];
  //           planillaCopy[this.celdaSel[1]] = { ...objetoActualizado };
  //           rowClonada.planilla = planillaCopy;

  //           this.tablaPlanilla[targetIndex] = rowClonada;

  //           this.actualizarTotalesDia();
  //           this.actualizarEstadoObservaciones();
  //           this.calcularSaldo();

  //           this.subcontratoEditado = false;
  //           this.notificarExito();
  //         } else {
  //           SwalService.error();
  //         }
  //       } else {
  //         // ==========================================
  //         // B. CREACIÓN DE REGISTRO NUEVO
  //         // ==========================================
  //         const obj = {
  //           id_proyecto: this.id_proyecto,
  //           id_subcontrato: targetRow.id_subcontrato,
  //           fecha: fechaPayload,
  //           id_proveedor: null,
  //           horas_dia: data.horas_dia,
  //           minutos_dia: data.minutos_dia || 0,
  //           costo_dia: data.coste_dia,
  //           horas_detalle: horasDetalle,
  //           observaciones: data.observaciones ?? '',
  //         };

  //         const resp = await this.subcontratosService.guardarDesagregadoSubcontrato(obj);

  //         if (resp[0]?.id_desagregado) {
  //           const nuevoObj = {
  //             ...obj,
  //             id_desagregado: resp[0].id_desagregado,
  //             costo_dia: Number(data.coste_dia) || 0,
  //             horas_dia: Number(data.horas_dia) || 0
  //           };
  //           const rowClonada = { ...targetRow };

  //           const planillaCopy = [...(rowClonada.planilla || [])];
  //           planillaCopy[this.celdaSel[1]] = { ...nuevoObj };
  //           rowClonada.planilla = planillaCopy;

  //           rowClonada.desagregadosCompleto = [
  //             ...(rowClonada.desagregadosCompleto || []),
  //             { ...nuevoObj },
  //           ];

  //           this.tablaPlanilla[targetIndex] = rowClonada;

  //           this.id_desagregado.setValue(resp[0].id_desagregado, { emitEvent: false });

  //           this.actualizarTotalesDia();
  //           this.actualizarEstadoObservaciones();
  //           this.calcularSaldo();

  //           this.subcontratoEditado = false;
  //           this.notificarExito();
  //         } else {
  //           SwalService.error();
  //         }
  //       }
  //     } else if (data.id_desagregado) {
  //       // ==========================================
  //       // C. ELIMINACIÓN DE REGISTRO EXISTENTE
  //       // ==========================================
  //       const resp = await this.subcontratosService.eliminarDesagregadoSubcontrato({
  //         id_desagregado: data.id_desagregado,
  //       });

  //       if (resp[0]?.mensaje === '1') {
  //         this.tiempos.clear({ emitEvent: false });
  //         const rowClonada = { ...targetRow };

  //         const planillaCopy = [...(rowClonada.planilla || [])];
  //         planillaCopy[this.celdaSel[1]] = null;
  //         rowClonada.planilla = planillaCopy;

  //         rowClonada.desagregadosCompleto = (rowClonada.desagregadosCompleto || []).filter(
  //           (item: any) => item.id_desagregado !== data.id_desagregado
  //         );

  //         this.tablaPlanilla[targetIndex] = rowClonada;

  //         this.id_desagregado.setValue('', { emitEvent: false });
  //         this.minutos_dia.setValue(0, { emitEvent: false });
  //         this.horas_dia.setValue(0, { emitEvent: false });
  //         this.coste_dia.setValue(0, { emitEvent: false });
  //         this.observaciones.setValue('', { emitEvent: false });

  //         this.actualizarEstadoObservaciones();
  //         this.calcularSaldo();

  //         this.subcontratoEditado = false;
  //         this.notificarExito();
  //       } else {
  //         SwalService.error();
  //       }
  //     }

  //     this.tablaPlanilla = [...this.tablaPlanilla];
  //     this.mostrar_carga_todo = false;
  //   } catch (error) {
  //     this.mostrar_carga_todo = false;
  //     console.error('Error en guardarActualizarCambiosDesagregado:', error);
  //     SwalService.error();
  //   }
  // }

  async guardarActualizarCambiosDesagregado(cambio = false): Promise<boolean | void> {
    if (!this.subcontratoEditado) {
      this.toaster.info('Ningún cambio realizado', '', { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000 });
      return;
    }
    const ctx = this.ctxEdicion;
    if (!ctx) { this.subcontratoEditado = false; return; }

    try {
      if (this.tiempos.invalid) {
        if (!cambio) {
          this.tiempos.markAllAsTouched();
          this.toaster.error('Datos ingresados incorrectos', 'Error', { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000 });
        } else {
          this.subcontratoEditado = false;
        }
        return;
      }

      const tipo = ctx.tipo;
      const targetRow = this.tablaPlanilla[ctx.idxFila];
      const fechaPayload = this.fechaContexto(ctx);
      if (!targetRow || !fechaPayload) {
        if (cambio) this.subcontratoEditado = false;
        return false;
      }

      this.mostrar_carga_todo = true;
      await this.podarFilasVacias(tipo, targetRow, fechaPayload);
      await this.purgarRegsHuerfanos(this.id_desagregado.value, targetRow, fechaPayload);
      this.actualizarTiempoUtilizado(false);

      // PROPIA: lo registrado no puede superar la cantidad del subcontrato
      if (tipo === 'GLOBAL' && Number(this.saldo_utilizar.value) < -0.00001) {
        this.mostrar_carga_todo = false;
        if (!cambio) {
          this.toaster.error('La cantidad registrada supera la cantidad del subcontrato', 'Error',
            { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000 });
        } else {
          this.subcontratoEditado = false;
        }
        return false;
      }

      const horasDetalle = this.tiempos.controls.map(c => this.serializarFila(c.value, tipo)).join('/');
      const data = this.formDesagregado.getRawValue();
      const hayFilas = this.tiempos.length > 0;
      const hayTotalManual = tipo === 'H-M' && this.totalManual && Number(data.horas_dia) > 0;   // nuevo

      if (!hayFilas && !hayTotalManual && !data.id_desagregado) {
        this.mostrar_carga_todo = false;
        this.subcontratoEditado = false;
        return;
      }

      if (hayFilas || hayTotalManual) {
        const base: any = {
          id_proyecto: this.id_proyecto,
          id_subcontrato: targetRow.id_subcontrato,
          fecha: fechaPayload,
          id_proveedor: null,
          horas_dia: data.horas_dia,
          minutos_dia: data.minutos_dia || 0,
          costo_dia: data.coste_dia,
          horas_detalle: horasDetalle,
          observaciones: data.observaciones ?? ''
        };
        const local = () => ({
          ...base,
          horas_dia: Number(base.horas_dia) || 0,
          minutos_dia: Number(base.minutos_dia) || 0,
          costo_dia: Number(base.costo_dia) || 0
        });

        if (data.id_desagregado) {
          base.id_desagregado = data.id_desagregado;
          base.reg_actividades = await this.sincronizarRegistrosActividades(data.id_desagregado, targetRow, fechaPayload);
          const resp = await this.subcontratosService.actualizarDesagregadoSubcontrato(base);
          if (resp[0]?.mensaje === '1') {
            this.aplicarLocal(targetRow, ctx, local());
            this.actualizarEstadoObservaciones();
            this.calcularSaldo();
            this.notificarExito();
          } else {
            SwalService.error();
          }
        } else {
          const resp = await this.subcontratosService.guardarDesagregadoSubcontrato(base);
          const idNuevo = resp[0]?.id_desagregado;
          if (idNuevo) {
            base.id_desagregado = idNuevo;
            base.reg_actividades = await this.sincronizarRegistrosActividades(idNuevo, targetRow, fechaPayload);
            await this.subcontratosService.actualizarDesagregadoSubcontrato(base);
            this.id_desagregado.setValue(idNuevo, { emitEvent: false });
            this.aplicarLocal(targetRow, ctx, local());
            this.actualizarEstadoObservaciones();
            this.calcularSaldo();
            this.notificarExito();
          } else {
            SwalService.error();
          }
        }
      } else {
        // sin filas y con registro existente -> eliminar
        const ok = await this.borrarDesagregadoCtx(ctx, data.id_desagregado);
        if (ok) this.notificarExito(); else SwalService.error();
      }

      this.tablaPlanilla = [...this.tablaPlanilla];
      this.mostrar_carga_todo = false;
    } catch (error) {
      this.mostrar_carga_todo = false;
      console.error('Error en guardarActualizarCambiosDesagregado:', error);
      SwalService.error();
    }
  }

  evaluarGlobalMes(horasDetalle, tipo) {
    const mes = this.calendarioFiltrado?.dias;
    if (!mes || !horasDetalle) return new Array(mes?.length || 0).fill(0);

    const fechasEnRango = new Set<string>();

    horasDetalle.split('/').forEach(rango => {
      if (!rango.trim()) return;

      const [fechaInicioStr, fechaFinStr] = rango.split('|');
      if (!fechaInicioStr || !fechaFinStr) return;

      // Normalizar a YYYY-MM-DD sin instanciar Date en UTC
      const fInicio = fechaInicioStr.split('T')[0];
      const fFin = fechaFinStr.split('T')[0];

      let curr = new Date(fInicio + 'T00:00:00');
      const end = new Date(fFin + 'T00:00:00');

      while (curr <= end) {
        const year = curr.getFullYear();
        const month = String(curr.getMonth() + 1).padStart(2, '0');
        const day = String(curr.getDate()).padStart(2, '0');
        fechasEnRango.add(`${year}-${month}-${day}`);

        curr.setDate(curr.getDate() + 1);
      }
    });

    return mes.map(dia => fechasEnRango.has(dia.fecha) ? 1 : 0);
  }

  actualizarTiempoUtilizado(cambio = true) {
    const tipo = this.tipoSeleccionado;
    if (tipo === 'H-M' && this.totalManual && this.tiempos.length === 0) {
      this.calcularSaldo();
      return;
    }
    const pu = Number(this.coste_unitario.value) || 0;
    let minutos = 0;
    let horas = 0;
    let costo = 0;
    let filasConTiempo = 0;

    this.tiempos.controls.forEach(c => {
      const t = Number(c.get('tiempo')?.value) || 0;
      const cant = Number(c.get('cantidad')?.value) || 0;

      if (tipo === 'GLOBAL') {
        if (cant > 0) {
          horas += cant;
          costo += Number(c.get('parcial')?.value) || 0;
        }
      } else if (t > 0) {
        filasConTiempo++;
        minutos += t;
      }
    });

    if (tipo === 'GLOBAL') {
      horas = this.r5(horas);
      costo = this.r5(costo);
      minutos = 0;
    } else if (tipo === 'H-M') {
      minutos = this.r5(minutos);
      horas = this.r5(minutos / 60);
      costo = this.r5(horas * pu);
    } else { // DIA / MES
      horas = filasConTiempo > 0 ? 1 : 0;
      minutos = horas * 60;
      costo = this.r5(horas * pu);
    }

    // Seteamos los valores en el formulario
    this.horas_dia.setValue(horas, { emitEvent: false });
    this.minutos_dia.setValue(minutos, { emitEvent: false });
    this.coste_dia.setValue(costo, { emitEvent: false });

    // ✅ Esto actualiza el Total Utilizado y el Saldo Utilizar
    this.calcularSaldo();

    // Si es un cambio manual, marcamos que hay cambios pendientes
    if (cambio && !this.tiempos.invalid) {
      this.subcontratoEditado = true;
    }
  }


  calcularSaldo() {
    const fila = this.tablaPlanilla[this.ctxEdicion?.idxFila ?? this.selFilPlan];
    if (!fila) return;
    const idActual = this.id_desagregado.value;
    const otros = (fila.desagregadosCompleto || [])
      .filter((d: any) => !idActual || String(d.id_desagregado) !== String(idActual))
      .reduce((a: number, d: any) => a + (Number(d.horas_dia) || 0), 0);
    const usado = otros + (Number(this.horas_dia.value) || 0);
    const programado = Number(this.tiempo_programado.value) || 0;
    this.tiempo_utilizado.setValue(usado, { emitEvent: false });
    this.saldo_utilizar.setValue(programado - usado, { emitEvent: false });
  }

  private notificarExito(): void {
    this.subcontratoEditado = false;
    this.toaster.success('Se realizó con éxito', 'Éxito', {
      closeButton: false,
      positionClass: 'toast-bottom-right',
      timeOut: 4000,
    });
  }

  filtrarPlanillaSubcontratos(desagregados: any[]) {
    this.mostrar_carga_todo = true;
    setTimeout(() => {
      const lista = desagregados || [];
      const dias = this.calendarioFiltrado?.dias || [];
      const esSubvista3 = this.subvista === 3;
      const sumaPorDia = new Array(dias.length).fill(0);
      let nuevaTabla: any[] = [];

      this.tablaPlanilla = [];
      this.sumaPorDiaPlanilla = [];
      this.totalMes = 0;
      this.todosExpandidosNueva = true;
      this.todosExpandidosNueva2 = true;

      const actividades = this.grupoSeleccionado !== ''
        ? [this.tablaRegActividades[this.grupoSeleccionado]]
        : this.tablaRegActividades;

      for (const act of actividades) {
        if (!act) continue;
        const padreGrupo = this.tablaSubcontratosCompleto.find(
          e => Number(e.id_grupo) === Number(act.idgrupo) && e.index_elemento === 0);
        const filtrados = this.tablaSubcontratosCompleto
          .filter(e => Number(e.id_grupo) === Number(act.idgrupo) && e.index_elemento !== 0)
          .sort((a, b) => (a.index_grupo - b.index_grupo) || (a.index_elemento - b.index_elemento));

        nuevaTabla.push({
          id_subcontrato: null, id_proyecto: null, id_registro: null, id_grupo: null, id_fila: null, ind_rep: null,
          index_elemento: null, index_grupo: null, descripcion: act.descripcion, placa: null, fecha_solicitud: null,
          cantidad: null, precio_unitario: null, estado: null, unidad: null, tipo_registro: null, tipo: null,
          planilla: [], cabecera: true, item: 0, valorGlobal: null, desagregadosCompleto: [], valorMensual: null,
          mostrar: 1, visible: true, icomost: '1', nombre_subcontrato: padreGrupo ? padreGrupo.descripcion : ''
        });

        let j = 0;
        for (const el of filtrados) {
          j++;
          const padre = this.tablaSubcontratosCompleto.find(e =>
            Number(e.id_grupo) === Number(el.id_grupo) &&
            Number(e.index_grupo) === Number(el.index_grupo) && e.index_elemento === 0);
          const pu = Number(el.precio_unitario) || 0;

          el.cabecera = false; el.mostrar = 1; el.icomost = '1'; el.visible = true; el.item = j;
          el.nombre_subcontrato = padre ? padre.descripcion : '';

          const completos = lista.filter(r => r.id_subcontrato == el.id_subcontrato);
          el.desagregadosCompleto = completos;
          el.planilla = dias.map(d => completos.find(r => String(r.fecha).split('T')[0] == d.fecha) || null);
          el.valorGlobal = null;

          if (el.tipo === 'MES') {
            const valorMes = el.planilla.find(x => x) || null;
            el.valorMensual = valorMes;
            el.arrayMes = this.evaluarGlobalMes(valorMes?.horas_detalle, 'MES');
            el.total_hm = el.arrayMes.reduce((a, v) => a + (Number(v) || 0), 0);
            el.parcial = el.total_hm * pu;
            if (esSubvista3) el.arrayMes.forEach((v, idx) => { sumaPorDia[idx] += (Number(v) || 0) * pu; });
          } else {
            // H-M, DIA y GLOBAL(PROPIA): registro por día
            el.valorMensual = null;
            el.arrayMes = [];
            el.total_hm = el.planilla.reduce((a, d) => a + (Number(d?.horas_dia) || 0), 0);
            el.parcial = el.total_hm * pu;
            if (esSubvista3) {
              el.planilla.forEach((d, idx) => {
                if (d) sumaPorDia[idx] += Number(d.costo_dia) || ((Number(d.horas_dia) || 0) * pu);
              });
            }
          }
        }
        nuevaTabla = nuevaTabla.concat(filtrados);
      }

      this.tablaPlanilla = nuevaTabla;
      if (esSubvista3 && sumaPorDia.length > 0) {
        this.sumaPorDiaPlanilla = sumaPorDia;
        this.totalMes = sumaPorDia.reduce((a, v) => a + v, 0);
      }
      this.mostrar_carga_todo = false;
    }, 50);
  }

  private resetearSeleccionPlanilla() {
    this.selFilPlan = null;
    this.celdaSel = [null, null];
    this.ctxEdicion = null;
    this.subcontratoEditado = false;
    this.limpiarFormularioDetalle();
  }

  async cambioDetalle() {
    if (this.selFilPlan == null) {
      return
    }
    this.buscando = true
    const row = this.tablaPlanilla[this.selFilPlan]
    if (this.verDetalle == 'desagregado') {
      if (row.nroprov) {
        const obj = {
          id_proyecto: row.id_proyecto,
          id_registro: row.id_registro,
          idgrupo: row.id_grupo,
          idfila: row.id_fila,
          id_usuario: Number(this.iduser_local),
          nroprov: row.nroprov
        }
        const dataProveedor = await this.equiposServiciosService.recuperarProveedor(obj)
        const datosCombinados = dataProveedor[0][0] || [];
        const proveedorData = dataProveedor[1][0] || {}; // Primer fila de los datos
        const orden = 'Orden de Atención OC - ' + datosCombinados.nro_orden
        this.ordenServicio.setValue(orden)
        this.proveedor.setValue(proveedorData.nombre_proveedor || proveedorData.razon)
        this.telefono.setValue(proveedorData.telefono_proveedor || proveedorData.telefono)
        this.correo.setValue(proveedorData.correo_proveedor || proveedorData.correo)

        let total = 0
        this.tablaPlanilla[this.selFilPlan]?.desagregadosCompleto.forEach(ele => {
          total += Number(ele.horas_dia);
        });
        this.tiempo_utilizado.setValue(total)
        const saldo = this.tiempo_programado.value - total
        this.saldo_utilizar.setValue(saldo)
      } else {

      }
    } else if (this.verDetalle == 'mensual') {

      this.detalleMensual = await this.procesarSubcontratosPorMes(row, this.calendario);

    } else {

    }
    this.buscando = false
  }

  procesarSubcontratosPorMes(equipo, mesesCalendario) {
    // Primero, obtener los resultados de los registros existentes
    const resultadosConDatos = [];
    const precio = equipo.precio_unitario;
    const tipo = equipo.tipo;

    // Obtener los desagregados
    const desagregados = equipo.desagregadosCompleto || equipo.desagregados || [];

    desagregados.forEach((desag, idx) => {
      if (tipo === 'H-M' || tipo === 'DIA') {
        // Caso 1: Registros individuales por fecha
        if (desag.fecha) {
          const fecha = new Date(desag.fecha);
          const anio = fecha.getFullYear();
          const mes = fecha.getMonth() + 1;
          const cantidad = desag.horas_dia || 0;

          if (cantidad > 0) {
            resultadosConDatos.push({
              mes: this.obtenerNombreMes(mes),
              anio: anio,
              mes_numero: mes,
              cantidad: cantidad,
              precio_unitario: precio,
              parcial: cantidad * precio,
              registros: [{
                id: desag.id_desagregado,
                fecha: desag.fecha,
                valor: cantidad
              }]
            });
          }
        }
      }
      else if (tipo === 'MES' || tipo === 'GLOBAL') {
        // Caso 2: Periodos (pueden tener múltiples rangos)
        if (desag.horas_detalle) {
          const periodos = desag.horas_detalle.split('/');

          periodos.forEach(periodo => {
            const [inicio, fin, cantidad] = periodo.split('|');
            const cant = parseFloat(cantidad);

            if (cant > 0) {
              const fechaInicio = new Date(inicio);
              const fechaFin = new Date(fin);
              const mesesCubiertos = [];

              // Obtener todos los meses entre inicio y fin
              let current = new Date(fechaInicio);
              current.setDate(1);
              let end = new Date(fechaFin);
              end.setDate(1);

              while (current <= end) {
                mesesCubiertos.push({
                  anio: current.getFullYear(),
                  mes: current.getMonth() + 1
                });
                current.setMonth(current.getMonth() + 1);
              }

              // Agregar el periodo a cada mes
              mesesCubiertos.forEach(m => {
                resultadosConDatos.push({
                  mes: this.obtenerNombreMes(m.mes),
                  anio: m.anio,
                  mes_numero: m.mes,
                  cantidad: cant,
                  precio_unitario: precio,
                  parcial: cant * precio,
                  registros: [{
                    id: desag.id_desagregado,
                    periodo: `${inicio} al ${fin}`,
                    valor: cant
                  }]
                });
              });
            }
          });
        }
      }
    });

    // Agrupar los resultados con datos
    const datosAgrupados = {};
    resultadosConDatos.forEach(r => {
      const key = `${r.anio}-${r.mes_numero}`;
      if (!datosAgrupados[key]) {
        datosAgrupados[key] = {
          mes: r.mes,
          anio: r.anio,
          mes_numero: r.mes_numero,
          cantidad: 0,
          precio_unitario: r.precio_unitario,
          parcial: 0,
          registros: []
        };
      }
      datosAgrupados[key].cantidad += r.cantidad;
      datosAgrupados[key].parcial += r.parcial;
      datosAgrupados[key].registros.push(...r.registros);
    });

    // Crear array con todos los meses del calendario
    const todosLosMeses = [];

    mesesCalendario.forEach(mesCalendario => {
      const key = `${mesCalendario.anio}-${mesCalendario.mes}`;
      const datosExistentes = datosAgrupados[key];

      todosLosMeses.push({
        mes: mesCalendario.mes_nombre.toUpperCase(),
        anio: mesCalendario.anio,
        mes_numero: mesCalendario.mes,
        cantidad: datosExistentes ? datosExistentes.cantidad : 0,
        precio_unitario: precio,
        parcial: datosExistentes ? datosExistentes.parcial : 0,
        registros: datosExistentes ? datosExistentes.registros : [],
        tiene_datos: !!datosExistentes,
        mes_display: mesCalendario.mes_display
      });
    });

    // Ordenar por año y mes
    const resultado = todosLosMeses.sort((a, b) => {
      if (a.anio !== b.anio) return a.anio - b.anio;
      return a.mes_numero - b.mes_numero;
    });

    // Asignar a detalleMensual
    this.detalleMensual = resultado;
    this.recalcularAcumuladosYResumen();
    return resultado;
  }

  obtenerNombreMes(mes) {
    const nombres = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
      'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
    return nombres[mes - 1];
  }

  recalcularAcumuladosYResumen() {
    // Recalcular acumulados mensuales
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];

    let acumCantidad = 0;
    let acumParcial = 0;

    for (let i = 0; i < this.detalleMensual.length; i++) {
      acumCantidad += this.detalleMensual[i].cantidad;
      acumParcial += this.detalleMensual[i].parcial;

      this.acumuladoCantidades[i] = acumCantidad;
      this.acumuladoParciales[i] = acumParcial;
    }

    // Recalcular resumen por año
    this.calcularResumenPorAnio();
  }

  calcularResumenPorAnio() {
    const resumenMap = new Map<number, { cantidad: number, parcial: number }>();

    this.detalleMensual.forEach(mes => {
      const anio = mes.anio;
      if (!resumenMap.has(anio)) {
        resumenMap.set(anio, { cantidad: 0, parcial: 0 });
      }
      const anioData = resumenMap.get(anio);
      anioData.cantidad += mes.cantidad;
      anioData.parcial += mes.parcial;
    });

    // Convertir a array y ordenar por año
    this.resumenPorAnio = Array.from(resumenMap.entries())
      .map(([anio, data]) => ({
        anio: anio,
        cantidad_total: data.cantidad,
        parcial_total: data.parcial
      }))
      .sort((a, b) => a.anio - b.anio);
  }

  toggleTodoNueva() {
    if (this.todosExpandidosNueva) {
      this.contraerTodoNueva();
    } else {
      this.expandirTodoNueva();
    }
  }

  contraerTodoNueva() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '0';
        this.ocultarElementosDelGrupoNueva(index);
      }
    });
    this.todosExpandidosNueva = false;
  }

  expandirTodoNueva() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '1';
        this.mostrarElementosDelGrupoNueva(index);
      }
    });
    this.todosExpandidosNueva = true;
  }

  ocultarElementosDelGrupoNueva(cabeceraIndex) {
    const siguienteCabeceraIndex = this.tablaPlanilla.findIndex(
      (item, index) => index > cabeceraIndex && item.item === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaPlanilla.length;

    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaPlanilla[i].visible = false;
    }
  }

  mostrarElementosDelGrupoNueva(cabeceraIndex) {
    const siguienteCabeceraIndex = this.tablaPlanilla.findIndex(
      (item, index) => index > cabeceraIndex && item.item === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaPlanilla.length;

    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaPlanilla[i].visible = true;
    }
  }

  async seleccionFilaPlanrow(row: any, i: number) {
    if (this.evitandoDobleEjecucion) return;
    if (row.item === 0) return;               // cabecera: solo expandir/contraer
    if (this.selFilPlan === i) return;

    if (this.subcontratoEditado) {
      this.evitandoDobleEjecucion = true;
      try { await this.guardarActualizarCambiosDesagregado(true); }
      finally { this.evitandoDobleEjecucion = false; }
    }

    this.celdaSel = [null, null];
    this.buscando = true;
    this.detalleMensual = [];
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];
    this.resumenPorAnio = [];
    this.selFilPlan = i;
    this.tipoSeleccionado = row.tipo;
    this.ctxEdicion = row.tipo === 'MES' ? { idxFila: i, idxDia: null, tipo: 'MES' } : null;

    this.limpiarFormularioDetalle();
    this.cargarCabeceraFila(row);

    if (row.tipo === 'MES' && row.valorMensual) {
      this.cargarDesagregadoEnForm(row.valorMensual, 'MES', Number(row.precio_unitario) || 0);
    }
    this.actualizarEstadoObservaciones();
    this.calcularSaldo();
    this.subcontratoEditado = false;

    await this.cambioDetalle();
    this.buscando = false;
  }

  cargarDatosHoras(row: any, i: number) {
    const dataDia = row.planilla?.[this.celdaSel[1]]; // Si tiene celda seleccionada
    // O si es la data completa de la fila:
    // const dataDia = row.desagregadosCompleto?.[0];

    if (dataDia && dataDia.horas_detalle) {
      const filas = dataDia.horas_detalle.split('/');
      filas.forEach((fila: string) => {
        const [inicio, fin, tiempo, idPartida] = fila.split('|');

        // Al crear el grupo, nos aseguramos de ponerle todos los campos
        const grupoControles = this.fb.group({
          inicio: [inicio || ''],
          fin: [fin || ''],
          fechaInicio: [''],
          fechaFin: [''],
          tiempo: [Number(tiempo) || 0],
          idPartida: [idPartida || ''],
          idRegActividad: ['']
        });

        this.tiempos.push(grupoControles);
      });
    }
  }

  cargarDatosGlobales(row: any, i: number) {
    const dataGlobal = row.desagregadosCompleto?.find((d: any) => d.id_desagregado) || null;

    if (dataGlobal) {
      this.id_desagregado.setValue(dataGlobal.id_desagregado);
      this.horas_dia.setValue(Number(dataGlobal.horas_dia) || 0);
      this.minutos_dia.setValue(Number(dataGlobal.minutos_dia) || 0);
      this.coste_dia.setValue(Number(dataGlobal.costo_dia) || 0);
      this.observaciones.setValue(dataGlobal.observaciones || '');
      this.fechaRegistroGlobal.setValue(dataGlobal.fechaRegistroGlobal || '', { emitEvent: false });

      this.tiempos.clear();

      if (dataGlobal.horas_detalle) {
        const filas = dataGlobal.horas_detalle.split('/');
        filas.forEach((fila: string) => {
          const [fechaInicio, fechaFin, dias, idPartida] = fila.split('|');

          const grupoControles = this.fb.group({
            inicio: [''],
            fin: [''],
            fechaInicio: [fechaInicio || ''],
            fechaFin: [fechaFin || ''],
            tiempo: [dias || 0],
            idPartida: [idPartida || ''],
            idRegActividad: [''],
            cantidad: [1],
            parcial: [0]
          });

          this.tiempos.push(grupoControles);
        });
      }
    }
  }

  validarFechasPeriodo(index: number) {
    const grupo = this.tiempos.at(index) as FormGroup;
    const inicio = grupo.get('fechaInicio')?.value;
    const fin = grupo.get('fechaFin')?.value;

    if (!inicio || !fin) return;

    const fInicio = new Date(inicio).getTime();
    const fFin = new Date(fin).getTime();

    if (fInicio > fFin) {
      grupo.setErrors({ ...grupo.errors, fechaInvalida: true });
      grupo.get('tiempo')?.setValue(0, { emitEvent: false });
    } else {
      const errores = { ...grupo.errors };
      delete errores['fechaInvalida'];
      grupo.setErrors(Object.keys(errores).length ? errores : null);

      // Calcular días
      const diffTime = Math.abs(fFin - fInicio);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      grupo.get('tiempo')?.setValue(diffDays, { emitEvent: false });
    }

    if (this.tiempos.value.length) {
      this.actualizarTiempoUtilizado();
    }
  }

  private limpiarFormularioDetalle(): void {
    this.regsActividadHuerfanos = [];
    this.totalManual = false;
    this.formDesagregado.reset(undefined, { emitEvent: false });
    this.id_desagregado.setValue(null, { emitEvent: false });
    this.horas_dia.setValue(null, { emitEvent: false });
    this.minutos_dia.setValue(null, { emitEvent: false });
    this.coste_dia.setValue(null, { emitEvent: false });
    this.observaciones.setValue(null, { emitEvent: false });

    // Limpia por completo la colección dinámica
    this.tiempos.clear({ emitEvent: false });
  }

  private formatearFechaInput(fechaRaw: string | Date): string {
    if (!fechaRaw) return '';
    if (typeof fechaRaw === 'string') {
      return fechaRaw.split('T')[0];
    }
    const fechaObj = new Date(fechaRaw);
    return fechaObj.toISOString().split('T')[0];
  }

  private cargarDetalleTiempos(horasDetalle: string, esFecha: boolean) {
    if (!horasDetalle) return;

    const filas = horasDetalle.split('/');

    filas.forEach((fila: string) => {
      const [valor1, valor2, valor3] = fila.split('|');

      const grupoControles: any = {
        tiempo: [valor3 || 0]
      };

      if (esFecha) {
        grupoControles.fechaInicio = [valor1 || '', Validators.required];
        grupoControles.fechaFin = [valor2 || '', Validators.required];
      } else {
        grupoControles.inicio = [valor1 || '', Validators.required];
        grupoControles.fin = [valor2 || '', Validators.required];
      }

      const nuevoGrupo = this.fb.group(grupoControles, {
        validators: [this.validarFila.bind(this)]
      });

      this.tiempos.push(nuevoGrupo, { emitEvent: false });
    });

    if (this.tiempos.value.length) {
      this.actualizarTiempoUtilizado(false);
    } else {
      this.calcularSaldo();
    }
  }

  validarFila(group: AbstractControl): ValidationErrors | null {
    const g = group as FormGroup;
    const tipo = this.tipoActivo;

    if (tipo === 'GLOBAL') {
      return Number(g.get('cantidad')?.value) < 0 ? { cantidadInvalida: true } : null;
    }

    const idxActual = this.tiempos.controls.indexOf(g);

    if (tipo === 'MES') {
      const ini = g.get('fechaInicio')?.value;
      const fin = g.get('fechaFin')?.value;
      if (!ini || !fin) return null;
      if (ini > fin) return { fechaInvalida: true };

      const dias = this.calendarioFiltrado?.dias || [];
      if (dias.length) {
        const min = String(dias[0].fecha).split('T')[0];
        const max = String(dias[dias.length - 1].fecha).split('T')[0];
        if (ini < min || fin > max) return { fechaFueraDeRango: true };
      }
      const choque = this.tiempos.controls.some((c, i) => {
        if (i === idxActual) return false;
        const fI = c.get('fechaInicio')?.value, fF = c.get('fechaFin')?.value;
        return !!fI && !!fF && ini <= fF && fin >= fI;
      });
      return choque ? { solapamiento: true } : null;
    }

    // H-M y DIA
    const ini = g.get('inicio')?.value;
    const fin = g.get('fin')?.value;
    if (!ini || !fin) return null;
    const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const a = toMin(ini), b = toMin(fin);
    if (a >= b) return { inicioMayor: true };

    const choque = this.tiempos.controls.some((c, i) => {
      if (i === idxActual) return false;
      const fI = c.get('inicio')?.value, fF = c.get('fin')?.value;
      return !!fI && !!fF && a < toMin(fF) && b > toMin(fI);
    });
    return choque ? { solapamiento: true } : null;
  }

  private limpiarCamposDesagregado() {
    this.regsActividadHuerfanos = [];
    this.totalManual = false;
    this.id_desagregado.setValue(null, { emitEvent: false });
    this.horas_dia.setValue(0, { emitEvent: false });
    this.minutos_dia.setValue(0, { emitEvent: false });
    this.observaciones.setValue('', { emitEvent: false });
    this.coste_dia.setValue(0, { emitEvent: false });
  }

  private calcularTotalesYSaldos(indexPlanilla: number) {
    let total = 0;
    this.tablaPlanilla[indexPlanilla]?.desagregadosCompleto?.forEach((ele: any) => {
      total += Number(ele?.horas_dia || 0);
    });

    this.tiempo_utilizado.setValue(total, { emitEvent: false });
    const saldo = (this.tiempo_programado?.value || 0) - total;
    this.saldo_utilizar.setValue(saldo, { emitEvent: false });
  }


  toggleOnNueva(row, indice) {
    if (row.icomost === '0') {
      row.icomost = '1';
      this.mostrarElementosDelGrupoNueva(indice);
    }
  }

  toggleOffNueva(row, indice) {
    if (row.icomost === '1') {
      row.icomost = '0';
      this.ocultarElementosDelGrupoNueva(indice);
    }
  }

  async seleccionCelda(i: number, j: number) {
    this.selFilPlan = i;
    if (this.evitandoDobleEjecucion) return;

    const fila = this.tablaPlanilla[i];
    if (!fila || fila.tipo === 'MES') return;
    if (this.celdaSel[0] === i && this.celdaSel[1] === j) return;

    if (this.subcontratoEditado) {
      this.evitandoDobleEjecucion = true;
      try { await this.guardarActualizarCambiosDesagregado(true); }
      finally { this.evitandoDobleEjecucion = false; }
    }

    this.buscando = true;
    this.tipoSeleccionado = fila.tipo;
    this.celdaSel = [i, j];
    this.ctxEdicion = { idxFila: i, idxDia: j, tipo: fila.tipo };

    this.limpiarCamposDesagregado();
    this.tiempos.clear({ emitEvent: false });
    this.cargarCabeceraFila(fila);

    const dataDia = fila.planilla?.[j];
    if (dataDia) this.cargarDesagregadoEnForm(dataDia, fila.tipo, Number(fila.precio_unitario) || 0);

    this.actualizarEstadoObservaciones();
    this.calcularSaldo();
    this.subcontratoEditado = false;
    this.buscando = false;
  }

  esFechaGlobalRegistrada(row: any, diaCalendario: any): boolean {
    if (!row || !diaCalendario || !row.desagregadosCompleto) return false;

    const fechaCalStr = (diaCalendario.fecha || '').split('T')[0];

    return row.desagregadosCompleto.some((item: any) => {
      const fechaItemStr = (item.fechaRegistroGlobal || item.fecha || '').split('T')[0];
      return fechaItemStr === fechaCalStr;
    });
  }



  actualizarEstadoObservaciones() {
    const observacionesControl = this.formDesagregado.get('observaciones');

    if (this.tiempos.length > 0 || this.totalManual) observacionesControl?.enable();
    else observacionesControl?.disable();
  }

  agregarTiempo() {
    this.totalManual = false;
    const pu = Number(this.coste_unitario.value) || 0;
    this.tiempos.push(this.crearGrupoTiempo({ precio: pu }));
    this.actualizarEstadoObservaciones();
    this.actualizarTiempoUtilizado();
  }

  // private calcularMontoFila(tiempoValue: any): number {
  //   return Number(tiempoValue?.cantidad) || 0;
  // }

  private async eliminarRegActividad(idReg: any, targetRow: any, fecha: string, idDesagregado: any) {
    await this.equiposServiciosService.guardarMovimientoSaldo({
      accion: 'ELIMINAR', id_reg: Number(idReg), indice: 0, tipo: 4, fecha, monto_registro: 0,
      id_equipo: targetRow.id_subcontrato, id_desagregado: idDesagregado || 0, id_proyecto: this.id_proyecto
    });
  }

  async eliminarTiempo(index: number) {
    const idReg = (this.tiempos.at(index) as FormGroup).get('idRegActividad')?.value;
    const compartido = this.tiempos.controls.some((c, i) =>
      i !== index && idReg && String(c.get('idRegActividad')?.value || '') === String(idReg));

    if (idReg && !compartido && this.ctxEdicion) {
      const ctx = this.ctxEdicion;
      try {
        this.mostrar_carga_todo = true;
        await this.eliminarRegActividad(idReg, this.tablaPlanilla[ctx.idxFila], this.fechaContexto(ctx), this.id_desagregado.value);
      } catch (e) {
        console.error(e);
        SwalService.error();
        this.mostrar_carga_todo = false;
        return;
      }
      this.mostrar_carga_todo = false;
    }
    this.tiempos.removeAt(index);
    this.actualizarEstadoObservaciones();
    this.refrescarFilas();
  }
  // Llama a la función al cargar la información inicial o resetear el formulario
  cargarDatosDesagregado(data: any) {
    // ... tu lógica de carga de datos ...

    this.actualizarEstadoObservaciones();
    this.subcontratoEditado = false; // <-- Restablece a false tras la carga inicial
  }

  calcularTiempo(index: number) {
    const tiempoControl = this.tiempos.at(index) as FormGroup;
    if (!tiempoControl) return;

    const tipo = this.tipoSeleccionado;

    // Si es MES o GLOBAL, derivamos a su respectivo cálculo
    if (tipo === 'MES') {
      this.validarFechasPeriodo(index);
      return;
    }
    if (tipo === 'GLOBAL') {
      this.calcularCantidad(index);
      return;
    }

    const inicio = tiempoControl.get('inicio')?.value;
    const fin = tiempoControl.get('fin')?.value;

    if (inicio && fin) {
      const [hI, mI] = inicio.split(':').map(Number);
      const [hF, mF] = fin.split(':').map(Number);

      const minutosInicio = (hI * 60) + mI;
      const minutosFin = (hF * 60) + mF;

      let errores: any = {};

      // 1. Validar que la hora fin sea mayor a la hora inicio
      if (minutosFin <= minutosInicio) {
        errores.inicioMayor = true;
        tiempoControl.get('tiempo')?.setValue(0, { emitEvent: false });
      } else {
        // 2. Validar solapamiento con las demás filas
        const haySolapamiento = this.tiempos.controls.some((ctrl, i) => {
          if (i === index) return false; // Ignorar la fila actual
          const iVal = ctrl.get('inicio')?.value;
          const fVal = ctrl.get('fin')?.value;

          if (iVal && fVal) {
            const [hI2, mI2] = iVal.split(':').map(Number);
            const [hF2, mF2] = fVal.split(':').map(Number);
            const ini2 = (hI2 * 60) + mI2;
            const fin2 = (hF2 * 60) + mF2;

            // Fórmula de solapamiento: (InicioA < FinB) && (FinA > InicioB)
            return (minutosInicio < fin2 && minutosFin > ini2);
          }
          return false;
        });

        if (haySolapamiento) {
          errores.solapamiento = true;
          tiempoControl.get('tiempo')?.setValue(0, { emitEvent: false });
        } else {
          // 3. Si todo está correcto, calculamos el tiempo
          const totalMinutos = minutosFin - minutosInicio;
          tiempoControl.get('tiempo')?.setValue(totalMinutos, { emitEvent: false });

          if (tipo === 'H-M') {
            const horas = Number((totalMinutos / 60).toFixed(5));
            const pu = Number(this.coste_unitario.value) || 0;
            tiempoControl.get('cantidad')?.setValue(horas, { emitEvent: false });
            tiempoControl.get('parcial')?.setValue(Number((horas * pu).toFixed(5)), { emitEvent: false });
          }
        }
      }

      // Aplicamos los errores al control (si es que hay)
      tiempoControl.setErrors(Object.keys(errores).length ? errores : null);

      // Forzamos la detección de cambios para que el HTML pinte el rojo de inmediato
      tiempoControl.updateValueAndValidity({ emitEvent: true });

    } else {
      tiempoControl.get('tiempo')?.setValue(0, { emitEvent: false });
    }

    // Actualizamos los totales finales
    this.actualizarTiempoUtilizado();
  }

  actualizarTotalesDia() {
    let totalCantidad = 0;
    let totalCosto = 0;

    this.tiempos.controls.forEach(ctrl => {
      totalCantidad += Number(ctrl.get('cantidad')?.value || 0);
      totalCosto += Number(ctrl.get('parcial')?.value || 0);
    });

    this.formDesagregado.patchValue({
      horas_dia: totalCantidad,
      coste_dia: totalCosto
    });
  }

  async eliminarDesagregado() {
    try {
      const ctx = this.ctxEdicion;
      const idEliminar = this.id_desagregado.value;
      if (!ctx || !idEliminar) return;

      const sw = await SwalService.confirm('¿Estás seguro?', 'Se eliminará el registro seleccionado');
      if (!sw.isConfirmed) return;

      this.mostrar_carga_todo = true;
      const ok = await this.borrarDesagregadoCtx(ctx, idEliminar);
      if (ok) {
        this.tablaPlanilla = [...this.tablaPlanilla];
        this.subcontratoEditado = false;
        this.toaster.success('Se eliminó con éxito', 'Éxito', { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 4000 });
      } else {
        SwalService.error();
      }
    } catch (error) {
      console.error('Error en eliminarDesagregado:', error);
      SwalService.error();
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  toggleOnNueva2(row, indice) {
    if (row.icomost === '0') {
      row.icomost = '1';
      this.mostrarElementosDelGrupoNueva2(indice);
    }
  }

  toggleOffNueva2(row, indice) {
    if (row.icomost === '1') {
      row.icomost = '0';
      this.ocultarElementosDelGrupoNueva2(indice);
    }
  }

  mostrarElementosDelGrupoNueva2(cabeceraIndex) {
    const siguienteCabeceraIndex = this.tablaPlanilla.findIndex(
      (item, index) => index > cabeceraIndex && item.item === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaPlanilla.length;

    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaPlanilla[i].visible = true;
    }
  }

  ocultarElementosDelGrupoNueva2(cabeceraIndex) {
    const siguienteCabeceraIndex = this.tablaPlanilla.findIndex(
      (item, index) => index > cabeceraIndex && item.item === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaPlanilla.length;

    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaPlanilla[i].visible = false;
    }
  }

  expandirTodoNueva2() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '1';
        this.mostrarElementosDelGrupoNueva2(index);
      }
    });
    this.todosExpandidosNueva2 = true;
  }


  toggleTodoNueva2() {
    if (this.todosExpandidosNueva2) {
      this.contraerTodoNueva2();
    } else {
      this.expandirTodoNueva2();
    }
  }

  contraerTodoNueva2() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '0';
        this.ocultarElementosDelGrupoNueva2(index);
      }
    });
    this.todosExpandidosNueva2 = false;
  }

  buscarPartida = (term: string, item: any): boolean => {
    const texto = (term || '').toLowerCase();
    return (item.item || '').toString().toLowerCase().includes(texto)
      || (item.descripcion || '').toString().toLowerCase().includes(texto);
  }

  async cargarPresupuesto() {
    const obj = { id_proyecto: this.id_proyecto };
    try {
      const resp = await this.RecursosHumanosService.listarPresupuestoProyecto(obj);
      this.listaPresupuesto = (resp && resp.length)
        ? resp.map((item: any) => ({
          ...item,
          seleccionado: false,
          disabled: !item.unidad
        }))
        : [];
    } catch (error) {
      console.error('Error al cargar presupuesto:', error);
      this.listaPresupuesto = [];
    }
  }

  async abrirModalVincularPartida(idx: number): Promise<void> {
    this.vinculandoTodasFilas = false;   // <-- nuevo: asegura que no quede en modo "todas"
    this.mostrar_carga_todo = true
    this.idxTiempoVinculando = idx;

    if (!this.listaPresupuesto.length) {
      await this.cargarPresupuesto();
    }

    const idActual = this.tiempos.at(idx).get('idPartida')?.value;
    this.partidaSeleccionada = idActual
      ? this.listaPresupuesto.find(p => String(p.indice) === String(idActual)) || null
      : null;
    this.mostrar_carga_todo = false
    this.modalPartida.show();
  }

  async abrirModalVincularTodas(): Promise<void> {
    if (!this.todasFilasValidasParaVincular) return;

    this.mostrar_carga_todo = true;
    if (!this.listaPresupuesto.length) {
      await this.cargarPresupuesto();
    }

    this.vinculandoTodasFilas = true;
    this.idxTiempoVinculando = null;
    this.partidaSeleccionada = null;
    this.mostrar_carga_todo = false;
    this.modalPartida.show();
  }
  cerrarModalVincularPartida(): void {
    this.modalPartida.hide();
    this.idxTiempoVinculando = null;
    this.partidaSeleccionada = null;
    this.vinculandoTodasFilas = false;   // <-- nuevo
  }
  guardarVinculoPartida(): void {
    if (!this.partidaSeleccionada) return;

    if (this.vinculandoTodasFilas) {
      // Vincular TODAS las filas actuales al mismo índice de partida
      this.tiempos.controls.forEach((fg: any) => {
        fg.get('idPartida')?.setValue(this.partidaSeleccionada.indice);
        fg.markAsDirty();
      });
      this.subcontratoEditado = true;
      this.cerrarModalVincularPartida();
      return;
    }

    if (this.idxTiempoVinculando === null) return;

    const control = this.tiempos.at(this.idxTiempoVinculando).get('idPartida');
    control?.setValue(this.partidaSeleccionada ? this.partidaSeleccionada.indice : '');
    control?.markAsDirty();
    this.subcontratoEditado = true;

    this.cerrarModalVincularPartida();
  }

  quitarVinculoPartida(idx: number): void {
    const control = this.tiempos.at(idx).get('idPartida');
    if (!control?.value) return;

    control.setValue('');
    control.markAsDirty();
    this.subcontratoEditado = true;
  }

  private calcularMontoFilaSubcontrato(v: any): number {
    const tipo = this.tipoActivo;
    if (tipo === 'GLOBAL') return Number(v?.cantidad) || 0;
    const t = Number(v?.tiempo) || 0;
    if (tipo === 'H-M') return Number((t / 60).toFixed(5));
    if (tipo === 'DIA') return t > 0 ? 1 : 0;
    return t; // MES: días
  }

  private async sincronizarRegistrosActividades(
    idDesagregado: number,
    targetRow: any,
    fechaPayload: string
  ): Promise<string> {

    const controles = this.tiempos.controls as FormGroup[];
    const regActividadesPorFila: string[] = new Array(controles.length).fill('');

    const grupos = new Map<string, { indices: number[], montoTotal: number, idRegExistentes: Set<number> }>();

    controles.forEach((fg, idx) => {
      const val = fg.value;
      const idPartida = val.idPartida ? String(Number(val.idPartida)) : null;
      if (!idPartida) return;

      const monto = this.calcularMontoFilaSubcontrato(val);
      const idRegExistente = val.idRegActividad ? Number(val.idRegActividad) : 0;

      if (!grupos.has(idPartida)) {
        grupos.set(idPartida, { indices: [], montoTotal: 0, idRegExistentes: new Set() });
      }
      const g = grupos.get(idPartida)!;
      g.indices.push(idx);
      g.montoTotal += monto;
      if (idRegExistente) g.idRegExistentes.add(idRegExistente);
    });

    for (const [idPartidaStr, grupo] of grupos.entries()) {
      const idPartida = Number(idPartidaStr);
      const idsExistentes = Array.from(grupo.idRegExistentes);
      const idRegMaestro = idsExistentes.length ? idsExistentes[0] : 0;

      const payload: any = {
        accion: idRegMaestro ? 'ACTUALIZAR' : 'CREAR',
        id_reg: idRegMaestro || 0,
        indice: idPartida,
        tipo: 4,
        fecha: fechaPayload,
        monto_registro: grupo.montoTotal,
        id_equipo: targetRow.id_subcontrato,
        id_desagregado: idDesagregado,
        id_proyecto: this.id_proyecto
      };

      const res = await this.equiposServiciosService.guardarMovimientoSaldo(payload);
      const dataRes = Array.isArray(res) && res.length > 0 ? res[0] : res;
      const idRegFinal = dataRes?.id_reg || idRegMaestro;

      for (const idSobrante of idsExistentes) {
        if (idSobrante !== idRegFinal) {
          await this.equiposServiciosService.guardarMovimientoSaldo({
            accion: 'ELIMINAR',
            id_reg: idSobrante,
            indice: 0,
            tipo: 4,
            fecha: fechaPayload,
            monto_registro: 0,
            id_equipo: targetRow.id_subcontrato,
            id_desagregado: idDesagregado,
            id_proyecto: this.id_proyecto
          });
        }
      }

      grupo.indices.forEach(idx => {
        controles[idx].get('idRegActividad')?.setValue(idRegFinal, { emitEvent: false });
        regActividadesPorFila[idx] = idRegFinal ? String(idRegFinal) : '';
      });
    }

    for (let idx = 0; idx < controles.length; idx++) {
      const fg = controles[idx];
      const val = fg.value;
      const idPartida = val.idPartida ? Number(val.idPartida) : null;
      if (idPartida) continue;

      const idRegExistente = val.idRegActividad ? Number(val.idRegActividad) : 0;
      if (idRegExistente) {
        await this.equiposServiciosService.guardarMovimientoSaldo({
          accion: 'ELIMINAR',
          id_reg: idRegExistente,
          indice: 0,
          tipo: 4,
          fecha: fechaPayload,
          monto_registro: 0,
          id_equipo: targetRow.id_subcontrato,
          id_desagregado: idDesagregado,
          id_proyecto: this.id_proyecto
        });
        fg.get('idRegActividad')?.setValue('', { emitEvent: false });
      }
      regActividadesPorFila[idx] = '';
    }

    return regActividadesPorFila.join('/');
  }

  private async eliminarTodosRegistrosActividades(idDesagregado: number, targetRow: any, fechaPayload: string): Promise<void> {
    for (const control of this.tiempos.controls) {
      const idRegExistente = (control as FormGroup).get('idRegActividad')?.value;
      if (idRegExistente) {
        await this.equiposServiciosService.guardarMovimientoSaldo({
          accion: 'ELIMINAR',
          id_reg: Number(idRegExistente),
          indice: 0,
          tipo: 4,
          fecha: fechaPayload,
          monto_registro: 0,
          id_equipo: targetRow.id_subcontrato,
          id_desagregado: idDesagregado,
          id_proyecto: this.id_proyecto
        });
      }
    }
    await this.purgarRegsHuerfanos(idDesagregado, targetRow, fechaPayload);
  }



  get todasFilasValidasParaVincular(): boolean {
    if (!this.tiempos.length) return false;
    const tipo = this.tipoSeleccionado;
    return this.tiempos.controls.every((fg: any) => {
      if (!fg.valid) return false;
      if (tipo === 'GLOBAL') return Number(fg.get('cantidad')?.value) > 0;
      if (tipo === 'MES') return !!fg.get('fechaInicio')?.value && !!fg.get('fechaFin')?.value;
      return !!fg.get('inicio')?.value && !!fg.get('fin')?.value;
    });
  }

  private escucharCambioTipo(form: FormGroup) {
    form.get('tipo')?.valueChanges.subscribe((nuevoTipo: string) => {
      const idFila = form.get('id_fila')?.value;
      const indRep = form.get('ind_rep')?.value;
      if (idFila == null) return;

      // 1) hermanos dentro del modal
      this.obtenerFormsHermanos(idFila, indRep).forEach(ctrl => {
        if (ctrl !== form) ctrl.get('tipo')?.setValue(nuevoTipo, { emitEvent: false });
      });

      // 2) hermanos en otros subcontratos (no se muta la tabla; se guarda copia para persistir al actualizar)
      this.obtenerHermanosTabla(idFila, indRep).forEach(ele => {
        const i = this.subcontratosSincronizadosGlobal.findIndex(x => x.id_subcontrato === ele.id_subcontrato);
        if (ele.tipo === nuevoTipo) {
          if (i !== -1) this.subcontratosSincronizadosGlobal.splice(i, 1);
          return;
        }
        const copia = { ...ele, tipo: nuevoTipo };
        if (i !== -1) this.subcontratosSincronizadosGlobal[i] = copia;
        else this.subcontratosSincronizadosGlobal.push(copia);
      });
    });
  }

  private normalizarTiposHermanos() {
    // 1) Forzar que todos los FormArray del mismo id_fila/ind_rep compartan el tipo del primero
    const grupos = new Map<string, any>();

    this.subcontratos.controls.forEach(ctrl => {
      const key = `${ctrl.get('id_fila')?.value}_${ctrl.get('ind_rep')?.value}`;
      if (!grupos.has(key)) {
        grupos.set(key, ctrl.get('tipo')?.value);
      } else {
        const tipoForzado = grupos.get(key);
        const actual = ctrl.get('tipo')?.value;
        if (actual !== tipoForzado) {
          ctrl.get('tipo')?.setValue(tipoForzado);
        }
      }
    });

    // 2) Alinear la tabla completa con lo mismo
    this.tablaSubcontratosCompleto.forEach(ele => {
      const key = `${ele.id_fila}_${ele.ind_rep}`;
      if (grupos.has(key)) {
        ele.tipo = grupos.get(key);
      }
    });
  }

  obtenerPrecioRequerimiento(req: any, nroprov: any): number {
    switch (Number(nroprov)) {
      case 1: return Number(req.preciosol1) || 0;
      case 2: return Number(req.preciosol2) || 0;
      case 3: return Number(req.preciosol3) || 0;
      default: return 0;
    }
  }

  cambiarDecimales(valor: number) {
    this.decimalesVisualizacion = Number(valor);
  }


  validarTopeInput(equipoFormGroup: AbstractControl) {
    const control = equipoFormGroup.get('cantidad');
    if (!control || control.disabled) return;

    const idFila = equipoFormGroup.get('id_fila')?.value;
    const indRep = equipoFormGroup.get('ind_rep')?.value;
    const cantidadIngresada = Number(control.value) || 0;

    // 1. Obtener la cantidad total requerida (del array de requerimientos)
    const requerimiento = this.tablaRequerimientos.find(
      req => Number(req.idfila) === Number(idFila) && Number(req.indrep) === Number(indRep)
    );
    const cantidadRequerida = Number(requerimiento?.cantidad) || 0;

    // 2. Calcular lo ya consumido por OTROS registros (hermanos ya guardados en BD)
    const idSubcontratoActual = equipoFormGroup.get('id_subcontrato')?.value;
    const yaConsumidoBD = this.tablaSubcontratosCompleto
      .filter(sub =>
        Number(sub.id_fila) === Number(idFila) &&
        Number(sub.ind_rep) === Number(indRep) &&
        Number(sub.id_subcontrato) !== Number(idSubcontratoActual) // Excluir el actual
      )
      .reduce((sum, sub) => sum + (Number(sub.cantidad) || 0), 0);

    // 3. Calcular lo ingresado en el formulario por otros controles del mismo requerimiento
    const yaConsumidoFormulario = this.subcontratos.controls
      .filter(ctrl => ctrl !== equipoFormGroup) // Excluir el control actual
      .filter(ctrl =>
        Number(ctrl.get('id_fila')?.value) === Number(idFila) &&
        Number(ctrl.get('ind_rep')?.value) === Number(indRep)
      )
      .reduce((sum, ctrl) => sum + (Number(ctrl.get('cantidad')?.value) || 0), 0);

    // 4. Calcular el tope máximo permitido
    const topeMaximo = cantidadRequerida - yaConsumidoBD - yaConsumidoFormulario;

    // 5. Validar
    if (cantidadIngresada > topeMaximo) {
      control.setErrors({ ...control.errors, excedeTope: topeMaximo.toFixed(2) });
    } else {
      const errores = { ...control.errors };
      delete errores['excedeTope'];
      control.setErrors(Object.keys(errores).length ? errores : null);
    }
  }



  private tipoPorUnidad(unidad: any): string {
    const u = String(unidad ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s.\-_]/g, '').toUpperCase();
    if (['HM', 'HORA', 'HORAS', 'HR', 'HRS'].includes(u)) return 'H-M';
    if (['DIA', 'DIAS', 'DIARIO'].includes(u)) return 'DIA';
    if (['MES', 'MESES', 'MENSUAL'].includes(u)) return 'MES';
    return 'GLOBAL';
  }

  obtenerHermanosTabla(idfila: any, indrep: any, idgrupo?: any): any[] {
    return this.tablaSubcontratosCompleto.filter(e =>
      Number(e.id_fila) === Number(idfila) &&
      Number(e.ind_rep) === Number(indrep) &&
      (idgrupo === undefined || Number(e.id_grupo) === Number(idgrupo))
    );
  }

  private obtenerFormsHermanos(idFila: any, indRep: any): FormGroup[] {
    return this.subcontratos.controls.filter((c: any) =>
      Number(c.get('id_fila')?.value) === Number(idFila) &&
      Number(c.get('ind_rep')?.value) === Number(indRep)
    ) as FormGroup[];
  }

  public itemTieneDesagregados(idFila: any, indRep: any): boolean {
    const enTabla = this.obtenerHermanosTabla(idFila, indRep)
      .some(e => (e.desagregadosCompleto || []).length > 0 || Number(e.tiempo_registrado) > 0);
    const enModal = this.obtenerFormsHermanos(idFila, indRep)
      .some(f => (f.get('desagregadosCompleto')?.value || []).length > 0);
    return enTabla || enModal;
  }

  tipoInicialRequerimiento(idfila: any, indrep: any, unidad: string, idgrupo: any): string {
    const hermanos = this.obtenerHermanosTabla(idfila, indrep, idgrupo);
    if (hermanos.length) return hermanos[0].tipo || 'H-M';
    const u = (unidad || '').toUpperCase();
    if (u === 'HM' || u === 'H-M' || u === 'HORA') return 'H-M';
    if (u === 'DIA') return 'DIA';
    if (u === 'MES') return 'MES';
    return 'GLOBAL'; // PROPIA
  }

  saldoRequerimiento(row: any): number {
    if (!row) return 0;
    const requerida = Number(row.cantidad) || 0;
    const g = this.tablaRegActividades[this.filSelRegAct]?.idgrupo ?? row.idgrupo;

    const enBD = this.tablaSubcontratosCompleto
      .filter(ele =>
        Number(ele.id_grupo) === Number(g) &&
        Number(ele.id_registro) === Number(this.id_registro) &&
        Number(ele.id_fila) === Number(row.idfila) &&
        Number(ele.ind_rep) === Number(row.indrep) &&
        ele.index_elemento !== 0)
      .reduce((s, e) => s + (Number(e.cantidad) || 0), 0);

    const enModal = this.subcontratos.controls
      .filter(c => Number(c.get('id_fila')?.value) === Number(row.idfila) &&
        Number(c.get('ind_rep')?.value) === Number(row.indrep))
      .reduce((s, c) => s + (Number(c.get('cantidad')?.value) || 0), 0);

    return Math.max(0, requerida - enBD - enModal);
  }

  // get requerimientosDisponibles(): any[] {
  //   if (!Array.isArray(this.tablaRequerimientos)) return [];
  //   return this.tablaRequerimientos
  //     .map((row, index) => ({ ...row, indexOriginal: index, saldo: this.saldoRequerimiento(row) }))
  //     .filter(row => row.saldo > 0);
  // }

  private hayExcesoTope(): boolean {
    this.subcontratos.controls.forEach(c => this.validarTopeInput(c));
    return this.subcontratos.controls.some(c => !!c.get('cantidad')?.errors?.['excedeTope']);
  }

  async cambioArea() {
    this.mostrar_carga_todo = true;
    setTimeout(async () => {
      if (this.subcontratoEditado) {
        this.evitandoDobleEjecucion = true;
        await this.guardarActualizarCambiosDesagregado(true);
        this.evitandoDobleEjecucion = false;
      }
      this.resetearSeleccionPlanilla();
      this.calendarioFiltrado = this.calendario[this.mesSeleccionado];
      const desagregados = await this.listarDesagregadosSubcontratos();
      await this.filtrarPlanillaSubcontratos(desagregados);
      this.mostrar_carga_todo = false;
    }, 0);
  }

  marcarComoEditado(): void {
    if (!this.buscando && this.ctxEdicion) this.subcontratoEditado = true;
  }

  private crearGrupoTiempo(v: any = {}): FormGroup {
    return this.fb.group({
      inicio: [v.inicio ?? ''],
      fin: [v.fin ?? ''],
      fechaInicio: [v.fechaInicio ?? ''],
      fechaFin: [v.fechaFin ?? ''],
      tiempo: [Number(v.tiempo) || 0],
      cantidad: [Number(v.cantidad) || 0],
      precio: [Number(v.precio) || 0],
      parcial: [Number(v.parcial) || 0],
      idPartida: [v.idPartida ?? ''],
      idRegActividad: [v.idRegActividad ?? '']
    }, { validators: [this.validarFila.bind(this)] });
  }

  private cargarCabeceraFila(row: any) {
    this.coste_unitario.setValue(Number(row.precio_unitario) || 0, { emitEvent: false });
    this.unidad.setValue(row.unidad, { emitEvent: false });
    this.tiempo_programado.setValue(Number(row.cantidad) || 0, { emitEvent: false });
  }

  private cargarDesagregadoEnForm(data: any, tipo: string, pu: number) {
    this.id_desagregado.setValue(data.id_desagregado, { emitEvent: false });
    this.horas_dia.setValue(Number(data.horas_dia) || 0, { emitEvent: false });
    this.minutos_dia.setValue(Number(data.minutos_dia) || 0, { emitEvent: false });
    this.coste_dia.setValue(Number(data.costo_dia) || 0, { emitEvent: false });
    this.observaciones.setValue(String(data.observaciones ?? ''), { emitEvent: false });

    this.tiempos.clear({ emitEvent: false });
    this.totalManual = tipo === 'H-M' && !String(data.horas_detalle || '').trim() && Number(data.horas_dia) > 0;

    if (!data.horas_detalle) return;
    const regs = String(data.reg_actividades || '').split('/');

    String(data.horas_detalle).split('/').forEach((fila: string, i: number) => {
      if (!fila.trim()) return;
      const [v1, v2, v3, idPart] = fila.split('|');
      const base: any = { idPartida: idPart || '', idRegActividad: regs[i] || '' };
      if (tipo === 'GLOBAL') {
        const c = Number(v1) || 0;
        Object.assign(base, { cantidad: c, precio: pu, parcial: this.r5(c * pu) });
      } else if (tipo === 'MES') {
        Object.assign(base, { fechaInicio: (v1 || '').split('T')[0], fechaFin: (v2 || '').split('T')[0], tiempo: Number(v3) || 0 });
      } else {
        Object.assign(base, { inicio: v1 || '', fin: v2 || '', tiempo: Number(v3) || 0 });
      }
      this.tiempos.push(this.crearGrupoTiempo(base), { emitEvent: false });
    });
  }

  private fechaContexto(ctx: { idxDia: number | null }): string | null {
    const dias = this.calendarioFiltrado?.dias;
    const d = ctx.idxDia === null ? dias?.[0] : dias?.[ctx.idxDia];
    return d?.fecha ?? null;
  }

  private refrescarFilas() {
    const tipo = this.tipoActivo;
    const pu = Number(this.coste_unitario.value) || 0;

    this.tiempos.controls.forEach(c => c.updateValueAndValidity({ emitEvent: false }));
    this.tiempos.controls.forEach(c => {
      const g = c as FormGroup;
      if (tipo === 'GLOBAL') {
        const cant = Math.max(Number(g.get('cantidad')?.value) || 0, 0);
        g.patchValue({ precio: pu, parcial: this.r5(cant * pu) }, { emitEvent: false });
        return;
      }
      let tiempo = 0;
      if (!g.errors) {
        if (tipo === 'MES') {
          const ini = g.get('fechaInicio')?.value, fin = g.get('fechaFin')?.value;
          if (ini && fin) {
            tiempo = Math.round((new Date(fin + 'T00:00:00').getTime() - new Date(ini + 'T00:00:00').getTime()) / 86400000) + 1;
          }
        } else {
          const ini = g.get('inicio')?.value, fin = g.get('fin')?.value;
          if (ini && fin) {
            const [hI, mI] = ini.split(':').map(Number);
            const [hF, mF] = fin.split(':').map(Number);
            tiempo = Math.max((hF * 60 + mF) - (hI * 60 + mI), 0);
          }
        }
      }
      g.get('tiempo')?.setValue(tiempo, { emitEvent: false });
    });
    this.actualizarTiempoUtilizado();
  }

  calcularCantidad(idx: number) { this.refrescarFilas(); }        // GLOBAL (PROPIA)

  private filaConContenido(v: any, tipo: string): boolean {
    if (tipo === 'GLOBAL') return Number(v?.cantidad) > 0;
    if (tipo === 'MES') return !!v?.fechaInicio && !!v?.fechaFin;
    return !!v?.inicio && !!v?.fin;
  }

  private serializarFila(v: any, tipo: string): string {
    const part = v.idPartida ?? '';
    if (tipo === 'GLOBAL') return `${Number(v.cantidad) || 0}|${Number(v.precio) || 0}|${Number(v.parcial) || 0}|${part}`;
    if (tipo === 'MES') return `${v.fechaInicio}|${v.fechaFin}|${Number(v.tiempo) || 0}|${part}`;
    return `${v.inicio}|${v.fin}|${Number(v.tiempo) || 0}|${part}`;
  }

  private async podarFilasVacias(tipo: string, targetRow: any, fecha: string) {
    for (let k = this.tiempos.length - 1; k >= 0; k--) {
      const v = this.tiempos.at(k).value;
      if (this.filaConContenido(v, tipo)) continue;
      const idReg = v.idRegActividad;
      const compartido = this.tiempos.controls.some((c, i) =>
        i !== k && idReg && String(c.get('idRegActividad')?.value || '') === String(idReg));
      if (idReg && !compartido) await this.eliminarRegActividad(idReg, targetRow, fecha, this.id_desagregado.value);
      this.tiempos.removeAt(k, { emitEvent: false });
    }
  }

  private aplicarLocal(row: any, ctx: { idxDia: number | null; tipo: string }, obj: any, eliminar = false) {
    const pu = Number(row.precio_unitario) || 0;
    const comp = [...(row.desagregadosCompleto || [])];
    const idx = comp.findIndex(d => String(d.id_desagregado) === String(obj.id_desagregado));
    if (eliminar) { if (idx > -1) comp.splice(idx, 1); }
    else if (idx > -1) comp[idx] = obj;
    else comp.push(obj);
    row.desagregadosCompleto = comp;

    if (ctx.tipo === 'MES') {
      row.valorMensual = eliminar ? null : obj;
      row.arrayMes = this.evaluarGlobalMes(eliminar ? '' : obj.horas_detalle, 'MES');
      row.total_hm = row.arrayMes.reduce((a: number, v: any) => a + (Number(v) || 0), 0);
    } else {
      const pl = [...(row.planilla || [])];
      pl[ctx.idxDia as number] = eliminar ? null : obj;
      row.planilla = pl;
      row.total_hm = pl.reduce((a: number, d: any) => a + (Number(d?.horas_dia) || 0), 0);
    }
    row.parcial = row.total_hm * pu;
    row.tiempo_registrado = this.calcularTotalDesagregado(row);
    row.total_registrado = row.tiempo_registrado * pu;
  }

  private async borrarDesagregadoCtx(ctx: { idxFila: number; idxDia: number | null; tipo: string }, id: any): Promise<boolean> {
    const targetRow = this.tablaPlanilla[ctx.idxFila];
    const fecha = this.fechaContexto(ctx);
    await this.eliminarTodosRegistrosActividades(id, targetRow, fecha);
    const resp = await this.subcontratosService.eliminarDesagregadoSubcontrato({ id_desagregado: id });
    if (resp[0]?.mensaje !== '1') return false;

    this.aplicarLocal(targetRow, ctx, { id_desagregado: id }, true);
    this.tiempos.clear({ emitEvent: false });
    this.limpiarCamposDesagregado();
    this.actualizarEstadoObservaciones();
    this.calcularSaldo();
    return true;
  }
  onVerDetalleChange() {
    // Si ya hay un detalle seleccionado, lo ocultamos. 
    // Si no hay, le asignamos el valor por defecto 'desagregado'.
    this.verDetalle = !this.verDetalle ? 'desagregado' : '';

    // Si hay una fila seleccionada en la planilla, actualizamos la vista
    if (this.selFilPlan !== null && this.tablaPlanilla[this.selFilPlan]) {
      this.cambioDetalle();
    }
  }

  cambioHorasDia() {
    // SOLO recalcular los minutos y el coste, NO borrar la tabla
    const horas = Number(this.horas_dia.value) || 0;
    this.minutos_dia.setValue(Number((horas * 60).toFixed(5)), { emitEvent: false });

    // Recalcular el costo del día
    const pu = Number(this.coste_unitario.value) || 0;
    const coste = Number((horas * pu).toFixed(5));
    this.coste_dia.setValue(coste, { emitEvent: false });

    // Actualizar el saldo/utilizado
    this.calcularSaldo();
    this.subcontratoEditado = true;
  }

  limitar5Decimales(event: any) {
    let valor = event.target.value;
    // Reemplazar comas por puntos
    valor = valor.replace(',', '.');

    // Separar parte entera y decimal
    const partes = valor.split('.');
    if (partes.length > 1 && partes[1].length > 5) {
      // Cortar a 5 decimales
      partes[1] = partes[1].substring(0, 5);
      event.target.value = partes.join('.');
      // Setear el valor en el control para que se refleje en el modelo
      this.horas_dia.setValue(Number(event.target.value), { emitEvent: false });
    }
  }

  onBlurEditable(control: UntypedFormControl, event: any) {
    let valor = event.target.value;
    if (valor === null || valor === undefined || valor === '') {
      valor = '0';
    }
    const num = Number(valor);
    if (!isNaN(num)) {
      // Asegurarse de que tenga máximo 5 decimales
      const redondeado = Number(num.toFixed(5));
      control.setValue(redondeado, { emitEvent: false });
      event.target.value = redondeado;
    }
  }

  toggleCargarSaldos() {
    if (this.cargarTodosLosSaldos) {
      this.cargarTodosLosRequerimientosConSaldo();
    } else {
      this.subcontratos.clear();
      this.subcontratosSincronizadosGlobal = [];
    }
  }

  cargarTodosLosRequerimientosConSaldo() {
    this.subcontratos.clear();
    this.subcontratosSincronizadosGlobal = [];
    const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
    if (!filaRegAct) return;

    const requerimientos = this.reqCompletos.filter(
      ele => Number(ele.idgrupo) === Number(filaRegAct.idgrupo)
    );

    let orden = 1;
    for (const req of requerimientos) {
      const requerida = Number(req.cantidad) || 0;
      const hermanos = this.obtenerHermanosTabla(req.idfila, req.indrep, filaRegAct.idgrupo)
        .filter(e => Number(e.id_registro) === Number(filaRegAct.id_registro));
      const yaCreada = hermanos.reduce((s, e) => s + (Number(e.cantidad) || 0), 0);
      const saldo = requerida - yaCreada;
      if (saldo <= 0) continue;

      const precio = this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov);
      const tipo = this.tipoInicialRequerimiento(req.idfila, req.indrep, req.unidad, filaRegAct.idgrupo);
      const tipoRegistro = hermanos[0]?.tipo_registro || 'ALQUILADO';

      const form = this.fb.group({
        item: ['E-' + req.idfila + (Number(req.indrep) > 0 ? '-' + req.indrep : '')],
        descripcion: [req.descripcion, Validators.required],
        unidad: [req.unidad, Validators.required],
        cantidad: [saldo, [Validators.required, Validators.min(0.00001)]],
        precio_unitario: [precio],
        parcial: [saldo * precio],
        total_registrado: [0],
        tiempo_registrado: [0],
        tipo_registro: [tipoRegistro],
        tipo: [tipo],
        estado: [1],
        id_fila: [req.idfila],
        ind_rep: [req.indrep],
        indexOriginal: [req.idfila],
        maxCantidad: [requerida - yaCreada]
      });

      // Validación de tope
      this.aplicarValidadorTope(form, requerida - yaCreada);
      this.subcontratos.push(form);
      this.revalidarTopes()
    }
    this.tablaSubcontratosAgregar = [...this.subcontratos.controls];
  }
  aplicarValidadorTope(form: FormGroup, _max?: number) {   // la firma se mantiene para no tocar los llamados
    const ctrl = form.get('cantidad');
    if (!ctrl) return;
    ctrl.addValidators((c: AbstractControl): ValidationErrors | null => {
      if (!c.parent || c.value === null || c.value === '') return null;
      const val = Number(c.value);
      if (isNaN(val)) return null;
      const max = this.calcularMaxCantidad(c.parent);
      return val > max + 1e-9 ? { excedeTope: { max: this.r5(max) } } : null;
    });
    ctrl.updateValueAndValidity({ emitEvent: false });
  }

  requerimientoSeleccionadoEnTope(): boolean {
    const idx = this.formSubcontratos.get('fila_requerimiento')?.value;
    if (idx === '' || idx === null || idx === undefined) return false;
    const req = this.requerimientosDisponibles.find(r => r.indexOriginal == idx);
    if (!req) return false;
    return (Number(req.saldo) || 0) <= 0;
  }

  onCantidadInput(formGroup: AbstractControl) {
    // sin recortar: el error se queda visible y bloquea el guardado
    setTimeout(() => {
      this.revalidarTopes();
      this.calcularParcial(formGroup);
    }, 0);
  }

  calcularParcial(formGroup: AbstractControl) {
    const cant = Number(formGroup.get('cantidad')?.value) || 0;
    const pu = Number(formGroup.get('precio_unitario')?.value) || 0;
    formGroup.get('parcial')?.setValue(cant * pu, { emitEvent: false });
  }

  construirRequerimientosDisponibles(): any[] {
    const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
    if (!filaRegAct) return [];

    // 1. Traemos todos los requerimientos del grupo actual
    const requerimientos = this.reqCompletos.filter(
      ele => Number(ele.idgrupo) === Number(filaRegAct.idgrupo)
    );

    return requerimientos.map((req, idx) => {
      const requerida = Number(req.cantidad) || 0;

      // 2. Buscamos a TODOS los hermanos (en toda la tabla general) para ver cuánto se ha usado ya
      const hermanos = this.obtenerHermanosTabla(req.idfila, req.indrep, filaRegAct.idgrupo)
        .filter(e => Number(e.id_registro) === Number(filaRegAct.id_registro));

      // 3. Sumamos la cantidad ya creada (si es que existe en la BD)
      const yaCreada = hermanos.reduce((s, e) => s + (Number(e.cantidad) || 0), 0);

      // 4. Calculamos el saldo real
      const saldoReal = requerida - yaCreada;

      return {
        indexOriginal: idx,
        idfila: req.idfila,
        indrep: req.indrep,
        descripcion: req.descripcion,
        unidad: req.unidad,
        cantidad: requerida,
        saldo: saldoReal > 0 ? saldoReal : 0, // Si ya se usó todo, el saldo es 0
        precio: this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov),
        tipo: this.tipoInicialRequerimiento(req.idfila, req.indrep, req.unidad, filaRegAct.idgrupo)
      };
    });
  }

  private calcularMaxCantidad(form: AbstractControl): number {
    const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
    if (!filaRegAct) return Infinity;

    const idFila = Number(form.get('id_fila')?.value);
    const indRep = Number(form.get('ind_rep')?.value);

    const req = this.reqCompletos.find(r =>
      Number(r.idgrupo) === Number(filaRegAct.idgrupo) &&
      Number(r.idfila) === idFila && Number(r.indrep) === indRep);
    const requerida = Number(req?.cantidad) || 0;

    // los subcontratos que están en el modal se toman de sus controles, no de la BD
    const idsEnModal = new Set(
      this.subcontratos.controls
        .map(c => c.get('id_subcontrato')?.value)
        .filter(v => v !== null && v !== undefined && v !== '')
        .map(Number));

    const enBD = this.obtenerHermanosTabla(idFila, indRep, filaRegAct.idgrupo)
      .filter(e => Number(e.id_registro) === Number(filaRegAct.id_registro)
        && e.index_elemento !== 0
        && !idsEnModal.has(Number(e.id_subcontrato)))
      .reduce((s, e) => s + (Number(e.cantidad) || 0), 0);

    const enModal = this.subcontratos.controls
      .filter(c => c !== form
        && Number(c.get('id_fila')?.value) === idFila
        && Number(c.get('ind_rep')?.value) === indRep)
      .reduce((s, c) => s + (Number(c.get('cantidad')?.value) || 0), 0);

    return Math.max(0, requerida - enBD - enModal);
  }



  private revalidarTopes() {
    this.subcontratos.controls.forEach(c => c.get('cantidad')?.updateValueAndValidity({ emitEvent: false }));
  }

  private parseNumero(raw: any): number | null {
    let v = String(raw ?? '').trim().replace(/,/g, '.');
    if (v === '') return null;
    if (v.startsWith('.')) v = '0' + v;
    if (v.endsWith('.')) v = v.slice(0, -1);
    return /^\d+(\.\d+)?$/.test(v) ? Number(v) : null;
  }
  onFocusHorasDia() {
    this.horasDiaPrevio = this.r5(Number(this.horas_dia.value) || 0);
  }

  onBlurHorasDia(event: Event) {
    if (this.tipoSeleccionado !== 'H-M') return;

    const input = event.target as HTMLInputElement;
    const num = this.parseNumero(input.value);

    // no numérico: se restaura el valor anterior y no se toca la tabla
    if (num === null) {
      input.value = String(this.horasDiaPrevio);
      this.toaster.warning('Ingrese un valor numérico válido', '', {
        closeButton: false, positionClass: 'toast-bottom-right', timeOut: 3000
      });
      return;
    }

    const nuevo = this.r5(num);
    input.value = String(nuevo);

    // mismo valor que tenía al enfocar: no pasa nada, la tabla queda igual
    if (nuevo === this.horasDiaPrevio) return;

    // valor distinto: las actividades vinculadas de las filas descartadas se borran al guardar
    this.tiempos.controls.forEach(c => {
      const id = Number(c.get('idRegActividad')?.value);
      if (id && !this.regsActividadHuerfanos.includes(id)) this.regsActividadHuerfanos.push(id);
    });

    this.tiempos.clear({ emitEvent: false });   // limpia la tabla de tiempos
    this.totalManual = true;                    // el total pasa a ser manual
    this.horas_dia.setValue(nuevo, { emitEvent: false });
    this.cambioHorasDia();                      // recalcula minutos, costo, saldo y marca editado
    this.actualizarEstadoObservaciones();
  }

  private async purgarRegsHuerfanos(idDesagregado: any, targetRow: any, fecha: string) {
    const ids = [...this.regsActividadHuerfanos];
    this.regsActividadHuerfanos = [];
    for (const id of ids) await this.eliminarRegActividad(id, targetRow, fecha, idDesagregado);
  }

  /** Registrado guardado del subcontrato (sin duplicados) */
  private totalRegistradoGuardado(row: any): number {
    const vistos = new Set<string>();
    return (row?.desagregadosCompleto || []).reduce((acc: number, d: any) => {
      const id = String(d.id_desagregado ?? '');
      if (id) {
        if (vistos.has(id)) return acc;
        vistos.add(id);
      }
      return acc + (Number(d.horas_dia) || 0);
    }, 0);
  }

  /** Total registrado; en la fila que se está editando incluye lo que hay en el formulario */
  private totalParaExceso(row: any, i: number): number {
    const editando = this.subvista === 2 && this.ctxEdicion?.idxFila === i;
    if (!editando) return this.totalRegistradoGuardado(row);

    const idActual = this.id_desagregado.value ? String(this.id_desagregado.value) : null;
    const otros = (row.desagregadosCompleto || [])
      .filter((d: any) => !idActual || String(d.id_desagregado) !== idActual)
      .reduce((a: number, d: any) => a + (Number(d.horas_dia) || 0), 0);
    return otros + (Number(this.horas_dia.value) || 0);
  }

  excedeRegistro(row: any, i: number): boolean {
    if (!row || row.item === 0) return false;
    if (row.tipo === 'MES') return false;
    const cantidad = Number(row.cantidad) || 0;
    if (cantidad <= 0) return false;
    return this.totalParaExceso(row, i) - cantidad > 1e-9;
  }

  detalleExceso(row: any, i: number): string {
    const cantidad = Number(row.cantidad) || 0;
    const usado = this.totalParaExceso(row, i);
    const d = this.decimalesVisualizacion;
    return `Exceso en registro: registrado ${usado.toFixed(d)} de ${cantidad.toFixed(d)} requerido ` +
      `(excede ${(usado - cantidad).toFixed(d)})`;
  }
}

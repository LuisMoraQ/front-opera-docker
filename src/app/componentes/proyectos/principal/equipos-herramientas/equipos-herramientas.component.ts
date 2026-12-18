import { plantilla } from './../hoja-metrados/modal-metrado-excel/plantilla';
import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, UntypedFormControl, UntypedFormGroup, ValidationErrors, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { EncriptadorService } from 'src/app/servicios/encriptador.service';
import { EquiposServiciosService } from 'src/app/servicios/equipos-servicios.service';
import { FormsService } from 'src/app/servicios/forms.service';
import { LogisticaService } from 'src/app/servicios/logistica.service';
import { RecursosHumanosService } from 'src/app/servicios/recursoshumanos.service';
import { SwalService } from 'src/app/servicios/swal.service';
import { TruncarDecimalesPipe } from 'src/app/shared/elements/truncar-decimales.pipe';
import { ModalBasicComponent } from 'src/app/shared/modal-basic/modal-basic.component';
export interface servicio {
  item: string;
  descripcion: string;
  placa: string;
  fecha_solicitud: string | null;
  unidad: string | null;
  cantidad: number | string;          // Puede venir string de input, pero para operaciones se castea a number
  precio_unitario: number | string;   // Puede venir string de input, pero para operaciones se castea a number
  parcial: number;
  estado: number;
  index_grupo: number;
  id_grupo: number;
  id_equipo: number;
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
  selector: 'app-equipos-herramientas',
  templateUrl: './equipos-herramientas.component.html',
  styleUrls: ['./equipos-herramientas.component.scss']
})
export class EquiposHerramientasComponent implements OnInit {
  mostrar_carga_todo = false
  scrollbut = false;
  subvista = 1
  id_proyecto = null
  buscando6 = false
  tablaRegActividades: any[] = [];
  reqCompletos = []
  tablaRequerimientos = []
  filSelRegAct = null
  filSelReq = null
  tablaServicios = []
  tablaServiciosCompleto = []
  filSelServ = null
  id_registro = null
  calendario = []
  mesSeleccionado = null
  calendarioFiltrado = null
  grupoSeleccionado = ''
  tablaPlanilla = []
  celdaSel = [null, null];
  registroForm!: FormGroup;
  fechaActual = new Date();
  tablaEquiposAgregar = []
  unidades = [
    'HM',
    'DIA'
  ]
  sumaPorDiaPlanilla = []
  totalMes = 0
  detalleMensual = []
  resumenPorAnio: any[] = [];
  mostrarDetalleHoras: boolean = false;
  colores: any;

  decimalesVisualizacion: number = 2;
  opcionesDecimales = [2, 3, 4, 5];
  fechaInicioProyecto: string | null = null;   // 'YYYY-MM-DD'
  fechaFinProyecto: string | null = null;
  @Input() set tabproyecto(value: any) {
    this.id_proyecto = value.get('id_proyecto').value;
    const aspectosGen = value.get('aspectos_generales') as UntypedFormGroup;
    const datosproy = aspectosGen.get('datos_proyecto') as UntypedFormGroup;
    // this.tipoProy = datosproy.get('id_clasificacion').value;
    this.colores = value.get('aspectab').value;
    this.aspectos = JSON.parse(this.colores);
    // this.decima = value.get('decimal').value;
    // this.solover = value.get('solover').value;
    // const datosrec = aspectosGen.get('datos_recuperado') as UntypedFormGroup;
    // this.simbolo = datosrec.value.simbolo
    this.fechaInicioProyecto = this.aIso(datosproy.get('fecha_inicio')?.value);
    this.fechaFinProyecto = this.aIso(datosproy.get('fecha_culmina')?.value);
  }
  @ViewChild("modalServicio") modalServicio: ModalBasicComponent;
  @ViewChild("modalEquipo") modalEquipo: ModalBasicComponent;
  @ViewChild("modalEstado") modalEstado: ModalBasicComponent;
  @ViewChild("modalPartida") modalPartida: ModalBasicComponent;

  private aIso(v: any): string | null {
    if (!v) return null;
    const m = moment(String(v).split('T')[0], ['YYYY-MM-DD', 'DD/MM/YYYY'], true);
    return m.isValid() ? m.format('YYYY-MM-DD') : null;
  }

  formServicio = new UntypedFormGroup({
    id_servicio: new UntypedFormControl('', []),
    descripcion: new UntypedFormControl('', [Validators.required])
  })
  get id_servicio(): UntypedFormControl { return this.formServicio.get('id_servicio') as UntypedFormControl }
  get descripcion_servicio(): UntypedFormControl { return this.formServicio.get('descripcion') as UntypedFormControl }


  formEquipo = new UntypedFormGroup({
    fila_requerimiento: new UntypedFormControl(''),
    equipos: new FormArray([])
  })
  get fila_requerimiento(): UntypedFormControl { return this.formEquipo.get('fila_requerimiento') as UntypedFormControl }
  get equipos(): FormArray {
    return this.formEquipo.get('equipos') as FormArray;
  }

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
  actualizarEquipos = false
  idEquiposEliminar = []
  selFilPlan = null
  verDetalle = ''
  iduser_local = null
  equipoEditado = false
  tipoSeleccionado: string = 'H-M';
  buscando = false
  listaRegistros = []
  estadoModificado = null
  id_equipo_modificar = null
  columnasEstatica = false
  private acumuladoCantidades: number[] = [];
  private acumuladoParciales: number[] = [];
  todosExpandidos = true
  todosExpandidosNueva = true
  todosExpandidosNueva2 = true

  private evitandoDobleEjecucion = false;
  listaPresupuesto = []
  partidaSeleccionada: any = null;
  idxTiempoVinculando: number | null = null;
  vinculandoTodasFilas = false;

  public filtroBusqueda: string = '';
  public listaPresupuestoTemporal: any[] = [];
  titulo1: any = '';
  titulo1color: any = '';
  titulo1letra: any = '';
  aspectos: any;
  crearEquiposAutomatico: boolean = false;
  cargarTodosLosSaldos: boolean = false;

  private equiposSincronizadosGlobal: any[] = [];
  private mesAnterior: number | null = null;
  private grupoSeleccionadoAnterior: any = '';
  trackReq = (_: number, r: any) => r.indexOriginal;
  constructor(private RecursosHumanosService: RecursosHumanosService, private fb: FormBuilder, private cdRef: ChangeDetectorRef, private encriptadorService: EncriptadorService, private _logisticaService: LogisticaService, private toaster: ToastrService, public formService: FormsService, private equiposServiciosService: EquiposServiciosService) { }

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

  async cambioDataRegistro() {
    this.mostrar_carga_todo = true
    await new Promise(resolve => setTimeout(resolve, 0));

    this.limpiarVariables()
    const obj = { id_proyecto: this.id_proyecto, id_registro: this.id_registro, tipocontra: 2 }
    const resp = await this.equiposServiciosService.listarAgrupamientoRequerimientos(obj)
    const desagregados = await this.listarDesagregadosEquipos()
    await this.listarEquiposServicios(desagregados)

    const tablaRegActividades = resp.agrupacion
      .filter(element => element.indice == null)
      .map(element => {
        element.servicios = this.tablaServiciosCompleto.filter(ele =>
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

  limpiarVariables() {
    this.tablaRegActividades = [];
    this.reqCompletos = []
    this.tablaRequerimientos = []
    this.filSelRegAct = null
    this.filSelReq = null
    this.tablaServicios = []
    this.tablaServiciosCompleto = []
    this.filSelServ = null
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
    this.actualizarEquipos = false
    this.idEquiposEliminar = []
    this.selFilPlan = null
    this.verDetalle = ''
    this.equipoEditado = false
    this.tipoSeleccionado = 'H-M';
    this.estadoModificado = null
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];
    this.resumenPorAnio = [];
  }


  procesarCantidadAcumulada(data) {
    return data.map(actividad => {
      // Calcular el total acumulado de todos los servicios de esta actividad
      const totalActividad = actividad.servicios?.reduce((totalServicios, servicio) => {
        const sumaServicio = servicio.desagregadosCompleto?.reduce((total, d) => {
          if (servicio.tipo === 'H-M' || servicio.tipo === 'DIA') {
            return total + ((d.horas_dia * servicio.precio_unitario) || 0);
          }
          if (servicio.tipo === 'MES' || servicio.tipo === 'GLOBAL') {
            const suma = d.horas_detalle?.split('/').reduce((sum, rango) => {
              const partes = rango.split('|');
              return sum + ((parseFloat(partes[2]) * servicio.precio_unitario) || 0);
            }, 0) || 0;
            return total + suma;
          }
          return total;
        }, 0) || 0;
        return totalServicios + sumaServicio;
      }, 0) || 0;

      // Calcular saldo y porcentaje
      const saldo = actividad.parcial - totalActividad;
      const porcentaje = actividad.parcial !== 0
        ? ((actividad.parcial - totalActividad) / actividad.parcial) * 100
        : 0;

      return {
        ...actividad,
        presupuestoEjecutado: totalActividad,
        saldo: saldo,
        porcentaje: porcentaje,  // Esto mostrará negativo cuando saldo es negativo
        servicios: actividad.servicios?.map(servicio => ({
          ...servicio,
          presupuestoEjecutado: servicio.desagregadosCompleto?.reduce((total, d) => {
            if (servicio.tipo === 'H-M' || servicio.tipo === 'DIA') {
              return total + (d.horas_dia || 0);
            }
            if (servicio.tipo === 'MES' || servicio.tipo === 'GLOBAL') {
              const suma = d.horas_detalle?.split('/').reduce((sum, rango) => {
                const partes = rango.split('|');
                return sum + (parseFloat(partes[2]) || 0);
              }, 0) || 0;
              return total + suma;
            }
            return total;
          }, 0) || 0
        })) || []
      };
    });
  }

  calcularTotalDesagregado(servicio: any): number {
    const tiempoOriginal = Number(servicio.tiempo_registrado) || 0;

    if (!servicio.desagregadosCompleto || servicio.desagregadosCompleto.length === 0) {
      return tiempoOriginal;
    }

    const suma = servicio.desagregadosCompleto.reduce((total: number, d: any) => {
      // 1. Tipos Por Horas/Día Directo (H-M, DIA)
      if (servicio.tipo === 'H-M' || servicio.tipo === 'DIA') {
        return total + (Number(d.horas_dia) || 0);
      }

      if ((servicio.tipo === 'MES' || servicio.tipo === 'GLOBAL') && servicio.desagregadosCompleto?.length) {
        return Number(servicio.cantidad) || 0;
      }

      return total;
    }, 0);

    return suma > 0 ? suma : tiempoOriginal;
  }

  async listarEquiposServicios(desagregados: any[]) {
    const obj = {
      id_proyecto: this.id_proyecto,
      id_registro: this.id_registro
    };

    const response = await this.equiposServiciosService.listarEquipoServicio(obj);

    if (response?.length) {
      for (const element of response) {
        if (element.index_grupo !== 0) {
          // 1. Asignamos desagregados pertenecientes a este equipo
          element.desagregadosCompleto = desagregados.filter(
            ele => ele.id_equipo == element.id_equipo
          );

          // 2. Preservamos los datos originales de la BD
          const precioBD = Number(element.precio_unitario) || 0;
          const cantidadBD = Number(element.cantidad) || 0;
          const tiempoBD = Number(element.tiempo_registrado) || 0;

          element.precio_unitario = precioBD;
          element.parcial = cantidadBD * precioBD;

          // 3. Calculamos la suma acumulada de las horas/días de los desagregados
          const sumaDesagregados = await this.calcularTotalDesagregado(element);

          if (element.tipo === 'GLOBAL') {
            // 1. Preservamos el tiempo registrado base de la BD (ej. 80)
            element.tiempo_registrado = tiempoBD > 0 ? tiempoBD : sumaDesagregados;

            // 2. Preservamos el total_registrado original de la BD (22800)
            // Si no viniera de la BD, tomamos el cálculo base (tiempoBD * precioBD)
            const totalOriginalBD = (Number(element.total_registrado) > 0)
              ? Number(element.total_registrado)
              : (tiempoBD * precioBD);

            // Mantenemos los 22800 intactos
            element.total_registrado = totalOriginalBD;

          } else {
            // Para H-M, DIA, MES: Sí depende del avance consumido * precio unitario
            element.tiempo_registrado = sumaDesagregados;
            element.total_registrado = element.tiempo_registrado * precioBD;
          }
        }
      }

      this.tablaServiciosCompleto = response;
    }
  }

  recalcularMontos() {

  }

  estructurarTablas(tablas) {
    let nuevaTabla = []

    return nuevaTabla
  }

  async selTablaRegAct(row, i) {
    if (i !== this.filSelRegAct) {
      this.mostrar_carga_todo = true;
      this.filSelRegAct = i;
      this.filSelServ = null;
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
        const encontrados = this.tablaServiciosCompleto.filter(ele =>
          Number(servicio.idgrupo) === Number(ele.id_grupo) &&
          Number(servicio.idfila) === Number(ele.id_fila) &&
          Number(servicio.indrep) === Number(ele.ind_rep) // ✅ Agregamos el ind_rep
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

      const tablaServicios = this.tablaServiciosCompleto.filter(ele =>
        Number(ele.id_grupo) === Number(row.idgrupo)
      );
      this.tablaServicios = [...tablaServicios]
        .sort((a, b) => a.index_grupo - b.index_grupo || a.index_elemento - b.index_elemento)
        .map(item => ({
          ...item,
          icomost: '1',
          visible: true
        }));
      this.todosExpandidos = true;
      // console.log('this.reqCompletos', this.reqCompletos)
      // console.log('this.tablaServiciosCompleto', this.tablaServiciosCompleto)
      this.mostrar_carga_todo = false;
    }
  }

  procesarElementosEncontrados(encontrados: any[]) {
    if (!encontrados || encontrados.length === 0) {
      return {
        precio_usada: null,
        cantidad_usada: 0,
        parcial_usada: 0,
        todos_iguales: null,
        todos_culminados: false
      };
    }

    const primerPrecio = Number(encontrados[0].precio_unitario) || 0;
    const primerTipo = encontrados[0].tipo;

    const todosMismoPrecio = encontrados.every(
      ele => Number(ele.precio_unitario) === primerPrecio
    );
    const todosMismoTipo = encontrados.every(ele => ele.tipo === primerTipo);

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

  selTablaServ(row, i) {
    this.filSelServ = i
  }

  quitarfoco(element: any) {
    element.target.blur();
    element.target.parentElement.blur();
  }

  async cambioVista(ind: any) {
    if (ind == this.subvista) {
      return;
    }

    // Guardar ANTES de cambiar de vista. Si falla, nos quedamos en la vista actual.
    if (this.equipoEditado) {
      const ok = await this.autoGuardarSiHayCambios();
      if (!ok) return;
    }

    this.subvista = ind;
    if (this.subvista == 2 || this.subvista == 3) {
      this.mostrar_carga_todo = true;
      const resp = await this.equiposServiciosService.obtenerCalendarioProyecto({ id_proyecto: this.id_proyecto, meses_adicionales: 5 });
      if (resp.calendario_por_meses?.length) {
        this.selFilPlan = null;
        this.verDetalle = '';
        this.detalleMensual = [];
        this.calendario = resp.calendario_por_meses;
        this.mesSeleccionado = 0;
        this.mesAnterior = 0;
        this.grupoSeleccionadoAnterior = '';
        this.calendarioFiltrado = this.calendario[this.mesSeleccionado];
        this.celdaSel = [null, null];
        this.equipoEditado = false;
        this.formDesagregado.reset();
        this.formDesagregado.disable();
        this.formDesagregado.get('tiempos')?.disable();
        this.grupoSeleccionado = '';
        const desagredados = await this.listarDesagregadosEquipos();
        await this.filtrarPlanillaEquiposServicios(desagredados);
      } else {

      }
      this.mostrar_carga_todo = false;
    } else {
      this.mostrar_carga_todo = true;
      let res = await this._logisticaService.ListarAdquisicionesProy({ id_proyecto: this.id_proyecto });
      this.listaRegistros = res;
      this.buscando6 = false;
      if (res?.length > 0) {
        this.id_registro = res[0].id_registro;
        await this.cambioDataRegistro();
      }
      this.mostrar_carga_todo = false;
    }
  }

  async listarDesagregadosEquipos() {
    try {
      const resp = await this.equiposServiciosService.listarDesagregadoEquipo({ id_proyecto: this.id_proyecto })
      return resp
    } catch (error) {
      console.log(error)
      SwalService.error()
    }
  }

  async cambioArea() {
    this.mostrar_carga_todo = true;
    try {
      // Guardar ANTES de recargar. Si falla, se revierte el select.
      if (this.equipoEditado) {
        const ok = await this.autoGuardarSiHayCambios();
        if (!ok) {
          this.grupoSeleccionado = this.grupoSeleccionadoAnterior;
          return;
        }
      }

      this.grupoSeleccionadoAnterior = this.grupoSeleccionado;
      this.resetSeleccionPlanilla();

      this.calendarioFiltrado = this.calendario[this.mesSeleccionado];
      const desagredados = await this.listarDesagregadosEquipos();
      await this.filtrarPlanillaEquiposServicios(desagredados);
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  filtrarPlanillaEquiposServicios(desagredados) {
    this.mostrar_carga_todo = true
    setTimeout(async () => {
      this.tablaPlanilla = []
      this.sumaPorDiaPlanilla = []
      let nuevaTabla = []
      let tablaServicios = []
      this.totalMes = 0
      this.todosExpandidosNueva = true
      this.todosExpandidosNueva2 = true
      const esSubvista3 = this.subvista === 3;

      let sumaPorDia = [];

      if (this.grupoSeleccionado !== '') {
        const row = this.tablaRegActividades[this.grupoSeleccionado]
        tablaServicios = this.tablaServiciosCompleto.filter(ele => Number(ele.id_grupo) == Number(row.idgrupo))
        tablaServicios = [...tablaServicios].sort((a, b) => {
          if (a.index_grupo !== b.index_grupo) {
            return a.index_grupo - b.index_grupo;
          }
          return a.index_elemento - b.index_elemento;
        });
        this.tablaPlanilla = tablaServicios.filter(ele => ele.index_grupo !== 0)

        if (esSubvista3) {
          this.tablaPlanilla.forEach(element => {
            element.mostrar = 1;
          });
        }
      } else {
        if (esSubvista3 && this.calendarioFiltrado?.dias) {
          sumaPorDia = new Array(this.calendarioFiltrado.dias.length).fill(0);
        }

        for (const element of this.tablaRegActividades) {
          let j = 0
          const filtrados = this.tablaServiciosCompleto.filter(ele => Number(ele.id_grupo) == Number(element.idgrupo) && ele.index_elemento !== 0)
          const grupo = {
            "id_equipo": null,
            "id_proyecto": null,
            "id_registro": null,
            "id_grupo": null,
            "id_fila": null,
            "ind_rep": null,
            "index_elemento": null,
            "index_grupo": null,
            "descripcion": element.descripcion,
            "placa": null,
            "fecha_solicitud": null,
            "cantidad": null,
            "precio_unitario": null,
            "estado": null,
            "unidad": null,
            "tipo_registro": null,
            "tipo": null,
            "fecha_creacion": null,
            planilla: [],
            cabecera: true,
            item: j,
            valorGlobal: null,
            desagregadosCompleto: [],
            valorMensual: null,
            desagregadosMes: [],
            mostrar: 1,
            visible: true,
            icomost: '1'
          }

          if (esSubvista3) {
            grupo.mostrar = 1;
          }

          nuevaTabla.push(grupo)

          for (const element of filtrados) {
            j++;
            element.cabecera = false;
            element.mostrar = 1;
            element.icomost = '1';

            if (esSubvista3) {
              element.mostrar = 1;
            }

            const planilla = this.calendarioFiltrado?.dias.map(ele => {
              const encontrado = desagredados.find(reg => reg.fecha.split('T')[0] == ele.fecha && reg.id_equipo == element.id_equipo);
              return encontrado ? encontrado : null;
            });

            const completos = desagredados.filter(reg => reg.id_equipo == element.id_equipo);
            element.planilla = planilla;
            element.item = j;
            element.desagregadosCompleto = completos;
            element.visible = true;

            if (element.tipo == 'GLOBAL') {
              element.valorGlobal = completos.find(ele => ele) || null;
              const valorGlobal = element.valorGlobal;

              const precioUnitarioNum = Number(element.precio_unitario) || 0;
              const totalRegistradoNum = Number(element.total_registrado) || 0;
              const tiempoRegistradoNum = Number(element.tiempo_registrado) || 0;

              const totalDias = this.calendarioFiltrado?.dias?.length || 0;
              const arrayMesGlobal = new Array(totalDias).fill(0);

              if (valorGlobal && totalDias > 0 && valorGlobal.horas_detalle) {
                const rangos = valorGlobal.horas_detalle.split('/');

                rangos.forEach((rango: string) => {
                  const [fInicioStr, fFinStr] = rango.split('|');
                  if (fInicioStr && fFinStr) {
                    const inicioIso = fInicioStr.trim().split('T')[0];
                    const finIso = fFinStr.trim().split('T')[0];

                    this.calendarioFiltrado.dias.forEach((diaObj: any, idx: number) => {
                      const fechaDiaIso = diaObj.fecha.trim().split('T')[0];
                      if (fechaDiaIso >= inicioIso && fechaDiaIso <= finIso) {
                        arrayMesGlobal[idx] = 1;
                      }
                    });
                  }
                });
              }

              element.arrayMes = arrayMesGlobal;
              element.total_hm = tiempoRegistradoNum;
              element.parcial = totalRegistradoNum > 0 ? totalRegistradoNum : (precioUnitarioNum * tiempoRegistradoNum);


              if (esSubvista3 && valorGlobal) {
                const fechaGlobalStr = (valorGlobal.fechaRegistroGlobal || valorGlobal.fecha || '').split('T')[0];
                const idxDiaPuntual = this.calendarioFiltrado?.dias?.findIndex((dia: any) => dia.fecha === fechaGlobalStr);

                if (idxDiaPuntual !== undefined && idxDiaPuntual !== -1 && idxDiaPuntual < sumaPorDia.length) {
                  const montoDiario = Number(valorGlobal.costo_dia) || precioUnitarioNum;
                  sumaPorDia[idxDiaPuntual] += montoDiario;
                }
              }

            } else if (element.tipo == 'MES') {
              element.valorGlobal = null;
              const valorMes = planilla.find(ele => ele);
              element.valorMensual = valorMes;
              const arrayMes = await this.evaluarGlobalMes(valorMes?.horas_detalle, 'MES');
              element.arrayMes = arrayMes;
              const total = arrayMes.reduce((acc, ele) => acc + (Number(ele) || 0), 0);
              element.total_hm = total;
              element.parcial = total * (Number(element.precio_unitario) || 0);

              if (esSubvista3 && arrayMes && arrayMes.length === sumaPorDia.length) {
                arrayMes.forEach((valor, idx) => {
                  sumaPorDia[idx] += (Number(valor) || 0) * (Number(element.precio_unitario) || 0);
                });
              }

            } else {
              element.arrayMes = [];
              const total = planilla.reduce((acc, ele) => acc + (Number(ele?.horas_dia) || 0), 0);
              element.total_hm = total;
              element.parcial = total * (Number(element.precio_unitario) || 0);

              if (esSubvista3 && planilla && planilla.length === sumaPorDia.length) {
                planilla.forEach((dia, idx) => {
                  if (dia) {
                    const costoCalculado = Number(dia.costo_dia) || ((Number(dia.horas_dia) || 0) * (Number(element.precio_unitario) || 0));
                    sumaPorDia[idx] += costoCalculado;
                  }
                });
              }
            }
          }
          nuevaTabla = nuevaTabla.concat(filtrados)
        }
        this.tablaPlanilla = nuevaTabla
        if (esSubvista3 && sumaPorDia.length > 0) {
          this.sumaPorDiaPlanilla = sumaPorDia;
          this.totalMes = sumaPorDia.reduce((acumulador, valorActual) => acumulador + valorActual, 0);
        }

      }
      this.mostrar_carga_todo = false
    }, 50);
  }

  evaluarGlobalMes(horasDetalle, tipo) {
    const mes = this.calendarioFiltrado?.dias;
    if (!mes || !horasDetalle) return new Array(mes?.length || 0).fill(0);

    const fechasEnRango = new Set<string>();

    horasDetalle.split('/').forEach(rango => {
      if (!rango.trim()) return;

      const [fechaInicioStr, fechaFinStr] = rango.split('|');
      if (!fechaInicioStr || !fechaFinStr) return;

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

  async cambioMes() {
    this.mostrar_carga_todo = true;
    try {
      // Guardar ANTES de cambiar de mes. Si falla, se revierte el select.
      if (this.equipoEditado) {
        const ok = await this.autoGuardarSiHayCambios();
        if (!ok) {
          this.mesSeleccionado = this.mesAnterior;
          return;
        }
      }

      this.mesAnterior = this.mesSeleccionado;
      this.resetSeleccionPlanilla();

      this.calendarioFiltrado = this.calendario[this.mesSeleccionado];
      const desagredados = await this.listarDesagregadosEquipos();
      await this.filtrarPlanillaEquiposServicios(desagredados);
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  private resetSeleccionPlanilla(): void {
    this.selFilPlan = null;
    this.celdaSel = [null, null];
    this.detalleMensual = [];
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];
    this.resumenPorAnio = [];
    this.limpiarFormularioDetalle();
    this.equipoEditado = false;
  }
  // async agregarServicio() {
  //   try {
  //     if (this.formServicio.invalid) {
  //       this.formServicio.markAllAsTouched();
  //       this.toaster.error('Formulario incompleto', 'Error', {
  //         closeButton: false,
  //         positionClass: 'toast-bottom-right',
  //         timeOut: 4000,
  //       });
  //       return;
  //     }
  //     this.mostrar_carga_todo = true;
  //     const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
  //     const gruposExistentes = this.tablaServicios.filter(ele => ele.index_elemento == 0);
  //     const elementoMayorIndex = gruposExistentes.length
  //       ? gruposExistentes.reduce((max, ele) => (ele.index_grupo > max.index_grupo ? ele : max), gruposExistentes[0])
  //       : null;
  //     const nuevoIndexGrupo = elementoMayorIndex?.index_grupo ? (elementoMayorIndex.index_grupo + 1) : 1;

  //     const servicio: servicio = {
  //       cantidad: null,
  //       descripcion: this.descripcion_servicio.value,
  //       id_grupo: filaRegAct.idgrupo,
  //       fecha_solicitud: null,
  //       id_registro: filaRegAct.id_registro,
  //       index_grupo: nuevoIndexGrupo,
  //       estado: null,
  //       item: null,
  //       parcial: 0,
  //       placa: null,
  //       precio_unitario: null,
  //       unidad: null,
  //       id_equipo: null,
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
  //     };

  //     const equiposAuto: servicio[] = [];
  //     if (this.crearEquiposAutomatico) {
  //       const requerimientos = this.reqCompletos.filter(
  //         ele => Number(ele.idgrupo) === Number(filaRegAct.idgrupo)
  //       );

  //       const equiposYaCreados = this.tablaServiciosCompleto.filter(
  //         ele =>
  //           Number(ele.id_grupo) === Number(filaRegAct.idgrupo) &&
  //           Number(ele.id_registro) === Number(filaRegAct.id_registro) &&
  //           ele.index_elemento !== 0
  //       );

  //       let ordenEquipo = 1;

  //       for (const req of requerimientos) {
  //         const cantidadRequerida = Number(req.cantidad) || 0;

  //         const cantidadYaCreada = equiposYaCreados
  //           .filter(eq =>
  //             Number(eq.id_fila) === Number(req.idfila) &&
  //             Number(eq.ind_rep) === Number(req.indrep)
  //           )
  //           .reduce((sum, eq) => sum + (Number(eq.cantidad) || 0), 0);

  //         const saldo = cantidadRequerida - cantidadYaCreada;

  //         if (saldo <= 0) {
  //           console.warn(
  //             `Requerimiento E-${req.idfila}${req.indrep > 0 ? '-' + req.indrep : ''} ` +
  //             `sin saldo (${cantidadYaCreada}/${cantidadRequerida}). Se omite.`
  //           );
  //           continue;
  //         }

  //         const precio = this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov);

  //         const equipo: servicio = {
  //           cantidad: saldo,
  //           descripcion: req.descripcion,
  //           id_grupo: filaRegAct.idgrupo,
  //           fecha_solicitud: null,
  //           id_registro: filaRegAct.id_registro,
  //           index_grupo: nuevoIndexGrupo,
  //           estado: 1,
  //           item: null,
  //           parcial: saldo * precio,
  //           placa: '',
  //           precio_unitario: precio,
  //           unidad: req.unidad,
  //           id_equipo: null,
  //           id_fila: req.idfila,
  //           ind_rep: req.indrep,
  //           index_elemento: ordenEquipo++,
  //           id_proyecto: this.id_proyecto,
  //           tipo: 'H-M',
  //           tipo_registro: 'ALQUILADO',
  //           nroprov: filaRegAct.nroprov,
  //           tiempo_registrado: 0,
  //           valorGlobal: null,
  //           desagregadosCompleto: [],
  //           total_registrado: 0,
  //         };

  //         equiposAuto.push(equipo);
  //       }

  //       // ✅ NUEVA VALIDACIÓN: Si no se generó ningún equipo porque todo está en el tope, abortar.
  //       if (equiposAuto.length === 0) {
  //         this.toaster.warning(
  //           'No se puede crear el servicio. Todos los requerimientos de este grupo ya alcanzaron su cantidad máxima.',
  //           'Tope Alcanzado',
  //           { positionClass: 'toast-bottom-right', timeOut: 5000 }
  //         );
  //         this.mostrar_carga_todo = false;
  //         return; // ⛔ Detiene la ejecución y no guarda la cabecera huérfana
  //       }
  //     }

  //     const serviciosArray = [servicio, ...equiposAuto];
  //     const idsInsertados = await this.equiposServiciosService.guardarEquiposServicio(serviciosArray);

  //     if (!idsInsertados || !idsInsertados.length) {
  //       SwalService.error('No se pudieron guardar los servicios');
  //       this.mostrar_carga_todo = false;
  //       return;
  //     }

  //     serviciosArray.forEach((serv, index) => {
  //       if (index < idsInsertados.length) {
  //         serv.id_equipo = idsInsertados[index];
  //       }
  //     });

  //     this.tablaServiciosCompleto = this.tablaServiciosCompleto.concat(serviciosArray);

  //     const row = this.tablaRegActividades[this.filSelRegAct];
  //     const i = this.filSelRegAct;
  //     this.filSelRegAct = null;
  //     await this.selTablaRegAct(row, i);

  //     this.modalServicio.hide();
  //     this.crearEquiposAutomatico = false;

  //     if (equiposAuto.length) {
  //       this.toaster.success(
  //         `Servicio creado con ${equiposAuto.length} equipo(s) automático(s)`,
  //         'Éxito',
  //         { positionClass: 'toast-bottom-right', timeOut: 3000 }
  //       );
  //     }
  //     this.mostrar_carga_todo = false;
  //   } catch (error) {
  //     this.mostrar_carga_todo = false;
  //     SwalService.error();
  //     console.log(error);
  //   }
  // }
  async agregarServicio() {
    try {
      if (this.formServicio.invalid) {
        this.formServicio.markAllAsTouched();
        this.toaster.error('Formulario incompleto', 'Error', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
        return;
      }
      this.mostrar_carga_todo = true;
      const filaRegAct = this.tablaRegActividades[this.filSelRegAct];
      const gruposExistentes = this.tablaServicios.filter(ele => ele.index_elemento == 0);
      const elementoMayorIndex = gruposExistentes.length
        ? gruposExistentes.reduce((max, ele) => (ele.index_grupo > max.index_grupo ? ele : max), gruposExistentes[0])
        : null;
      const nuevoIndexGrupo = elementoMayorIndex?.index_grupo ? (elementoMayorIndex.index_grupo + 1) : 1;

      const servicio: servicio = {
        cantidad: null,
        descripcion: this.descripcion_servicio.value,
        id_grupo: filaRegAct.idgrupo,
        fecha_solicitud: null,
        id_registro: filaRegAct.id_registro,
        index_grupo: nuevoIndexGrupo,
        estado: null,
        item: null,
        parcial: 0,
        placa: null,
        precio_unitario: null,
        unidad: null,
        id_equipo: null,
        id_fila: filaRegAct.idfila,
        ind_rep: null,
        index_elemento: 0,
        id_proyecto: this.id_proyecto,
        tipo: null,
        tipo_registro: null,
        nroprov: null,
        tiempo_registrado: 0,
        valorGlobal: null,
        desagregadosCompleto: [],
        total_registrado: 0,
      };

      const equiposAuto: servicio[] = [];
      if (this.crearEquiposAutomatico) {
        const requerimientos = this.reqCompletos.filter(
          ele => Number(ele.idgrupo) === Number(filaRegAct.idgrupo)
        );

        const equiposYaCreados = this.tablaServiciosCompleto.filter(
          ele =>
            Number(ele.id_grupo) === Number(filaRegAct.idgrupo) &&
            Number(ele.id_registro) === Number(filaRegAct.id_registro) &&
            ele.index_elemento !== 0
        );

        let ordenEquipo = 1;

        for (const req of requerimientos) {
          const cantidadRequerida = Number(req.cantidad) || 0;

          const equiposDelMismoReq = equiposYaCreados.filter(
            eq =>
              Number(eq.id_fila) === Number(req.idfila) &&
              Number(eq.ind_rep) === Number(req.indrep)
          );

          const cantidadYaCreada = equiposDelMismoReq.reduce(
            (sum, eq) => sum + (Number(eq.cantidad) || 0),
            0
          );

          const saldo = cantidadRequerida - cantidadYaCreada;

          if (saldo <= 0) {
            console.warn(
              `Requerimiento E-${req.idfila}${req.indrep > 0 ? '-' + req.indrep : ''} ` +
              `sin saldo (${cantidadYaCreada}/${cantidadRequerida}). Se omite.`
            );
            continue;
          }

          const precio = this.obtenerPrecioRequerimiento(req, filaRegAct.nroprov);

          // ✅ HEREDAR EL TIPO del primer equipo ya creado para este requerimiento.
          //    Si no existe ninguno, usar 'H-M' por defecto.
          const tipoHeredado = equiposDelMismoReq.length > 0
            ? equiposDelMismoReq[0].tipo
            : 'H-M';

          // ✅ HEREDAR TAMBIÉN EL TIPO_REGISTRO (ALQUILADO/PROPIO) del primer equipo existente.
          //    Es coherente mantener la misma naturaleza del recurso.
          const tipoRegistroHeredado = equiposDelMismoReq.length > 0
            ? equiposDelMismoReq[0].tipo_registro
            : 'ALQUILADO';

          const equipo: servicio = {
            cantidad: saldo,
            descripcion: req.descripcion,
            id_grupo: filaRegAct.idgrupo,
            fecha_solicitud: null,
            id_registro: filaRegAct.id_registro,
            index_grupo: nuevoIndexGrupo,
            estado: 1,
            item: null,
            parcial: saldo * precio,
            placa: '',
            precio_unitario: precio,
            unidad: req.unidad,
            id_equipo: null,
            id_fila: req.idfila,
            ind_rep: req.indrep,
            index_elemento: ordenEquipo++,
            id_proyecto: this.id_proyecto,
            tipo: tipoHeredado,              // <-- CAMBIO CLAVE
            tipo_registro: tipoRegistroHeredado, // <-- CAMBIO CLAVE
            nroprov: filaRegAct.nroprov,
            tiempo_registrado: 0,
            valorGlobal: null,
            desagregadosCompleto: [],
            total_registrado: 0,
          };

          equiposAuto.push(equipo);
        }

        if (equiposAuto.length === 0) {
          this.toaster.warning(
            'No se puede crear el servicio. Todos los requerimientos de este grupo ya alcanzaron su cantidad máxima.',
            'Tope Alcanzado',
            { positionClass: 'toast-bottom-right', timeOut: 5000 }
          );
          this.mostrar_carga_todo = false;
          return;
        }
      }

      const serviciosArray = [servicio, ...equiposAuto];
      const idsInsertados = await this.equiposServiciosService.guardarEquiposServicio(serviciosArray);

      if (!idsInsertados || !idsInsertados.length) {
        SwalService.error('No se pudieron guardar los servicios');
        this.mostrar_carga_todo = false;
        return;
      }

      serviciosArray.forEach((serv, index) => {
        if (index < idsInsertados.length) {
          serv.id_equipo = idsInsertados[index];
        }
      });

      this.tablaServiciosCompleto = this.tablaServiciosCompleto.concat(serviciosArray);

      const row = this.tablaRegActividades[this.filSelRegAct];
      const i = this.filSelRegAct;
      this.filSelRegAct = null;
      await this.selTablaRegAct(row, i);

      this.modalServicio.hide();
      this.crearEquiposAutomatico = false;

      if (equiposAuto.length) {
        this.toaster.success(
          `Servicio creado con ${equiposAuto.length} equipo(s) automático(s)`,
          'Éxito',
          { positionClass: 'toast-bottom-right', timeOut: 3000 }
        );
      }
      this.mostrar_carga_todo = false;
    } catch (error) {
      this.mostrar_carga_todo = false;
      SwalService.error();
      console.log(error);
    }
  }

  private obtenerPrecioRequerimiento(req: any, nroprov: number): number {
    switch (Number(nroprov)) {
      case 1: return Number(req.preciosol1) || 0;
      case 2: return Number(req.preciosol2) || 0;
      case 3: return Number(req.preciosol3) || 0;
      default: return 0;
    }
  }

  abrirModalServicio() {
    this.formServicio.reset()
    this.crearEquiposAutomatico = false;
    this.modalServicio.show()
  }

  cerrarModalServicio() {
    this.modalServicio.hide()
    this.crearEquiposAutomatico = false;
  }

  cerrarModalEquipo() {
    this.modalEquipo.hide()
    this.equiposSincronizadosGlobal = [];
  }

  abrirModalEquipo(row?: servicio) {
    this.cargarTodosLosSaldos = false;
    this.actualizarEquipos = false;
    this.equipos.clear();
    this.equiposSincronizadosGlobal = [];
    this.fila_requerimiento.reset('');
    this.formEquipo.markAsPristine();
    this.formEquipo.markAsUntouched();
    this.formEquipo.updateValueAndValidity();
    this.tablaEquiposAgregar = [];
    this.idEquiposEliminar = [];

    if (row) {
      this.actualizarEquipos = true;
      const elementosGrupo = this.tablaServicios.filter(
        ele => ele.index_grupo == row.index_grupo && ele.index_elemento !== 0
      );

      for (const requerimiento of elementosGrupo) {
        const fecha_solicitud = requerimiento.fecha_solicitud
          ? requerimiento.fecha_solicitud.split('T')[0]
          : null;

        const form = this.fb.group({
          item: ['E-' + requerimiento.id_fila + (requerimiento.ind_rep > 0 ? '-' + requerimiento.ind_rep : '')],
          descripcion: [requerimiento?.descripcion || '', Validators.required],
          placa: [requerimiento?.placa],
          fecha_solicitud: [fecha_solicitud],
          unidad: [requerimiento.unidad, [Validators.required]],
          cantidad: [requerimiento.cantidad, [Validators.required, Validators.min(0.00001), this.validadorTope]],

          precio_unitario: [requerimiento.precio_unitario, [Validators.required]],
          parcial: [requerimiento.cantidad * requerimiento.precio_unitario],
          estado: [requerimiento?.estado],
          index_grupo: [requerimiento?.index_grupo],
          id_grupo: [requerimiento?.id_grupo],
          id_equipo: [requerimiento?.id_equipo],
          id_registro: [requerimiento.id_registro],
          id_fila: [requerimiento?.id_fila],
          ind_rep: [requerimiento?.ind_rep],
          index_elemento: [requerimiento?.index_elemento],
          id_proyecto: [requerimiento?.id_proyecto],
          tipo_registro: [requerimiento?.tipo_registro],
          tipo: [{
            value: requerimiento?.tipo,
            disabled: requerimiento?.desagregadosCompleto?.length > 0
          }],
          nroprov: [requerimiento?.nroprov],
          desagregadosCompleto: [requerimiento?.desagregadosCompleto],
          tiempo_registrado: [requerimiento?.tiempo_registrado],
          total_registrado: [requerimiento?.total_registrado]
        });

        if (requerimiento?.tipo === 'GLOBAL') {
          form.get('cantidad')?.disable({ emitEvent: false });
          form.get('precio_unitario')?.disable({ emitEvent: false });
        }

        this.escucharCambioTipo(form);
        this.aplicarReglasPorTipo(form, requerimiento.tipo, requerimiento.id_fila, requerimiento.ind_rep, false);

        if (this.itemTieneDesagregados(requerimiento.id_fila, requerimiento.ind_rep)) {
          form.get('tipo')?.disable({ emitEvent: false });
        }
        this.equipos.push(form);
      }
    } else {
      this.actualizarEquipos = false;
    }
    this.revalidarCantidades();

    this.modalEquipo.show();
  }

  abrirModalEstado(row) {
    this.modalEstado.show()
    this.estadoModificado = null
    this.id_equipo_modificar = null
    this.estadoModificado = row.estado?.toString() || '1'
    this.id_equipo_modificar = row.id_equipo
  }

  cerrarModalEstado() {
    this.modalEstado.hide()
  }

  async actualizarEstadoEquipo() {
    try {
      this.mostrar_carga_todo = true
      const obj = {
        id_proyecto: this.id_proyecto,
        id_equipo: this.id_equipo_modificar,
        estado: this.estadoModificado
      }

      const response = await this.equiposServiciosService.actualizarEstadoEquipo(obj)
      if (response && Array.isArray(response) && response.length > 0 && response[0].mensaje === "Registro actualizado correctamente") {

        const nuevoEstado = typeof this.estadoModificado === 'string'
          ? parseInt(this.estadoModificado)
          : this.estadoModificado

        const indexServicios = this.tablaServicios.findIndex(
          item => item.id_equipo === this.id_equipo_modificar
        )

        if (indexServicios !== -1) {
          this.tablaServicios[indexServicios].estado = nuevoEstado
        }

        const indexServiciosCompleto = this.tablaServiciosCompleto.findIndex(
          item => item.id_equipo === this.id_equipo_modificar
        )

        if (indexServiciosCompleto !== -1) {
          this.tablaServiciosCompleto[indexServiciosCompleto].estado = nuevoEstado
        }

        this.toaster.success('Estado actualizado correctamente', 'Éxito')

        this.modalEstado.hide()

        if (this.filSelRegAct !== null && this.tablaRegActividades[this.filSelRegAct]) {
          const row = this.tablaRegActividades[this.filSelRegAct]
          const i = this.filSelRegAct
          await this.selTablaRegAct(row, i)
        }

      } else {
        this.toaster.error(response?.message || 'Error al actualizar el estado', 'Error')
      }
      this.mostrar_carga_todo = false
    } catch (error) {
      console.error('Error al actualizar estado:', error)
      SwalService.error()
    }
  }

  private logInvalidos() {
    const f = this.formEquipo.get('fila_requerimiento');
    if (f?.invalid) console.log('fila_requerimiento', f.errors);
    this.equipos.controls.forEach((g, i) =>
      Object.entries((g as FormGroup).controls).forEach(([k, c]) => {
        if (c.invalid) console.log(`fila ${i} -> ${k}`, c.errors);
      })
    );
  }

  async agregarEquipo() {
    try {

      if (this.formEquipo.invalid || !this.equipos.value?.length) {
        this.formEquipo.markAllAsTouched();
        this.toaster.error(
          'Formulario incompleto o incorrecto',
          'Error',
          {
            closeButton: false,
            positionClass: 'toast-bottom-right',
            timeOut: 4000,
          }
        );
        return;
      }

      this.mostrar_carga_todo = true;
      const filaServicio = this.tablaServicios[this.filSelServ];

      const filtrados = this.tablaServicios.filter(
        ele => ele.index_grupo == filaServicio.index_grupo && ele.index_elemento !== 0
      );
      const filaRegAct = this.tablaRegActividades[this.filSelRegAct];

      let serviciosArray = [];
      let i = filtrados.length + 1;

      for (const element of this.equipos.getRawValue()) {
        const totalRegistradoCalculado = element.tipo === 'GLOBAL'
          ? (element.total_registrado || (element.precio_unitario * element.cantidad))
          : (element.total_registrado || 0);

        const equipo: servicio = {
          cantidad: this.formService.redondeo(element.cantidad, 5),
          descripcion: element.descripcion,
          id_grupo: filaRegAct.idgrupo,
          fecha_solicitud: element.fecha_solicitud,
          id_registro: element.id_registro,
          id_fila: element.id_fila,
          ind_rep: element.ind_rep,
          index_grupo: filaServicio.index_grupo,
          estado: 1,
          item: element.item,
          parcial: element.precio_unitario * element.cantidad,
          placa: element.placa,
          precio_unitario: this.formService.redondeo(element.precio_unitario, 5),
          unidad: element.unidad,
          id_equipo: null,
          index_elemento: i,
          id_proyecto: this.id_proyecto,
          tipo: element.tipo,
          tipo_registro: element.tipo_registro,
          nroprov: element.nroprov || filaRegAct.nroprov || null,

          tiempo_registrado: element.tiempo_registrado ?? 0,
          valorGlobal: element.valorGlobal ?? null,
          desagregadosCompleto: element.desagregadosCompleto ?? [],
          total_registrado: totalRegistradoCalculado
        };

        serviciosArray.push(equipo);
        i++;
      }
      const idsInsertados = await this.equiposServiciosService.guardarEquiposServicio(serviciosArray);
      if (idsInsertados && idsInsertados.length > 0) {
        serviciosArray.forEach((serv, index) => {
          if (index < idsInsertados.length) {
            serv.id_equipo = idsInsertados[index];
          }
        });

        this.tablaServiciosCompleto = this.tablaServiciosCompleto.concat(serviciosArray);
        const row = this.tablaRegActividades[this.filSelRegAct];
        const indexAct = this.filSelRegAct;
        this.filSelRegAct = null;
        await this.selTablaRegAct(row, indexAct);
        this.modalEquipo.hide();
        this.toaster.success('Se guardó correctamente', 'Éxito');
      } else {
        SwalService.error('No se pudieron guardar los servicios');
      }

      this.mostrar_carga_todo = false;
    } catch (error) {
      this.mostrar_carga_todo = false;
      SwalService.error();
      console.error(error);
    }
  }

  calcularParcial(equipo: AbstractControl) {
    const tiempo_registrado = equipo.get('tiempo_registrado')?.value;
    const precioUnitario = equipo.get('precio_unitario')?.value;
    let total_registrado = 0;
    if (tiempo_registrado && precioUnitario && !isNaN(tiempo_registrado) && !isNaN(precioUnitario)) {
      const cantNum = Number(tiempo_registrado);
      const precioNum = Number(precioUnitario);
      total_registrado = Number(this.formService.redondeo(cantNum * precioNum, 5));
    }
    equipo.get('total_registrado')?.setValue(total_registrado, { emitEvent: false });

    // 🔑 Revalidar para que el FormArray no quede inválido
    (equipo as FormGroup).updateValueAndValidity({ onlySelf: false, emitEvent: true });
    this.formEquipo.updateValueAndValidity({ onlySelf: false, emitEvent: true });
  }


  calcularPrecioUnitario(equipo: AbstractControl) {
    const tiempo_registrado = equipo.get('tiempo_registrado')?.value;
    const total_registrado = equipo.get('total_registrado')?.value;
    let precioUnitario = 0;

    if (tiempo_registrado && total_registrado && !isNaN(tiempo_registrado) && !isNaN(total_registrado)) {
      const cantNum = Number(tiempo_registrado);
      const parcialNum = Number(total_registrado);
      precioUnitario = cantNum !== 0 ? Number(this.formService.redondeo((parcialNum / cantNum), 5)) : 0;
    }

    equipo.get('precio_unitario')?.setValue(precioUnitario, { emitEvent: false });

    // 🔑 Revalidar el control y propagar al FormArray padre
    (equipo as FormGroup).updateValueAndValidity({ onlySelf: false, emitEvent: true });
    this.formEquipo.updateValueAndValidity({ onlySelf: false, emitEvent: true });

    // Forzar detección de cambios para reflejar el estado en la vista
    this.cdRef.detectChanges();
  }

  // async actualizarEquiposServicio() {
  //   try {
  //     console.log('this.equipos', this.equipos)
  //     if (this.equipos.invalid) {
  //       this.equipos.markAllAsTouched()
  //       this.toaster.error(
  //         'Formulario incompleto o incorrecto',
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
  //     let elementosActualizar = []
  //     for (const element of this.equipos.getRawValue()) {
  //       const cantidadNum = Number(element.cantidad) || 0;
  //       const precioNum = Number(element.precio_unitario) || 0;

  //       const equipo: servicio = {
  //         cantidad: cantidadNum,
  //         descripcion: element.descripcion,
  //         id_grupo: element.id_grupo,
  //         fecha_solicitud: element.fecha_solicitud,
  //         id_registro: element.id_registro,
  //         id_fila: element.id_fila,
  //         ind_rep: element.ind_rep,
  //         index_grupo: element.index_grupo,
  //         estado: element.estado,
  //         item: element.item,
  //         parcial: precioNum * cantidadNum,
  //         placa: element.placa,
  //         precio_unitario: precioNum,
  //         unidad: element.unidad,
  //         id_equipo: element.id_equipo,
  //         index_elemento: element.index_elemento,
  //         id_proyecto: element.id_proyecto,
  //         tipo: element.tipo,
  //         tipo_registro: element.tipo_registro,
  //         nroprov: element.nroprov,
  //         tiempo_registrado: element.tiempo_registrado,
  //         valorGlobal: element.valorGlobal,
  //         desagregadosCompleto: element.desagregadosCompleto,
  //         total_registrado: element.total_registrado
  //       };
  //       elementosActualizar.push(equipo);
  //     }
  //     const payload = {
  //       elementosActualizar: elementosActualizar,
  //       idsEliminar: this.idEquiposEliminar,
  //       id_proyecto: this.id_proyecto
  //     };
  //     const response = await this.equiposServiciosService.actualizarEliminarEquiposServicio(payload);
  //     if (response && response.success) {
  //       if (this.idEquiposEliminar.length > 0) {
  //         this.tablaServiciosCompleto = this.tablaServiciosCompleto.filter(
  //           item => !this.idEquiposEliminar.includes(item.id_equipo)
  //         );
  //       }

  //       for (const nuevo of elementosActualizar) {
  //         const indexExistente = this.tablaServiciosCompleto.findIndex(
  //           item => item.id_equipo === nuevo.id_equipo && nuevo.id_equipo !== null
  //         );

  //         if (indexExistente !== -1) {
  //           const existente = this.tablaServiciosCompleto[indexExistente];

  //           existente.cantidad = nuevo.cantidad;
  //           existente.descripcion = nuevo.descripcion;
  //           existente.id_grupo = nuevo.id_grupo;
  //           existente.fecha_solicitud = nuevo.fecha_solicitud;
  //           existente.id_registro = nuevo.id_registro;
  //           existente.id_fila = nuevo.id_fila;
  //           existente.ind_rep = nuevo.ind_rep;
  //           existente.index_grupo = nuevo.index_grupo;
  //           existente.estado = nuevo.estado;
  //           existente.item = nuevo.item;
  //           existente.parcial = nuevo.precio_unitario * nuevo.cantidad;
  //           existente.placa = nuevo.placa;
  //           existente.precio_unitario = nuevo.precio_unitario;
  //           existente.unidad = nuevo.unidad;
  //           existente.index_elemento = nuevo.index_elemento;
  //           existente.tipo = nuevo.tipo;
  //           existente.tipo_registro = nuevo.tipo_registro;
  //           existente.nroprov = nuevo.nroprov;
  //           existente.tiempo_registrado = nuevo.tiempo_registrado;
  //           existente.valorGlobal = nuevo.valorGlobal;
  //           existente.total_registrado = nuevo.total_registrado;

  //         }
  //       }

  //       this.tablaServiciosCompleto.sort((a, b) => {
  //         if (a.index_grupo !== b.index_grupo) {
  //           return a.index_grupo - b.index_grupo;
  //         }
  //         return a.index_elemento - b.index_elemento;
  //       });

  //       const row = this.tablaRegActividades[this.filSelRegAct]
  //       const i = this.filSelRegAct
  //       this.filSelRegAct = null
  //       await this.selTablaRegAct(row, i)
  //       await this.calcularTotales()
  //       this.idEquiposEliminar = [];
  //       this.equipos.clear();
  //       this.equiposSincronizadosGlobal = [];
  //       this.modalEquipo.hide();

  //       this.toaster.success(
  //         `Actualizados: ${response.idsActualizados?.length || 0} - Eliminados: ${response.idsEliminados?.length || 0}`,
  //         'Éxito'
  //       );
  //     } else {
  //       this.toaster.error(response.message || 'Error en la operación', 'Error');
  //     }
  //     this.mostrar_carga_todo = false;
  //   } catch (e) {
  //     this.mostrar_carga_todo = false
  //     SwalService.error()
  //     console.log(e)
  //   }
  // }
  async actualizarEquiposServicio() {
    try {
      if (this.equipos.invalid) {
        this.equipos.markAllAsTouched();
        this.toaster.error(
          'Formulario incompleto o incorrecto',
          'Error',
          {
            closeButton: false,
            positionClass: 'toast-bottom-right',
            timeOut: 4000,
          }
        );
        return;
      }

      this.mostrar_carga_todo = true;
      let elementosActualizar: servicio[] = [];

      // ── 1. Filas visibles del modal ─────────────────────────────────
      for (const element of this.equipos.getRawValue()) {
        const cantidadNum = Number(element.cantidad) || 0;
        const precioNum = Number(element.precio_unitario) || 0;

        const equipo: servicio = {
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
          placa: element.placa,
          precio_unitario: precioNum,
          unidad: element.unidad,
          id_equipo: element.id_equipo,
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

      // ── 2. Equipos de OTROS servicios alterados por sincronización de tipo ──
      for (const eq of this.equiposSincronizadosGlobal) {
        const idEquipo = eq.id_equipo;
        if (!idEquipo) continue; // aún no persistido → no se actualiza por este endpoint
        if (elementosActualizar.some(e => e.id_equipo === idEquipo)) continue; // ya incluido

        const cantidadNum = Number(eq.cantidad) || 0;
        const precioNum = Number(eq.precio_unitario) || 0;

        elementosActualizar.push({
          cantidad: cantidadNum,
          descripcion: eq.descripcion,
          id_grupo: eq.id_grupo,
          fecha_solicitud: eq.fecha_solicitud,
          id_registro: eq.id_registro,
          id_fila: eq.id_fila,
          ind_rep: eq.ind_rep,
          index_grupo: eq.index_grupo,
          estado: eq.estado,
          item: eq.item,
          parcial: precioNum * cantidadNum,
          placa: eq.placa,
          precio_unitario: precioNum,
          unidad: eq.unidad,
          id_equipo: idEquipo,
          index_elemento: eq.index_elemento,
          id_proyecto: eq.id_proyecto,
          tipo: eq.tipo, // 👈 nuevo tipo sincronizado
          tipo_registro: eq.tipo_registro,
          nroprov: eq.nroprov,
          tiempo_registrado: eq.tiempo_registrado,
          valorGlobal: eq.valorGlobal,
          desagregadosCompleto: eq.desagregadosCompleto,
          total_registrado: eq.total_registrado
        });
      }
      const payload = {
        elementosActualizar,
        idsEliminar: this.idEquiposEliminar,
        id_proyecto: this.id_proyecto
      };
      const response = await this.equiposServiciosService.actualizarEliminarEquiposServicio(payload);

      if (response && response.success) {
        if (this.idEquiposEliminar.length > 0) {
          this.tablaServiciosCompleto = this.tablaServiciosCompleto.filter(
            item => !this.idEquiposEliminar.includes(item.id_equipo)
          );
        }

        // Reflejar los cambios en tablaServiciosCompleto (incluye hermanos globales)
        for (const nuevo of elementosActualizar) {
          if (nuevo.id_equipo === null) continue;

          const indexExistente = this.tablaServiciosCompleto.findIndex(
            item => item.id_equipo === nuevo.id_equipo
          );

          if (indexExistente !== -1) {
            const existente = this.tablaServiciosCompleto[indexExistente];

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
            existente.placa = nuevo.placa;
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

        this.tablaServiciosCompleto.sort((a, b) => {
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
        this.idEquiposEliminar = [];
        this.equipos.clear();
        this.equiposSincronizadosGlobal = [];
        this.modalEquipo.hide();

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
    const novalido = this.tablaServicios.find(ele => ele.index_grupo == row.index_grupo && ele.desagregadosCompleto.length)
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
      const idsEquipoEliminados = [];
      const indicesPrimeros = [];
      this.tablaServiciosCompleto.forEach((item, index) => {
        if (item.id_registro === row.id_registro && item.index_grupo === row.index_grupo && item.id_grupo == row.id_grupo) {
          indicesPrimeros.push(index);
          idsEquipoEliminados.push(item.id_equipo);
        }
      });

      try {
        const payload = {
          elementosActualizar: [],
          idsEliminar: idsEquipoEliminados,
          id_proyecto: this.id_proyecto
        };
        const response = await this.equiposServiciosService.actualizarEliminarEquiposServicio(payload);
        if (response && response.success) {
          this.tablaServiciosCompleto = this.tablaServiciosCompleto.filter(item => {
            return !(item.id_registro === row.id_registro && item.index_grupo === row.index_grupo && item.id_grupo == row.id_grupo);
          });

          if (this.tablaServicios) {
            this.tablaServicios = this.tablaServicios.filter(item =>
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

  requerimientoEsGlobal(idFila: any, indexIgnorarModal: number = -1): boolean {
    if (!idFila) return false;
    const act = this.actividadActiva;

    const existeEnTabla = this.tablaServiciosCompleto.some(item =>
      Number(item.id_grupo) === Number(act?.idgrupo) &&
      Number(item.id_registro) === Number(this.id_registro) &&
      Number(item.id_fila) === Number(idFila) &&
      item.tipo === 'GLOBAL'
    );
    if (existeEnTabla) return true;

    return this.equipos.controls.some((ctrl, index) => {
      if (index === indexIgnorarModal) return false;
      const val = ctrl.value;
      return Number(val.id_fila) === Number(idFila) && val.tipo === 'GLOBAL';
    });
  }

  calcularTotales() {
    for (const element of this.tablaRequerimientos) {
      const filtrados = this.tablaServicios.filter((ele: servicio) =>
        Number(ele.id_registro) === Number(element.id_registro) &&
        Number(ele.ind_rep) === Number(element.indrep) &&
        Number(ele.id_grupo) === Number(element.idgrupo) &&
        Number(ele.id_fila) === Number(element.idfila)
      );
      if (filtrados.length === 0) continue;

      const primerServicio = filtrados[0];
      const tienenMismoTipo = filtrados.every(s => s.tipo === primerServicio?.tipo);
      const tienenMismoPrecio = filtrados.every(s => Number(s.precio_unitario) === Number(primerServicio?.precio_unitario));
      const sonHomogeneos = tienenMismoTipo && tienenMismoPrecio;

      const sumaTotalTiempo = filtrados.reduce((acc, item) => acc + (Number(item.tiempo_registrado) || 0), 0);
      const sumaTotalRegistrado = filtrados.reduce((sum, ele) =>
        sum + ((ele.tiempo_registrado !== 0 && ele.precio_unitario !== 0) ? (Number(ele.total_registrado) || 0) : 0), 0);

      element.parcial_usada = sumaTotalRegistrado;

      if (sonHomogeneos) {
        element.cantidad_usada = sumaTotalTiempo;
        element.precio_usada = primerServicio.precio_unitario;
      } else {
        element.cantidad_usada = sumaTotalTiempo;
        element.precio_usada = null;
      }

      element.saldo = (Number(element.parcial) || 0) - (Number(element.parcial_usada) || 0);
    }


    let acumuladoGrupo = 0;
    let acumuladoTotal = 0;

    for (let i = this.tablaServicios.length - 1; i >= 0; i--) {
      const element = this.tablaServicios[i];
      if (element.index_grupo === 0) {
        element.parcial = acumuladoGrupo;
        acumuladoTotal += acumuladoGrupo;
        acumuladoGrupo = 0;
      } else {
        acumuladoGrupo += Number(element.parcial) || 0;
      }
    }
  }

  async seleccionCelda(i: number, j: number) {
    if (this.evitandoDobleEjecucion) {
      return;
    }

    const filaActual = this.tablaPlanilla[i];
    if (!filaActual) return;

    const tipoFila = filaActual.tipo;

    // Para GLOBAL y MES la selección es a nivel de fila, no de celda diaria
    // (lo maneja seleccionFilaPlanrow)
    if (tipoFila === 'GLOBAL' || tipoFila === 'MES') {
      return;
    }

    // Misma celda: solo aseguramos la fila seleccionada
    if (this.celdaSel[0] === i && this.celdaSel[1] === j) {
      this.selFilPlan = i;
      return;
    }

    // ── GUARDAR PRIMERO, con selFilPlan y celdaSel TODAVÍA apuntando a la celda anterior ──
    if (this.equipoEditado) {
      const ok = await this.autoGuardarSiHayCambios();
      if (!ok) return;   // se queda en la celda anterior con el aviso visible
    }

    // ── Recién ahora cambiamos de celda ──
    this.selFilPlan = i;
    this.tipoSeleccionado = tipoFila;
    this.buscando = true;
    this.celdaSel = [i, j];

    this.limpiarFormularioDetalle();

    if (tipoFila === 'DIA') {
      this.horas_dia.disable({ emitEvent: false });
    } else {
      this.horas_dia.enable({ emitEvent: false });
    }

    this.tiempos.clear({ emitEvent: false });

    this.coste_unitario.setValue(filaActual.precio_unitario, { emitEvent: false });
    this.unidad.setValue(filaActual.unidad, { emitEvent: false });
    this.tiempo_programado.setValue(filaActual.cantidad, { emitEvent: false });

    const dataDiaEquipo = filaActual.planilla?.[j];

    // ── Cargar data si existe ──────────────────────────────────────
    if (dataDiaEquipo) {
      if (dataDiaEquipo.horas_detalle) {
        this.id_desagregado.setValue(dataDiaEquipo.id_desagregado, { emitEvent: false });
        const filas = dataDiaEquipo.horas_detalle.split('/');
        const regActividadesArr = (dataDiaEquipo.reg_actividades || '').split('/');

        filas.forEach((fila: string, index: number) => {
          const [valor1, valor2, valor3, valor4] = fila.split('|');
          const idRegActividadFila = regActividadesArr[index] || '';

          const grupoControles = this.fb.group({
            inicio: [valor1 || '', Validators.required],
            fin: [valor2 || '', Validators.required],
            tiempo: [valor3 || 0],
            idPartida: [valor4 || ''],
            idRegActividad: [idRegActividadFila]
          }, {
            validators: [this.validarFila.bind(this)]
          });

          this.tiempos.push(grupoControles);
        });
      }

      this.horas_dia.setValue(Number(dataDiaEquipo?.horas_dia) || 0, { emitEvent: false });
      this.minutos_dia.setValue(Number(dataDiaEquipo?.minutos_dia) || 0, { emitEvent: false });
      this.coste_dia.setValue(Number(dataDiaEquipo?.costo_dia) || 0, { emitEvent: false });
      this.observaciones.setValue(
        typeof dataDiaEquipo?.observaciones === 'object'
          ? (dataDiaEquipo?.observaciones?.texto || dataDiaEquipo?.observaciones?.descripcion || dataDiaEquipo?.observaciones?.valor || '')
          : String(dataDiaEquipo?.observaciones || ''),
        { emitEvent: false }
      );
    }

    // ── Recalcular SIEMPRE tiempo_utilizado y saldo_utilizar ──────
    this.refrescarUtilizadoYSaldo(filaActual);

    // ── Habilitar observaciones solo si hay tiempos ────────────────
    if (this.tiempos.length > 0) {
      this.observaciones.enable({ emitEvent: false });
    }

    this.equipoEditado = false;
    this.buscando = false;
  }

  async eliminarTiempo(index: number) {
    const fg = this.tiempos.at(index) as FormGroup;
    const idRegExistente = fg.get('idRegActividad')?.value;

    const otrasFilasConMismoRegistro = this.tiempos.controls.filter((control, i) => {
      if (i === index) return false;
      const otroId = (control as FormGroup).get('idRegActividad')?.value;
      return idRegExistente && String(otroId || '') === String(idRegExistente);
    }).length;

    if (idRegExistente && otrasFilasConMismoRegistro === 0) {
      const fila = this.tablaPlanilla[this.selFilPlan];
      let targetIndex = this.selFilPlan;
      let diaSeleccionado = null;

      if (fila.tipo === 'H-M' || fila.tipo === 'DIA') {
        targetIndex = this.celdaSel[0];
        diaSeleccionado = this.calendarioFiltrado?.dias?.[this.celdaSel[1]];
      } else if (fila.tipo === 'MES') {
        diaSeleccionado = this.calendarioFiltrado?.dias?.[0];
      }

      const targetRow = this.tablaPlanilla[targetIndex];
      const fechaPayload = fila.tipo === 'GLOBAL'
        ? this.formDesagregado.get('fechaRegistroGlobal')?.value
        : diaSeleccionado?.fecha;
      const idDesagregado = this.id_desagregado.value;

      try {
        this.mostrar_carga_todo = true;
        await this.equiposServiciosService.guardarMovimientoSaldo({
          accion: 'ELIMINAR',
          id_reg: Number(idRegExistente),
          indice: 0,
          tipo: 2,
          fecha: fechaPayload,
          monto_registro: 0,
          id_equipo: targetRow.id_equipo,
          id_desagregado: idDesagregado || 0,
          id_proyecto: this.id_proyecto
        });
      } catch (error) {
        console.error('Error al eliminar registro de actividad vinculado:', error);
        SwalService.error();
        this.mostrar_carga_todo = false;
        return;
      }
      this.mostrar_carga_todo = false;
    }

    this.tiempos.removeAt(index);

    // Revalidar todas las filas restantes tras eliminar
    this.tiempos.controls.forEach((control) => {
      control.updateValueAndValidity({ emitEvent: false });
    });
    this.tiempos.controls.forEach((control) => {
      const fg = control as FormGroup;
      const inicioVal = fg.get('inicio')?.value;
      const finVal = fg.get('fin')?.value;
      if (!inicioVal || !finVal) return;

      if (fg.errors?.['inicioMayor'] || fg.errors?.['solapamiento']) {
        fg.get('tiempo')?.setValue(0, { emitEvent: false });
      } else {
        const [hI, mI] = inicioVal.split(':').map(Number);
        const [hF, mF] = finVal.split(':').map(Number);
        const total = (hF * 60 + mF) - (hI * 60 + mI);
        fg.get('tiempo')?.setValue(total > 0 ? total : 0, { emitEvent: false });
      }
    });

    this.actualizarTiempoUtilizado();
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
    this.equipoEditado = true;
  }

  calcularTiempo(index: number) {
    if (this.tipoSeleccionado === 'MES' || this.tipoSeleccionado === 'GLOBAL') {
      this.finalizarCalculoTiempo();
      return;
    }

    this.tiempos.controls.forEach((control) => {
      control.updateValueAndValidity({ emitEvent: false });
    });

    this.tiempos.controls.forEach((control) => {
      const fg = control as FormGroup;
      const inicioVal = fg.get('inicio')?.value;
      const finVal = fg.get('fin')?.value;

      if (!inicioVal || !finVal) {
        fg.get('tiempo')?.setValue(0, { emitEvent: false });
        return;
      }

      if (fg.errors?.['inicioMayor'] || fg.errors?.['solapamiento']) {
        fg.get('tiempo')?.setValue(0, { emitEvent: false });
        fg.get('inicio')?.markAsTouched();
        fg.get('fin')?.markAsTouched();
      } else {
        const [hI, mI] = inicioVal.split(':').map(Number);
        const [hF, mF] = finVal.split(':').map(Number);
        const total = (hF * 60 + mF) - (hI * 60 + mI);
        fg.get('tiempo')?.setValue(total > 0 ? total : 0, { emitEvent: false });
      }
    });

    this.finalizarCalculoTiempo();
  }

  private finalizarCalculoTiempo(): void {
    if (this.tiempos.value.length) {
      this.actualizarTiempoUtilizado();
    } else {
      this.calcularSaldo();
    }
    this.cdRef.detectChanges();
  }


  actualizarTiempoUtilizado(cambio = true) {
    let totalMinutos = 0;
    let filasConTiempo = 0;

    this.tiempos.controls.forEach(control => {
      const fg = control as UntypedFormGroup;
      const minutos = Number(fg.get('tiempo')?.value) || 0;
      if (minutos > 0) {
        totalMinutos += minutos;
        filasConTiempo++;
      }
    });

    const esHM = this.tipoSeleccionado === 'H-M';
    const filaActual = this.tablaPlanilla[this.selFilPlan];

    if (esHM) {
      // H-M: total de minutos / 60
      totalMinutos = Number(totalMinutos.toFixed(5));
      this.minutos_dia.setValue(totalMinutos);
      this.horas_dia.setValue(Number((totalMinutos / 60).toFixed(5)));
    } else {
      // DIA / MES / GLOBAL: 1 SOLO si hay al menos una fila con tiempo > 0
      if (filasConTiempo > 0) {
        this.minutos_dia.setValue(60);
        this.horas_dia.setValue(1);
      } else {
        this.minutos_dia.setValue(0);
        this.horas_dia.setValue(0);
      }
    }

    // Seguridad extra: si el tipo es GLOBAL no forzar 0 por el check anterior
    if (filaActual?.tipo !== 'GLOBAL' && filasConTiempo === 0) {
      this.horas_dia.setValue(0);
      this.minutos_dia.setValue(0);
    }

    this.calcularSaldo();

    if (cambio) {
      this.equipoEditado = true;
    }
  }

  onBlurHoras(event: Event) {
    const antes = this.horas_dia.value;
    this.onBlurEditable(this.horas_dia, event);
    if (this.horas_dia.value !== antes) {
      this.cambioHorasDia();   // recalcula minutos_dia, coste_dia, saldo y marca equipoEditado
    }
  }

  calcularSaldo(): void {
    const filaActual = this.tablaPlanilla[this.selFilPlan];
    if (!filaActual) return;

    const esPeriodico = filaActual.tipo === 'GLOBAL' || filaActual.tipo === 'MES';

    // ── Coste del día ──
    let minutosProg = 0;
    const progValue = this.horas_dia.value;

    if (progValue) {
      if (typeof progValue === 'string' && progValue.includes(':')) {
        const [horas, minutos] = progValue.split(':').map(Number);
        minutosProg = horas * 60 + (minutos || 0);
      } else {
        minutosProg = Math.round(parseFloat(progValue.toString()) * 60);
      }
    }

    const costeUnitario = Number(this.coste_unitario.value) || 0;
    const horasTrabajadas = minutosProg / 60;
    const costeDia = horasTrabajadas * costeUnitario;
    this.coste_dia.setValue(Math.round(costeDia * 100) / 100, { emitEvent: false });

    // ── Tiempo utilizado y saldo (en vivo: lo que editas + lo ya guardado) ──
    this.refrescarUtilizadoYSaldo(filaActual);

    // ── GLOBAL y MES: TOTAL HM = cantidad requerida (tope) ──
    if (esPeriodico) {
      filaActual.total_hm = Number(filaActual.cantidad) || 0;
      this.tablaPlanilla = [...this.tablaPlanilla];
      return;
    }

    // ── H-M y DIA ──
    if (Array.isArray(filaActual.planilla)) {
      const totalHorasPlanilla = filaActual.planilla.reduce(
        (acc: number, ele: any) => acc + (Number(ele?.horas_dia) || 0),
        0
      );
      filaActual.total_hm = totalHorasPlanilla;
      filaActual.parcial = totalHorasPlanilla * (Number(filaActual.precio_unitario) || 0);
      this.tablaPlanilla = [...this.tablaPlanilla];
    }
  }

  async guardarActualizarCambiosDesagregado(cambio = false): Promise<boolean> {

    if (!this.equipoEditado) {
      if (!cambio) {
        this.toaster.info('Ningún cambio realizado', '', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
      }
      return true;
    }

    try {
      // ── Validación de los tiempos ─────────────────────────────────────
      if (this.tiempos.invalid) {
        this.tiempos.markAllAsTouched();

        const hayInicioMayor = this.tiempos.controls.some(c => c.errors?.['inicioMayor']);
        const haySolapamiento = this.tiempos.controls.some(c => c.errors?.['solapamiento']);

        let mensaje = 'Datos horas laborados incorrectos';
        if (hayInicioMayor) {
          mensaje = 'La hora fin debe ser mayor a la hora inicio en algún registro.';
        } else if (haySolapamiento) {
          mensaje = 'Existen horarios que se solapan entre sí. Corrija antes de continuar.';
        }

        this.toaster.error(mensaje, 'Error', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
        return false;
      }

      const fila = this.tablaPlanilla[this.selFilPlan];
      if (!fila) return true;

      const data = this.formDesagregado.getRawValue();
      const esGlobal = fila.tipo === 'GLOBAL';
      let exito = true;

      // ── GLOBAL: fecha asignada obligatoria ────────────────────────────
      if (esGlobal && !data.fechaRegistroGlobal) {
        this.toaster.warning('La fecha asignada es obligatoria para el tipo GLOBAL', 'Advertencia', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
        return false;
      }

      // ── GLOBAL: fecha dentro del proyecto y dentro de algún periodo ───
      if (esGlobal) {
        const errFecha = this.errorFechaAsignada;
        if (errFecha) {
          this.toaster.warning(errFecha, 'Advertencia', {
            closeButton: false,
            positionClass: 'toast-bottom-right',
            timeOut: 4000,
          });
          return false;
        }
      }

      this.mostrar_carga_todo = true;

      const horasDetalleArray = this.tiempos.value.map(
        (ele: any) => `${ele.inicio || ele.fechaInicio || ''}|${ele.fin || ele.fechaFin || ''}|${ele.tiempo || ''}|${ele.idPartida ?? ''}`
      );
      const horasDetalle = horasDetalleArray.join('/');

      let diaSeleccionado = null;
      let targetIndex = this.selFilPlan;

      if (fila.tipo === 'H-M' || fila.tipo === 'DIA') {
        targetIndex = this.celdaSel[0];
        diaSeleccionado = this.calendarioFiltrado?.dias?.[this.celdaSel[1]];
      } else if (fila.tipo === 'MES') {
        diaSeleccionado = this.calendarioFiltrado?.dias?.[0];
      }

      const targetRow = this.tablaPlanilla[targetIndex];
      const fechaPayload = esGlobal ? data.fechaRegistroGlobal : diaSeleccionado?.fecha;

      if (!fechaPayload || !targetRow) {
        this.mostrar_carga_todo = false;
        this.toaster.warning('No se pudo determinar la fecha del registro. Seleccione nuevamente la celda.', 'Advertencia', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
        return false;
      }

      // ── Resolver el id: el del formulario o el registro que ya existe (equipo + fecha) ──
      const lista = targetRow.desagregadosCompleto || [];
      const existente = this.buscarDesagregadoExistente(targetRow, fechaPayload);
      const idDesagregado = data.id_desagregado || existente?.id_desagregado || null;

      // GLOBAL: la fecha es editable; no puede caer en una fecha ocupada por otro registro del equipo
      if (esGlobal && idDesagregado) {
        const fIso = this.fechaIso(fechaPayload);
        const choque = lista.some((d: any) =>
          this.fechaIso(d.fecha) === fIso && String(d.id_desagregado) !== String(idDesagregado));

        if (choque) {
          this.mostrar_carga_todo = false;
          this.toaster.error('Este equipo ya tiene un registro en esa fecha', 'Error', {
            closeButton: false,
            positionClass: 'toast-bottom-right',
            timeOut: 4000,
          });
          return false;
        }
      }

      // Formulario alineado con el registro real (evita contarlo dos veces en el utilizado)
      if (idDesagregado && !data.id_desagregado) {
        this.id_desagregado.setValue(idDesagregado, { emitEvent: false });
      }

      const tieneContenidoGuardable = Boolean(horasDetalle || data.horas_dia || esGlobal);

      if (tieneContenidoGuardable) {

        // ══════════════════════════════════════════════════════════════
        // ACTUALIZAR
        // ══════════════════════════════════════════════════════════════
        if (idDesagregado) {
          const obj: any = {
            id_desagregado: idDesagregado,
            id_proyecto: this.id_proyecto,
            id_equipo: targetRow.id_equipo,
            fecha: fechaPayload,
            id_proveedor: null,
            horas_dia: data.horas_dia,
            minutos_dia: data.minutos_dia,
            costo_dia: data.coste_dia,
            horas_detalle: horasDetalle,
            observaciones: data.observaciones ?? '',
          };
          const regActividades = await this.sincronizarRegistrosActividades(
            idDesagregado,
            targetRow,
            fechaPayload
          );
          obj.reg_actividades = regActividades;

          const resp = await this.equiposServiciosService.actualizarDesagregadoEquipo(obj);

          if (String(resp?.[0]?.mensaje) === '1') {
            const rowClonada = { ...targetRow };

            const arrayCompleto = [...(rowClonada.desagregadosCompleto || [])];
            const indice = arrayCompleto.findIndex(
              ele => String(ele.id_desagregado) === String(obj.id_desagregado)
            );

            const objetoActualizado = {
              ...obj,
              fechaRegistroGlobal: data.fechaRegistroGlobal,
              costo_dia: Number(data.coste_dia) || 0,
              horas_dia: Number(data.horas_dia) || 0
            };

            if (indice !== -1) {
              arrayCompleto[indice] = objetoActualizado;
            } else {
              arrayCompleto.push(objetoActualizado);
            }
            rowClonada.desagregadosCompleto = arrayCompleto;

            if (fila.tipo === 'H-M' || fila.tipo === 'DIA') {
              const planillaCopy = [...(rowClonada.planilla || [])];
              planillaCopy[this.celdaSel[1]] = { ...objetoActualizado };
              rowClonada.planilla = planillaCopy;

            } else if (fila.tipo === 'MES') {
              rowClonada.valorMensual = { ...objetoActualizado };
              const arrayMes = await this.evaluarGlobalMes(obj.horas_detalle, 'MES');
              rowClonada.arrayMes = arrayMes;

              const total = arrayMes.reduce((acc: number, ele: any) => acc + (Number(ele) || 0), 0);
              rowClonada.total_hm = Number(rowClonada.cantidad) || 0;      // tope = cantidad requerida
              rowClonada.parcial = total * (Number(rowClonada.precio_unitario) || 0);

            } else {
              rowClonada.valorGlobal = {
                ...objetoActualizado,
                fechaRegistroGlobal: data.fechaRegistroGlobal,
              };

              const totalDias = this.calendarioFiltrado?.dias?.length || 0;
              const arrayMesGlobal = new Array(totalDias).fill(0);

              rowClonada.desagregadosCompleto.forEach((item: any) => {
                if (item.horas_detalle && item.horas_detalle.trim() !== '') {
                  const rangos = item.horas_detalle.split('/');

                  rangos.forEach((rangoStr: string) => {
                    const partes = rangoStr.split('|');
                    if (partes.length >= 2 && partes[0] && partes[1]) {
                      const fInicio = new Date(partes[0] + 'T00:00:00');
                      const fFin = new Date(partes[1] + 'T00:00:00');

                      this.calendarioFiltrado?.dias?.forEach((diaCal: any, idxDia: number) => {
                        const fDiaCal = new Date(diaCal.fecha.split('T')[0] + 'T00:00:00');

                        if (fDiaCal >= fInicio && fDiaCal <= fFin) {
                          arrayMesGlobal[idxDia] = 1;
                        }
                      });
                    }
                  });
                } else {
                  const fechaItemStr = (item.fechaRegistroGlobal || item.fecha || '').split('T')[0];
                  const idxDia = this.calendarioFiltrado?.dias?.findIndex(
                    (d: any) => (d.fecha || '').split('T')[0] === fechaItemStr
                  );

                  if (idxDia !== -1 && idxDia !== undefined && (Number(item.costo_dia) > 0 || Number(item.horas_dia) > 0)) {
                    arrayMesGlobal[idxDia] = 1;
                  }
                }
              });

              rowClonada.arrayMes = arrayMesGlobal;
            }

            this.tablaPlanilla[targetIndex] = rowClonada;

            if (!esGlobal && horasDetalle) {
              this.actualizarTiempoUtilizado(false);
            } else {
              this.calcularSaldo();
            }

            this.notificarExito();

          } else if (String(resp?.[0]?.mensaje) === '2') {
            this.toaster.error('Este equipo ya tiene un registro en esa fecha', 'Error', {
              closeButton: false,
              positionClass: 'toast-bottom-right',
              timeOut: 4000,
            });
            exito = false;
          } else {
            SwalService.error();
            exito = false;
          }

          // ══════════════════════════════════════════════════════════════
          // CREAR
          // ══════════════════════════════════════════════════════════════
        } else {

          const obj: any = {
            id_proyecto: this.id_proyecto,
            id_equipo: targetRow.id_equipo,
            fecha: fechaPayload,
            id_proveedor: null,
            horas_dia: data.horas_dia,
            minutos_dia: data.minutos_dia,
            costo_dia: data.coste_dia,
            horas_detalle: horasDetalle,
            observaciones: data.observaciones ?? '',
          };

          const resp = await this.equiposServiciosService.guardarDesagregadoEquipo(obj);

          if (resp?.[0]?.id_desagregado) {
            const idDesagregadoNuevo = resp[0].id_desagregado;

            const regActividades = await this.sincronizarRegistrosActividades(
              idDesagregadoNuevo,
              targetRow,
              fechaPayload
            );

            await this.equiposServiciosService.actualizarDesagregadoEquipo({
              id_desagregado: idDesagregadoNuevo,
              id_proyecto: this.id_proyecto,
              id_equipo: targetRow.id_equipo,
              fecha: fechaPayload,
              id_proveedor: null,
              horas_dia: obj.horas_dia,
              minutos_dia: obj.minutos_dia,
              costo_dia: obj.costo_dia,
              horas_detalle: obj.horas_detalle,
              observaciones: obj.observaciones,
              reg_actividades: regActividades
            });

            const nuevoObj = {
              ...obj,
              id_desagregado: idDesagregadoNuevo,
              reg_actividades: regActividades,
              fechaRegistroGlobal: data.fechaRegistroGlobal,
              costo_dia: Number(data.coste_dia) || 0,
              horas_dia: Number(data.horas_dia) || 0
            };
            const rowClonada = { ...targetRow };

            const tipoFilaTarget = targetRow.tipo || fila.tipo;

            // fijar el id ANTES de recalcular, para no contar dos veces el registro
            this.id_desagregado.setValue(idDesagregadoNuevo, { emitEvent: false });

            if (tipoFilaTarget === 'H-M' || tipoFilaTarget === 'DIA') {
              const planillaCopy = [...(rowClonada.planilla || [])];
              planillaCopy[this.celdaSel[1]] = { ...nuevoObj };
              rowClonada.planilla = planillaCopy;
              rowClonada.desagregadosCompleto = this.upsertDesagregado(
                rowClonada.desagregadosCompleto, { ...nuevoObj }
              );

              this.tablaPlanilla[targetIndex] = rowClonada;

              if (horasDetalle) {
                this.actualizarTiempoUtilizado(false);
              } else {
                this.calcularSaldo();
              }

            } else if (tipoFilaTarget === 'MES') {
              rowClonada.valorMensual = { ...nuevoObj };
              const arrayMes = await this.evaluarGlobalMes(nuevoObj.horas_detalle, 'MES');
              rowClonada.arrayMes = arrayMes;

              const total = arrayMes.reduce((acc: number, ele: any) => acc + (Number(ele) || 0), 0);
              rowClonada.total_hm = Number(rowClonada.cantidad) || 0;      // tope = cantidad requerida
              rowClonada.parcial = total * (Number(rowClonada.precio_unitario) || 0);
              rowClonada.desagregadosCompleto = this.upsertDesagregado(
                rowClonada.desagregadosCompleto, { ...nuevoObj }
              );

              this.tablaPlanilla[targetIndex] = rowClonada;
              this.calcularSaldo();

            } else {
              rowClonada.valorGlobal = { ...nuevoObj };

              const totalDias = this.calendarioFiltrado?.dias?.length || 0;
              const arrayMesGlobal = new Array(totalDias).fill(0);

              rowClonada.desagregadosCompleto = this.upsertDesagregado(
                rowClonada.desagregadosCompleto, { ...nuevoObj }
              );

              rowClonada.desagregadosCompleto.forEach((item: any) => {
                if (item.horas_detalle && item.horas_detalle.trim() !== '') {
                  const rangos = item.horas_detalle.split('/');
                  rangos.forEach((rangoStr: string) => {
                    const partes = rangoStr.split('|');
                    if (partes.length >= 2 && partes[0] && partes[1]) {
                      const fInicio = new Date(partes[0] + 'T00:00:00');
                      const fFin = new Date(partes[1] + 'T00:00:00');

                      this.calendarioFiltrado?.dias?.forEach((diaCal: any, idxDia: number) => {
                        const fDiaCal = new Date(diaCal.fecha.split('T')[0] + 'T00:00:00');
                        if (fDiaCal >= fInicio && fDiaCal <= fFin) {
                          arrayMesGlobal[idxDia] = 1;
                        }
                      });
                    }
                  });
                } else {
                  const fechaItemStr = (item.fechaRegistroGlobal || item.fecha || '').split('T')[0];
                  const idxDia = this.calendarioFiltrado?.dias?.findIndex(
                    (d: any) => (d.fecha || '').split('T')[0] === fechaItemStr
                  );

                  if (idxDia !== -1 && idxDia !== undefined && (Number(item.costo_dia) > 0 || Number(item.horas_dia) > 0)) {
                    arrayMesGlobal[idxDia] = Number(item.costo_dia) || Number(item.horas_dia) || 1;
                  }
                }
              });

              rowClonada.arrayMes = arrayMesGlobal;
              this.tablaPlanilla[targetIndex] = rowClonada;
              this.calcularSaldo();
            }

            this.notificarExito();
          } else {
            SwalService.error();
            exito = false;
          }
        }

        // ════════════════════════════════════════════════════════════════
        // ELIMINAR (no hay contenido guardable)
        // ════════════════════════════════════════════════════════════════
      } else {

        if (!idDesagregado) {
          // No hay nada guardado ni nada que guardar: se limpia la marca y se continúa
          this.mostrar_carga_todo = false;
          this.equipoEditado = false;
          return true;
        }

        await this.eliminarTodosRegistrosActividades(idDesagregado, targetRow, fechaPayload);

        const resp = await this.equiposServiciosService.eliminarDesagregadoEquipo({
          id_desagregado: idDesagregado,
        });

        if (String(resp?.[0]?.mensaje) === '1') {
          this.tiempos.clear({ emitEvent: false });
          const rowClonada = { ...targetRow };

          // en todos los tipos se quita solo el registro eliminado
          rowClonada.desagregadosCompleto = (rowClonada.desagregadosCompleto || []).filter(
            (item: any) => String(item.id_desagregado) !== String(idDesagregado)
          );

          if (fila.tipo === 'H-M' || fila.tipo === 'DIA') {
            const planillaCopy = [...(rowClonada.planilla || [])];
            planillaCopy[this.celdaSel[1]] = null;
            rowClonada.planilla = planillaCopy;

          } else if (fila.tipo === 'MES') {
            rowClonada.valorMensual = null;
            rowClonada.valorGlobal = null;

            const arrayMes = await this.evaluarGlobalMes('', 'MES');
            rowClonada.arrayMes = arrayMes;

            const total = arrayMes.reduce((acc: number, ele: any) => acc + (Number(ele) || 0), 0);
            rowClonada.total_hm = Number(rowClonada.cantidad) || 0;        // tope = cantidad requerida
            rowClonada.parcial = total * (Number(rowClonada.precio_unitario) || 0);

          } else {
            rowClonada.valorMensual = null;
            rowClonada.valorGlobal = null;

            const totalDias = this.calendarioFiltrado?.dias?.length || 0;
            rowClonada.arrayMes = new Array(totalDias).fill(0);
          }

          this.tablaPlanilla[targetIndex] = rowClonada;

          // limpiar formulario
          this.id_desagregado.setValue('', { emitEvent: false });
          this.minutos_dia.setValue('', { emitEvent: false });
          this.horas_dia.setValue('', { emitEvent: false });
          this.observaciones.setValue('', { emitEvent: false });
          this.coste_dia.setValue('', { emitEvent: false });
          this.fechaRegistroGlobal.setValue('', { emitEvent: false });

          // utilizado, saldo y totales de la fila con el cálculo unificado
          this.calcularSaldo();

          this.notificarExito();
        } else {
          SwalService.error();
          exito = false;
        }
      }

      this.tablaPlanilla = [...this.tablaPlanilla];
      this.mostrar_carga_todo = false;
      return exito;
    } catch (error) {
      this.mostrar_carga_todo = false;
      console.error('Error en guardarActualizarCambiosDesagregado:', error);
      SwalService.error();
      return false;
    }
  }


  private notificarExito(): void {
    this.equipoEditado = false;
    this.toaster.success('Se realizó con éxito', 'Éxito', {
      closeButton: false,
      positionClass: 'toast-bottom-right',
      timeOut: 4000,
    });
  }

  crearFilaServicio(): FormGroup {

    const requerimiento = this.tablaRequerimientos[this.fila_requerimiento.value];
    const regAct = this.tablaRegActividades[this.filSelRegAct];
    const filasHermanas = this.obtenerFilasPorRequerimiento(requerimiento?.idfila, requerimiento?.indrep);
    const tipoHeredado = filasHermanas[0]?.get('tipo')?.value || 'H-M';
    const saldo = this.saldoRequerimiento(requerimiento);
    const cantInicial = saldo;
    const precioInicial = requerimiento?.precio ?? 0;
    const parcialInicial = cantInicial * precioInicial;
    // const maxCantidad = this.getMaxCantidadPermitida(requerimiento?.idfila, requerimiento?.indrep);
    const form = this.fb.group({
      item: ['E-' + requerimiento?.idfila + (requerimiento?.indrep > 0 ? '-' + requerimiento?.indrep : '')],
      descripcion: [requerimiento?.descripcion || '', Validators.required],
      placa: [''],
      fecha_solicitud: [requerimiento?.fecha_sol],
      unidad: [requerimiento?.unidad],
      cantidad: [cantInicial, [Validators.required, Validators.min(0.00001), this.validadorTope]],
      precio_unitario: [{ value: precioInicial, disabled: true }],
      parcial: [parcialInicial],
      estado: [1],
      index_grupo: [0],
      id_grupo: [0],
      id_equipo: [null],
      id_registro: [requerimiento?.id_registro],
      id_fila: [requerimiento?.idfila],
      ind_rep: [requerimiento?.indrep],
      index_elemento: [this.equipos.length],
      id_proyecto: [this.id_proyecto],
      tipo_registro: ['ALQUILADO'],
      tipo: [{ value: tipoHeredado, disabled: false }],
      nroprov: [regAct?.nroprov],
      desagregadosCompleto: [[]],
      tiempo_registrado: [0],
      total_registrado: [{ value: 0, disabled: true }]
    });

    this.escucharCambioTipo(form);
    return form;
  }

  // private escucharCambioTipo(form: FormGroup): void {
  //   const tipoControl = form.get('tipo');
  //   if (!tipoControl) return;

  //   tipoControl.valueChanges.subscribe((nuevoTipo: string) => {
  //     const idFila = form.get('id_fila')?.value;
  //     const idGrupo = form.get('id_grupo')?.value;

  //     if (nuevoTipo === 'GLOBAL') {
  //       const filasExistentes = this.obtenerFilasPorRequerimiento(idFila);

  //       // REGLA 1: No se puede cambiar a GLOBAL si ya existen 2 o más filas para este requerimiento
  //       if (filasExistentes.length > 1) {
  //         this.toaster.warning(
  //           'No se puede cambiar a GLOBAL porque este requerimiento ya tiene múltiples registros creados.',
  //           'Operación no permitida'
  //         );
  //         tipoControl.setValue('H-M', { emitEvent: false });
  //         return;
  //       }

  //       // REGLA 2: Si ya existía otro registro previo que era GLOBAL
  //       const indexActual = this.equipos.controls.findIndex(c => c === form);
  //       const existeOtroGlobal = filasExistentes.some(
  //         f => f.get('tipo')?.value === 'GLOBAL' && this.equipos.controls.indexOf(f) !== indexActual
  //       );

  //       if (existeOtroGlobal) {
  //         this.toaster.warning(
  //           'Este requerimiento ya tiene un registro GLOBAL activo.',
  //           'Atención'
  //         );
  //         tipoControl.setValue('H-M', { emitEvent: false });
  //         return;
  //       }
  //     }

  //     const cantidadCtrl = form.get('cantidad');
  //     const precioCtrl = form.get('precio_unitario');
  //     const totalCtrl = form.get('total_registrado');
  //     const tiempoCtrl = form.get('tiempo_registrado');
  //     const parcialCtrl = form.get('parcial');

  //     if (nuevoTipo === 'GLOBAL') {
  //       // 1. Buscamos el requerimiento correspondiente por id_grupo e id_fila
  //       // (si fila_requerimiento no tiene un valor seleccionado aún)
  //       let requerimiento = null;
  //       const filaReqIndex = this.fila_requerimiento?.value;

  //       if (filaReqIndex !== null && filaReqIndex !== '' && this.tablaRequerimientos[filaReqIndex]) {
  //         requerimiento = this.tablaRequerimientos[filaReqIndex];
  //       } else {
  //         requerimiento = this.tablaRequerimientos.find(
  //           req => Number(req.idgrupo) === Number(idGrupo) && Number(req.idfila) === Number(idFila)
  //         );
  //       }

  //       // 2. Extraemos los valores del requerimiento o mantenemos los que ya tenía el form como fallback
  //       const cantInicial = Number(requerimiento?.cantidad ?? cantidadCtrl?.value) || 0;
  //       const precioInicial = Number(requerimiento?.precio ?? precioCtrl?.value) || 0;
  //       const totalInicial = Number(requerimiento?.parcial ?? (cantInicial * precioInicial)) || 0;

  //       // 3. Asignamos los valores al formulario
  //       cantidadCtrl?.setValue(cantInicial, { emitEvent: false });
  //       precioCtrl?.setValue(precioInicial, { emitEvent: false });
  //       totalCtrl?.setValue(totalInicial, { emitEvent: false });
  //       tiempoCtrl?.setValue(cantInicial, { emitEvent: false });
  //       parcialCtrl?.setValue(totalInicial, { emitEvent: false });

  //       cantidadCtrl?.disable({ emitEvent: false });
  //       precioCtrl?.disable({ emitEvent: false });
  //     } else {
  //       cantidadCtrl?.enable({ emitEvent: false });
  //       precioCtrl?.enable({ emitEvent: false });
  //     }

  //     totalCtrl?.disable({ emitEvent: false });
  //     form.updateValueAndValidity({ emitEvent: false });
  //   });
  // }

  private escucharCambioTipo(form: FormGroup): void {
    const tipoControl = form.get('tipo');
    if (!tipoControl) return;

    tipoControl.valueChanges.subscribe((nuevoTipo: string) => {
      const idFila = form.get('id_fila')?.value;
      const indRep = form.get('ind_rep')?.value;
      const idGrupo = form.get('id_grupo')?.value;

      // ── REGLA 0: si CUALQUIER equipo del ítem ya tiene desagregados → bloquear ──
      const filasModal = this.obtenerFilasPorRequerimiento(idFila, indRep);
      const filasGlobal = this.obtenerEquiposGlobalesPorRequerimiento(idFila, indRep);

      const modalConDesagregado = filasModal.some(
        f => (f.get('desagregadosCompleto')?.value || []).length > 0
      );
      const globalConDesagregado = filasGlobal.some(
        e => (e.desagregadosCompleto || []).length > 0
      );

      if (modalConDesagregado || globalConDesagregado) {
        this.toaster.warning(
          'No se puede cambiar el tipo porque este ítem ya tiene registros en planilla.',
          'Operación no permitida'
        );
        // Revertir al tipo original: el que tenía antes del cambio
        const tiposPrevios = [
          ...filasModal.map(f => f.get('tipo')?.value),
          ...filasGlobal.map(e => e.tipo)
        ].filter(t => !!t && t !== nuevoTipo);

        tipoControl.setValue(tiposPrevios[0] || 'H-M', { emitEvent: false });
        return;
      }

      // ── REGLA 1: GLOBAL solo si hay 1 sola fila en TODO el ítem ──
      if (nuevoTipo === 'GLOBAL') {
        const totalFilas = new Set([
          ...filasModal.map(f => f.get('id_equipo')?.value ?? `m-${Math.random()}`),
          ...filasGlobal.map(e => e.id_equipo)
        ]).size;

        if (totalFilas > 1) {
          this.toaster.warning(
            'No se puede cambiar a GLOBAL porque este requerimiento tiene múltiples registros.',
            'Operación no permitida'
          );
          tipoControl.setValue('H-M', { emitEvent: false });
          return;
        }
      }

      // ── REGLA 2: sincronizar filas del modal ──
      for (const fila of filasModal) {
        if (fila === form) continue;
        const ctrl = fila.get('tipo');
        if (!ctrl) continue;
        ctrl.setValue(nuevoTipo, { emitEvent: false });
        this.aplicarReglasPorTipo(fila, nuevoTipo, idFila, indRep);
        fila.updateValueAndValidity({ onlySelf: false, emitEvent: true });
      }

      // ── REGLA 3: sincronizar equipos en OTROS servicios ──
      this.sincronizarTipoEnTablaGlobal(idFila, indRep, nuevoTipo);

      // ── REGLA 4: reglas sobre la fila de origen ──
      this.aplicarReglasPorTipo(form, nuevoTipo, idFila, indRep);

      this.formEquipo.updateValueAndValidity({ onlySelf: false, emitEvent: true });
      this.cdRef.detectChanges();
    });
  }

  private obtenerEquiposGlobalesPorRequerimiento(idFila: any, indRep: any): any[] {
    const act = this.actividadActiva;
    return this.tablaServiciosCompleto.filter(e =>
      Number(e.id_grupo) === Number(act?.idgrupo) &&
      Number(e.id_registro) === Number(this.id_registro) &&
      Number(e.id_fila) === Number(idFila) &&
      (Number(e.ind_rep) || 0) === (Number(indRep) || 0) &&
      e.index_elemento !== 0
    );
  }

  private sincronizarTipoEnTablaGlobal(idFila: any, indRep: any, nuevoTipo: string): void {
    const equipos = this.obtenerEquiposGlobalesPorRequerimiento(idFila, indRep);

    for (const eq of equipos) {
      if (eq.tipo === nuevoTipo) continue;

      eq.tipo = nuevoTipo;

      // Registrar para enviar en actualizarEquiposServicio()
      if (eq.id_equipo) {
        const yaRegistrado = this.equiposSincronizadosGlobal.some(
          x => x.id_equipo === eq.id_equipo
        );
        if (!yaRegistrado) {
          this.equiposSincronizadosGlobal.push(eq);
        }
      }
    }
  }

  agregarFila() {
    const indexReq = this.formEquipo.get('fila_requerimiento')?.value;
    if (indexReq === null || indexReq === undefined || indexReq === '') return;

    const requerimiento = this.tablaRequerimientos[Number(indexReq)];
    if (!requerimiento) return;

    if (this.requerimientoEsGlobal(requerimiento.idfila)) {
      this.toaster.warning(
        'Este requerimiento ya fue registrado como GLOBAL y no admite más partidas/registros.',
        'Requerimiento Bloqueado'
      );
      return;
    }

    this.equipos.push(this.crearFilaServicio());
    this.revalidarCantidades();

    // el requerimiento agregado ya consumió su saldo y sale de la lista: limpiar el select
    this.fila_requerimiento.setValue('', { emitEvent: false });
  }

  eliminarFilaModal(index: number) {
    const equipoFormGroup = this.equipos.at(index);
    const valorForm = equipoFormGroup.value;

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
      return;
    }

    if (this.actualizarEquipos) {
      const id = valorForm.id_equipo;
      if (id && !this.idEquiposEliminar.includes(id)) {
        this.idEquiposEliminar.push(id);
      }
    }

    this.equipos.removeAt(index);
    this.reordenarPorGrupo();
    this.revalidarCantidades();
  }

  reordenarPorGrupo() {
    const valores = this.equipos.value;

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
        this.equipos.at(elementos[j].index).patchValue({
          index_elemento: j + 1
        });
      }
    }
  }


  private formatearFechaInput(fechaRaw: string | Date): string {
    if (!fechaRaw) return '';
    if (typeof fechaRaw === 'string') {
      return fechaRaw.split('T')[0];
    }
    const fechaObj = new Date(fechaRaw);
    return fechaObj.toISOString().split('T')[0];
  }

  async seleccionFilaPlanrow(row: any, i: number) {
    if (this.evitandoDobleEjecucion) {
      return;
    }

    if (this.selFilPlan === i) {
      return;
    }

    // ── Autoguardar SIEMPRE (cualquier tipo) antes de limpiar nada ──
    if (this.equipoEditado) {
      const ok = await this.autoGuardarSiHayCambios();
      if (!ok) return;   // no se pudo guardar: nos quedamos en la fila actual
    }

    this.celdaSel = [null, null];
    this.buscando = true;
    this.detalleMensual = [];
    this.acumuladoCantidades = [];
    this.acumuladoParciales = [];
    this.resumenPorAnio = [];

    if (row.item !== 0) {
      this.selFilPlan = i;
    }

    this.limpiarFormularioDetalle();

    this.tipoSeleccionado = row.tipo;

    if (row.tipo === 'GLOBAL') {
      this.fechaRegistroGlobal.enable({ emitEvent: false });
      this.coste_unitario.setValue(row.precio_unitario, { emitEvent: false });
      this.unidad.setValue(row.unidad, { emitEvent: false });
      this.tiempo_programado.setValue(row.cantidad, { emitEvent: false });

      const dataDiaEquipo = row.valorGlobal;

      if (dataDiaEquipo) {
        this.id_desagregado.setValue(dataDiaEquipo.id_desagregado, { emitEvent: false });
        this.horas_dia.setValue(Number(dataDiaEquipo?.horas_dia) || 0, { emitEvent: false });
        this.minutos_dia.setValue(Number(dataDiaEquipo?.minutos_dia) || 0, { emitEvent: false });
        this.coste_dia.setValue(Number(dataDiaEquipo?.costo_dia) || 0, { emitEvent: false });
        this.observaciones.setValue(
          typeof dataDiaEquipo?.observaciones === 'object'
            ? (dataDiaEquipo?.observaciones?.texto || dataDiaEquipo?.observaciones?.descripcion || dataDiaEquipo?.observaciones?.valor || '')
            : String(dataDiaEquipo?.observaciones || ''),
          { emitEvent: false }
        );

        const fechaRaw =
          dataDiaEquipo.fechaRegistroGlobal ||
          dataDiaEquipo.fecha ||
          (row.desagregadosCompleto && row.desagregadosCompleto[0]?.fecha);

        this.fechaRegistroGlobal.setValue(fechaRaw ? this.formatearFechaInput(fechaRaw) : '', { emitEvent: false });

        this.cargarDetalleTiempos(dataDiaEquipo.horas_detalle, true, dataDiaEquipo.reg_actividades);
      } else {
        this.limpiarCamposDesagregado();
        this.fechaRegistroGlobal.setValue('', { emitEvent: false });
      }

      this.calcularTotalesYSaldos(i);
    }
    else if (row.tipo === 'MES') {
      this.coste_unitario.setValue(row.precio_unitario, { emitEvent: false });
      this.unidad.setValue(row.unidad, { emitEvent: false });
      this.tiempo_programado.setValue(row.cantidad, { emitEvent: false });

      const dataDiaEquipo = row.valorMensual;

      if (dataDiaEquipo) {
        this.horas_dia.setValue(Number(dataDiaEquipo?.horas_dia) || 0, { emitEvent: false });
        this.minutos_dia.setValue(Number(dataDiaEquipo?.minutos_dia) || 0, { emitEvent: false });
        this.coste_dia.setValue(Number(dataDiaEquipo?.costo_dia) || 0, { emitEvent: false });
        this.observaciones.setValue(
          typeof dataDiaEquipo?.observaciones === 'object'
            ? (dataDiaEquipo?.observaciones?.texto || dataDiaEquipo?.observaciones?.descripcion || dataDiaEquipo?.observaciones?.valor || '')
            : String(dataDiaEquipo?.observaciones || ''),
          { emitEvent: false }
        );

        this.cargarDetalleTiempos(dataDiaEquipo.horas_detalle, true, dataDiaEquipo.reg_actividades);
      } else {
        this.limpiarCamposDesagregado();
      }

      this.calcularTotalesYSaldos(i);
    }
    else if (row.tipo === 'DIA' || row.tipo === 'H-M') {
      if (row.tipo === 'DIA') {
        this.horas_dia.disable({ emitEvent: false });
      } else {
        this.horas_dia.enable({ emitEvent: false });
      }
      this.limpiarCamposDesagregado();
    }

    this.equipoEditado = false;

    if (this.selFilPlan !== null) {
      await this.cambioDetalle();
    }

    if (this.tiempos.value.length) {
      this.observaciones.enable({ emitEvent: false });
    }
    this.buscando = false;
  }

  limpiarFormularioDetalle() {
    this.id_desagregado.setValue('', { emitEvent: false });
    this.horas_dia.setValue('', { emitEvent: false });
    this.minutos_dia.setValue('', { emitEvent: false });
    this.coste_dia.setValue('', { emitEvent: false });
    this.observaciones.setValue('', { emitEvent: false });
    this.tiempo_utilizado.setValue(0, { emitEvent: false });
    this.saldo_utilizar.setValue(0, { emitEvent: false });
    this.fechaRegistroGlobal.setValue('', { emitEvent: false });
    this.tiempos.clear({ emitEvent: false });
  }

  private cargarDetalleTiempos(horasDetalle: string, esFecha: boolean, regActividades: string = '') {
    if (!horasDetalle) return;
    const filas = horasDetalle.split('/');
    const regs = (regActividades || '').split('/');

    filas.forEach((fila: string, i: number) => {
      const [v1, v2, v3, v4] = fila.split('|');
      const controls: any = {
        tiempo: [v3 || 0],
        idPartida: [v4 || ''],
        idRegActividad: [regs[i] || '']
      };
      if (esFecha) {
        controls.fechaInicio = [(v1 || '').split('T')[0], Validators.required];
        controls.fechaFin = [(v2 || '').split('T')[0], Validators.required];
      } else {
        controls.inicio = [v1 || '', Validators.required];
        controls.fin = [v2 || '', Validators.required];
      }
      this.tiempos.push(this.fb.group(controls, { validators: [this.validarFila.bind(this)] }), { emitEvent: false });
    });

    if (this.tiempos.value.length) this.actualizarTiempoUtilizado(false);
    else this.calcularSaldo();
  }

  private limpiarCamposDesagregado() {
    this.id_desagregado.setValue(null, { emitEvent: false });
    this.horas_dia.setValue(0, { emitEvent: false });
    this.minutos_dia.setValue(0, { emitEvent: false });
    this.observaciones.setValue('', { emitEvent: false });
    this.coste_dia.setValue(0, { emitEvent: false });
  }

  private calcularTotalesYSaldos(indexPlanilla: number) {
    this.refrescarUtilizadoYSaldo(this.tablaPlanilla[indexPlanilla]);
  }

  procesarEquipoPorMes(equipo, mesesCalendario) {
    const resultadosConDatos = [];
    const precio = equipo.precio_unitario;
    const tipo = equipo.tipo;

    const desagregados = equipo.desagregadosCompleto || equipo.desagregados || [];

    desagregados.forEach((desag, idx) => {
      if (tipo === 'H-M' || tipo === 'DIA') {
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
        if (desag.horas_detalle) {
          const periodos = desag.horas_detalle.split('/');

          periodos.forEach(periodo => {
            const [inicio, fin, cantidad] = periodo.split('|');
            const cant = parseFloat(cantidad);

            if (cant > 0) {
              const fechaInicio = new Date(inicio);
              const fechaFin = new Date(fin);
              const mesesCubiertos = [];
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

    const resultado = todosLosMeses.sort((a, b) => {
      if (a.anio !== b.anio) return a.anio - b.anio;
      return a.mes_numero - b.mes_numero;
    });

    this.detalleMensual = resultado;
    this.recalcularAcumuladosYResumen();
    return resultado;
  }

  recalcularAcumuladosYResumen() {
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

    this.resumenPorAnio = Array.from(resumenMap.entries())
      .map(([anio, data]) => ({
        anio: anio,
        cantidad_total: data.cantidad,
        parcial_total: data.parcial
      }))
      .sort((a, b) => a.anio - b.anio);
  }

  obtenerNombreMes(mes) {
    const nombres = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
      'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
    return nombres[mes - 1];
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

        this.refrescarUtilizadoYSaldo(this.tablaPlanilla[this.selFilPlan]);
      } else {

      }
    } else if (this.verDetalle == 'mensual') {

      this.detalleMensual = await this.procesarEquipoPorMes(row, this.calendario);

    } else {

    }
    this.buscando = false
  }


  calcularAcumuladoCantidad(indice: number): number {
    let acumulado = 0;
    for (let i = 0; i <= indice; i++) {
      acumulado += this.detalleMensual[i]?.cantidad || 0;
    }
    return acumulado;
  }

  // Método para calcular acumulado de parcial
  calcularAcumuladoParcial(indice: number): number {
    let acumulado = 0;
    for (let i = 0; i <= indice; i++) {
      acumulado += this.detalleMensual[i]?.parcial || 0;
    }
    return acumulado;
  }

  // Obtener fecha mínima del mes actual
  obtenerMinFechaMes(): string {
    if (this.calendarioFiltrado && this.calendarioFiltrado.dias && this.calendarioFiltrado.dias.length > 0) {
      return this.calendarioFiltrado.dias[0].fecha;
    }
    return '';
  }

  // Obtener fecha máxima del mes actual
  obtenerMaxFechaMes(): string {
    if (this.calendarioFiltrado && this.calendarioFiltrado.dias && this.calendarioFiltrado.dias.length > 0) {
      return this.calendarioFiltrado.dias[this.calendarioFiltrado.dias.length - 1].fecha;
    }
    return '';
  }

  validarFechasPeriodo(index: number) {
    // revalida TODAS las filas (un cambio en una puede crear/quitar solapamientos en otras)
    this.tiempos.controls.forEach(c => c.updateValueAndValidity({ emitEvent: false }));

    this.tiempos.controls.forEach(c => {
      const fg = c as FormGroup;
      const ini = fg.get('fechaInicio')?.value;
      const fin = fg.get('fechaFin')?.value;
      if (ini && fin && fg.valid) this.calcularDiasPeriodo(fg);
      else fg.get('tiempo')?.setValue(0, { emitEvent: false });
    });

    const g = this.tiempos.at(index);
    g.get('fechaInicio')?.markAsTouched();
    g.get('fechaFin')?.markAsTouched();

    if (this.tiempos.length) this.actualizarTiempoUtilizado();
    else this.calcularSaldo();
  }

  calcularDiasPeriodo(tiempoGroup: FormGroup): number {
    const fi = tiempoGroup.get('fechaInicio')?.value;
    const ff = tiempoGroup.get('fechaFin')?.value;
    if (!fi || !ff) return 0;
    const dias = Math.round(
      (new Date(ff + 'T00:00:00').getTime() - new Date(fi + 'T00:00:00').getTime()) / 86400000
    ) + 1;
    tiempoGroup.get('tiempo')?.setValue(dias, { emitEvent: false });
    return dias;
  }

  // Obtener meses disponibles para GLOBAL (mayores o iguales al mes inicio)
  obtenerMesesDisponibles(index: number): any[] {
    const tiempoGroup = this.tiempos.at(index) as FormGroup;
    const mesInicio = tiempoGroup.get('mesInicio')?.value;

    if (!mesInicio) return this.calendarioFiltrado;

    const [anioInicio, mesInicioNum] = mesInicio.split('-').map(Number);

    return this.calendarioFiltrado.filter(mes => {
      return mes.anio > anioInicio ||
        (mes.anio === anioInicio && mes.mes >= mesInicioNum);
    });
  }

  // Validar meses para GLOBAL
  validarMesesGlobal(index: number) {
    const tiempoGroup = this.tiempos.at(index) as FormGroup;
    const mesInicio = tiempoGroup.get('mesInicio')?.value;
    const mesFin = tiempoGroup.get('mesFin')?.value;

    if (mesInicio && mesFin) {
      const [anioInicio, mesInicioNum] = mesInicio.split('-').map(Number);
      const [anioFin, mesFinNum] = mesFin.split('-').map(Number);

      // Validar que mesFin >= mesInicio
      if (anioFin < anioInicio || (anioFin === anioInicio && mesFinNum < mesInicioNum)) {
        tiempoGroup.setErrors({ fechaInvalida: true });
      } else {
        // this.calcularMesesGlobal(tiempoGroup);
      }
    }
  }

  agregarTiempo() {
    const esFecha = this.tipoSeleccionado === 'MES' || this.tipoSeleccionado === 'GLOBAL';
    const controls: any = {
      tiempo: [0],
      idPartida: [''],
      idRegActividad: ['']
    };
    if (esFecha) {
      controls.fechaInicio = ['', Validators.required];
      controls.fechaFin = ['', Validators.required];
    } else {
      controls.inicio = ['', Validators.required];
      controls.fin = ['', Validators.required];
    }
    this.tiempos.push(this.fb.group(controls, { validators: [this.validarFila.bind(this)] }));
    this.actualizarTiempoUtilizado(false);
    if (this.tiempos.value.length) this.observaciones.enable();
  }


  validarFila(group: AbstractControl): ValidationErrors | null {
    const g = group as FormGroup;
    const tipo = this.tipoSeleccionado;
    const esFecha = tipo === 'MES' || tipo === 'GLOBAL';

    const inicio = g.get(esFecha ? 'fechaInicio' : 'inicio')?.value;
    const fin = g.get(esFecha ? 'fechaFin' : 'fin')?.value;
    if (!inicio || !fin) return null;

    const otros = this.tiempos.controls.filter(c => c !== g);

    if (esFecha) {
      // strings YYYY-MM-DD: comparan bien sin pasar por Date (evita problemas de zona horaria)
      if (fin < inicio) return { fechaInvalida: true };

      const min = tipo === 'GLOBAL' ? this.obtenerMinFechaGlobal() : this.obtenerMinFechaMes();
      const max = tipo === 'GLOBAL' ? this.obtenerMaxFechaGlobal() : this.obtenerMaxFechaMes();
      if ((min && inicio < min) || (max && fin > max)) return { fechaFueraDeRango: true };

      const choca = otros.some(c => {
        const a = c.get('fechaInicio')?.value;
        const b = c.get('fechaFin')?.value;
        return a && b && inicio <= b && fin >= a;
      });
      return choca ? { solapamiento: true } : null;
    }

    // H-M y DIA (tu lógica actual)
    const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const nIni = toMin(inicio), nFin = toMin(fin);
    if (nIni >= nFin) return { inicioMayor: true };

    const hayChoque = otros.some(c => {
      const fI = c.get('inicio')?.value, fF = c.get('fin')?.value;
      return fI && fF && nIni < toMin(fF) && nFin > toMin(fI);
    });
    return hayChoque ? { solapamiento: true } : null;
  }
  // Establecer valores por defecto que no se solapen con períodos existentes
  establecerValoresPorDefectoSinSolapamiento(nuevoGrupo: FormGroup) {
    if (this.tiempos.length === 0) {
      // Si no hay períodos, usar el primer día disponible
      const minFecha = this.tipoSeleccionado === 'MES'
        ? this.obtenerMinFechaMes()
        : this.obtenerMinFechaGlobal();

      if (minFecha) {
        nuevoGrupo.patchValue({
          fechaInicio: minFecha,
          fechaFin: minFecha
        });
      }
    } else {
      // Buscar el primer espacio disponible sin solapamiento
      const fechasOcupadas = this.obtenerFechasOcupadas();
      const fechaLibre = this.encontrarPrimeraFechaLibre(fechasOcupadas);

      if (fechaLibre) {
        nuevoGrupo.patchValue({
          fechaInicio: fechaLibre,
          fechaFin: fechaLibre
        });
      }
    }
  }

  // Obtener todas las fechas ocupadas
  obtenerFechasOcupadas(): { inicio: Date, fin: Date }[] {
    const fechas: { inicio: Date, fin: Date }[] = [];

    for (let i = 0; i < this.tiempos.length; i++) {
      const tiempoGroup = this.tiempos.at(i) as FormGroup;
      const fechaInicio = tiempoGroup.get('fechaInicio')?.value;
      const fechaFin = tiempoGroup.get('fechaFin')?.value;

      if (fechaInicio && fechaFin) {
        fechas.push({
          inicio: new Date(fechaInicio),
          fin: new Date(fechaFin)
        });
      }
    }

    // Ordenar por fecha de inicio
    return fechas.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
  }

  // Encontrar la primera fecha libre disponible
  encontrarPrimeraFechaLibre(fechasOcupadas: { inicio: Date, fin: Date }[]): string | null {
    const minFecha = new Date(this.tipoSeleccionado === 'MES'
      ? this.obtenerMinFechaMes()
      : this.obtenerMinFechaGlobal());

    if (fechasOcupadas.length === 0) {
      return this.formatearFecha(minFecha);
    }

    // Verificar si hay espacio antes del primer período
    const primerPeriodo = fechasOcupadas[0];
    if (minFecha < primerPeriodo.inicio) {
      return this.formatearFecha(minFecha);
    }

    // Buscar espacios entre períodos
    for (let i = 0; i < fechasOcupadas.length - 1; i++) {
      const finActual = fechasOcupadas[i].fin;
      const inicioSiguiente = fechasOcupadas[i + 1].inicio;

      // Sumar un día al finActual para encontrar el siguiente día disponible
      const diaSiguiente = new Date(finActual);
      diaSiguiente.setDate(diaSiguiente.getDate() + 1);

      if (diaSiguiente < inicioSiguiente) {
        return this.formatearFecha(diaSiguiente);
      }
    }

    // Si no hay espacio, usar el día después del último período
    const ultimoPeriodo = fechasOcupadas[fechasOcupadas.length - 1];
    const diaSiguiente = new Date(ultimoPeriodo.fin);
    diaSiguiente.setDate(diaSiguiente.getDate() + 1);

    const maxFecha = new Date(this.tipoSeleccionado === 'MES'
      ? this.obtenerMaxFechaMes()
      : this.obtenerMaxFechaGlobal());

    if (diaSiguiente <= maxFecha) {
      return this.formatearFecha(diaSiguiente);
    }

    return null; // No hay fechas libres
  }

  // Formatear fecha para input type date
  formatearFecha(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  obtenerMinFechaGlobal(): string {
    const p = this.calendario?.[0];
    const cal = p ? `${p.anio}-${String(p.mes).padStart(2, '0')}-01` : '';
    return this.mayorFecha(cal, this.fechaInicioProyecto);
  }

  // Obtener fecha máxima para GLOBAL (último día del calendario completo)
  obtenerMaxFechaGlobal(): string {
    const u = this.calendario?.[this.calendario.length - 1];
    const cal = u?.dias?.length ? u.dias[u.dias.length - 1].fecha.split('T')[0] : '';
    return this.menorFecha(cal, this.fechaFinProyecto);
  }

  // Validar fechas para GLOBAL
  validarFechasGlobal(index: number) {
    const tiempoGroup = this.tiempos.at(index) as FormGroup;
    const fechaInicio = tiempoGroup.get('fechaInicio')?.value;
    const fechaFin = tiempoGroup.get('fechaFin')?.value;

    // Limpiar errores previos
    delete tiempoGroup.errors?.['fechaInvalida'];
    delete tiempoGroup.errors?.['fechaFueraRango'];
    delete tiempoGroup.errors?.['solapamiento'];

    if (fechaInicio && fechaFin) {
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaFin);

      // Validar que fechaInicio <= fechaFin
      if (inicio > fin) {
        tiempoGroup.setErrors({ fechaInvalida: true });
        return;
      }

      // Validar que estén dentro del rango global
      const minFecha = new Date(this.obtenerMinFechaGlobal());
      const maxFecha = new Date(this.obtenerMaxFechaGlobal());

      if (inicio < minFecha || fin > maxFecha) {
        tiempoGroup.setErrors({ fechaFueraRango: true });
        return;
      }

      // Validar que no haya solapamiento con otros períodos
      if (this.haySolapamiento(inicio, fin, index)) {
        tiempoGroup.setErrors({ solapamiento: true });
        return;
      }
    }

    // this.calcularMesesGlobal(tiempoGroup);
  }

  // Modificar calcularMesesGlobal para trabajar con fechas
  calcularMesesGlobal(tiempoGroup: FormGroup): string {
    const fechaInicio = tiempoGroup.get('fechaInicio')?.value;
    const fechaFin = tiempoGroup.get('fechaFin')?.value;

    if (fechaInicio && fechaFin) {
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaFin);

      // Calcular diferencia en meses
      const añosDiff = fin.getFullYear() - inicio.getFullYear();
      const mesesDiff = fin.getMonth() - inicio.getMonth();
      const totalMeses = añosDiff * 12 + mesesDiff + 1; // +1 para incluir ambos meses

      tiempoGroup.get('tiempo')?.setValue(totalMeses);
      return totalMeses + (totalMeses === 1 ? ' mes' : ' meses');
    }
    return '';
  }

  haySolapamiento(nuevoInicio: Date, nuevoFin: Date, indexActual: number): boolean {
    const nIni = nuevoInicio.getTime();
    const nFin = nuevoFin.getTime();

    return this.tiempos.controls.some((control, i) => {
      if (i === indexActual) return false;

      const fI = control.get('fechaInicio')?.value;
      const fF = control.get('fechaFin')?.value;

      if (fI && fF) {
        const eIni = new Date(fI + 'T00:00:00').getTime();
        const eFin = new Date(fF + 'T00:00:00').getTime();
        // Un rango choca con otro si el inicio de uno es menor al fin del otro y viceversa
        return nIni <= eFin && nFin >= eIni;
      }
      return false;
    });
  }

  haySolapamientoHorario(nuevoInicio: string, nuevoFin: string, indexActual: number): boolean {
    if (!nuevoInicio || !nuevoFin) return false;

    const toMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    const nIni = toMin(nuevoInicio);
    const nFin = toMin(nuevoFin);

    const a = this.tiempos.controls.some((control, i) => {
      if (i === indexActual) return false;

      const fI = control.get('inicio')?.value;
      const fF = control.get('fin')?.value;

      if (fI && fF) {
        const eIni = toMin(fI);
        const eFin = toMin(fF);

        // LOG DE DEPURACIÓN: Verás esto en la consola

        // Lógica de solapamiento estricta:
        const solapa = nIni < eFin && nFin > eIni;
        // if (solapa) console.log('¡SOLAPAMIENTO DETECTADO!');

        return solapa;
      }
      return false;
    });

    return a
  }

  mostrarError(tiempo: FormGroup, campo: string): boolean {
    const control = tiempo.get(campo);
    if (!control) return false;

    // Si el grupo (fila) tiene error de solapamiento o inicioMayor, el input es inválido
    const tieneErrorGrupo = tiempo.hasError('solapamiento') || tiempo.hasError('inicioMayor');

    // El control debe estar 'touched' o 'dirty' para mostrar el rojo (evita que todo esté rojo al cargar)
    const haSidoTocado = control.touched || control.dirty;

    return (control.invalid && haSidoTocado) || (tieneErrorGrupo && haSidoTocado);
  }

  // async eliminarDesagregado() {
  //   try {
  //     // 1. Obtener fila e ID
  //     const idxFila = this.celdaSel?.[0] ?? this.selFilPlan;
  //     const filaActual = this.tablaPlanilla?.[idxFila];
  //     const idEliminar = this.id_desagregado.value;

  //     if (!filaActual || !idEliminar) {
  //       console.warn('No hay registro o desagregado seleccionado para eliminar.');
  //       return;
  //     }

  //     const sw = await SwalService.confirm('¿Estás seguro?', 'Se eliminará el registro seleccionado');
  //     if (!sw.isConfirmed) return;

  //     this.mostrar_carga_todo = true;

  //     const obj = { id_desagregado: idEliminar };
  //     const resp = await this.equiposServiciosService.eliminarDesagregadoEquipo(obj);

  //     if (resp[0]?.mensaje == '1') {
  //       // 2. Limpiar FormArray de tiempos
  //       while (this.tiempos.value.length) {
  //         this.tiempos.removeAt(0, { emitEvent: false });
  //       }

  //       // 3. RECARGAR Y SINCRONIZAR CON LA BASE DE DATOS Y LA TABLA
  //       const desagregadosActualizados = await this.listarDesagregadosEquipos();
  //       await this.filtrarPlanillaEquiposServicios(desagregadosActualizados);

  //       // 4. Limpiar campos del formulario
  //       this.id_desagregado.setValue('', { emitEvent: false });
  //       this.tiempo_utilizado.setValue(0, { emitEvent: false });
  //       this.saldo_utilizar.setValue(this.tiempo_programado.value || 0, { emitEvent: false });
  //       this.minutos_dia.setValue('', { emitEvent: false });
  //       this.horas_dia.setValue('', { emitEvent: false });
  //       this.observaciones.setValue('', { emitEvent: false });
  //       this.coste_dia.setValue('', { emitEvent: false });
  //       if (this.fechaRegistroGlobal) this.fechaRegistroGlobal.setValue('', { emitEvent: false });

  //       this.equipoEditado = false;

  //       this.toaster.success('Se eliminó con éxito', 'Éxito', {
  //         closeButton: false,
  //         positionClass: 'toast-bottom-right',
  //         timeOut: 4000,
  //       });
  //     } else {
  //       SwalService.error();
  //     }
  //   } catch (error) {
  //     console.error('Error en eliminarDesagregado:', error);
  //     SwalService.error();
  //   } finally {
  //     this.mostrar_carga_todo = false;
  //   }
  // }

  async eliminarDesagregado() {
    try {
      const idxFila = this.celdaSel?.[0] ?? this.selFilPlan;
      const filaActual = this.tablaPlanilla?.[idxFila];
      const idEliminar = this.id_desagregado.value;

      if (!filaActual || !idEliminar) {
        console.warn('No hay registro o desagregado seleccionado para eliminar.');
        return;
      }

      const sw = await SwalService.confirm('¿Estás seguro?', 'Se eliminará el registro seleccionado');
      if (!sw.isConfirmed) return;

      this.mostrar_carga_todo = true;

      // NUEVO: eliminar primero los registros vinculados en top_registro_monto_actividades
      let diaSeleccionado = null;
      if (filaActual.tipo === 'H-M' || filaActual.tipo === 'DIA') {
        diaSeleccionado = this.calendarioFiltrado?.dias?.[this.celdaSel?.[1]];
      } else if (filaActual.tipo === 'MES') {
        diaSeleccionado = this.calendarioFiltrado?.dias?.[0];
      }
      const fechaPayload = filaActual.tipo === 'GLOBAL'
        ? this.formDesagregado.get('fechaRegistroGlobal')?.value
        : diaSeleccionado?.fecha;

      await this.eliminarTodosRegistrosActividades(idEliminar, filaActual, fechaPayload);

      const obj = { id_desagregado: idEliminar };
      const resp = await this.equiposServiciosService.eliminarDesagregadoEquipo(obj);

      if (resp[0]?.mensaje == '1') {
        // 2. Limpiar FormArray de tiempos
        while (this.tiempos.value.length) {
          this.tiempos.removeAt(0, { emitEvent: false });
        }

        // 3. RECARGAR Y SINCRONIZAR CON LA BASE DE DATOS Y LA TABLA
        const desagregadosActualizados = await this.listarDesagregadosEquipos();
        await this.filtrarPlanillaEquiposServicios(desagregadosActualizados);

        // 4. Limpiar campos del formulario
        this.id_desagregado.setValue('', { emitEvent: false });
        this.tiempo_utilizado.setValue(0, { emitEvent: false });
        this.saldo_utilizar.setValue(this.tiempo_programado.value || 0, { emitEvent: false });
        this.minutos_dia.setValue('', { emitEvent: false });
        this.horas_dia.setValue('', { emitEvent: false });
        this.observaciones.setValue('', { emitEvent: false });
        this.coste_dia.setValue('', { emitEvent: false });
        if (this.fechaRegistroGlobal) this.fechaRegistroGlobal.setValue('', { emitEvent: false });

        this.equipoEditado = false;

        this.toaster.success('Se eliminó con éxito', 'Éxito', {
          closeButton: false,
          positionClass: 'toast-bottom-right',
          timeOut: 4000,
        });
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

  async actualizarDataCompleta() {
    const i = this.filSelRegAct;

    // 1. Re-agrupar los servicios en la tabla de actividades
    const tablaRegActividades = this.tablaRegActividades.map(element => {
      element.servicios = this.tablaServiciosCompleto.filter(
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

  // Método para toggle ON (mostrar elementos)
  toggleOn(row, indice) {
    if (row.icomost === '0') {
      // Cambiar el icono de la cabecera actual
      row.icomost = '1';
      // Mostrar todos los elementos del grupo
      this.mostrarElementosDelGrupo(indice);
    }
  }

  // Método para toggle OFF (ocultar elementos)
  toggleOff(row, indice) {
    if (row.icomost === '1') {
      // Cambiar el icono de la cabecera actual
      row.icomost = '0';
      // Ocultar todos los elementos del grupo
      this.ocultarElementosDelGrupo(indice);
    }
  }

  // Mostrar elementos del grupo
  mostrarElementosDelGrupo(cabeceraIndex) {
    // Buscar la siguiente cabecera
    const siguienteCabeceraIndex = this.tablaServicios.findIndex(
      (item, index) => index > cabeceraIndex && item.index_elemento === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaServicios.length;

    // Mostrar todos los elementos entre la cabecera actual y la siguiente cabecera
    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaServicios[i].visible = true;
    }
  }

  // Ocultar elementos del grupo
  ocultarElementosDelGrupo(cabeceraIndex) {
    // Buscar la siguiente cabecera
    const siguienteCabeceraIndex = this.tablaServicios.findIndex(
      (item, index) => index > cabeceraIndex && item.index_elemento === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaServicios.length;

    // Ocultar todos los elementos entre la cabecera actual y la siguiente cabecera
    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaServicios[i].visible = false;
    }
  }

  // Método toggle que alterna entre expandir y contraer
  toggleTodo() {
    if (this.todosExpandidos) {
      this.contraerTodo();
    } else {
      this.expandirTodo();
    }
  }
  // Expandir todos los grupos (usando métodos existentes)
  expandirTodo() {
    this.tablaServicios.forEach((item, index) => {
      if (item.index_elemento === 0) {
        item.icomost = '1';
        this.mostrarElementosDelGrupo(index);
      }
    });
    this.todosExpandidos = true;
  }

  // Contraer todos los grupos (usando métodos existentes)
  contraerTodo() {
    this.tablaServicios.forEach((item, index) => {
      if (item.index_elemento === 0) {
        item.icomost = '0';
        this.ocultarElementosDelGrupo(index);
      }
    });
    this.todosExpandidos = false;
  }

  // Métodos para la nueva tabla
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


  mostrarElementosDelGrupoNueva(cabeceraIndex) {
    const siguienteCabeceraIndex = this.tablaPlanilla.findIndex(
      (item, index) => index > cabeceraIndex && item.item === 0
    );

    const limite = siguienteCabeceraIndex !== -1 ? siguienteCabeceraIndex : this.tablaPlanilla.length;

    for (let i = cabeceraIndex + 1; i < limite; i++) {
      this.tablaPlanilla[i].visible = true;
    }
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

  // Métodos para expandir/contraer todo en la nueva tabla
  expandirTodoNueva() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '1';
        this.mostrarElementosDelGrupoNueva(index);
      }
    });
    this.todosExpandidosNueva = true;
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

  contraerTodoNueva() {
    this.tablaPlanilla.forEach((item, index) => {
      if (item.item === 0) {
        item.icomost = '0';
        this.ocultarElementosDelGrupoNueva(index);
      }
    });
    this.todosExpandidosNueva = false;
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

  toggleTodoNueva() {
    if (this.todosExpandidosNueva) {
      this.contraerTodoNueva();
    } else {
      this.expandirTodoNueva();
    }
  }

  toggleTodoNueva2() {
    if (this.todosExpandidosNueva2) {
      this.contraerTodoNueva2();
    } else {
      this.expandirTodoNueva2();
    }
  }


  onVerDetalleChange(value: boolean): void {
    this.verDetalle = !this.verDetalle ? 'desagregado' : '';
    if (this.selFilPlan !== null && this.tablaPlanilla[this.selFilPlan]) {
      this.cambioDetalle()
    }
  }

  calcularSum(row, i) {
    let total = 0
    if (i < this.tablaServicios.length - 1) {
      for (let index = i + 1; index < this.tablaServicios.length; index++) {
        if (this.tablaServicios[index]?.index_elemento !== 0) {
          total = this.tablaServicios[index].total_registrado + total;
        } else {
          break
        }
      }
    }
    return total
  }

  /**
 * Devuelve todas las filas activas que pertenecen al id_fila especificado.
 */
  private obtenerFilasPorRequerimiento(idFila: any, indRep: any = null): FormGroup[] {
    return this.equipos.controls.filter((ctrl: any) => {
      const f = ctrl as FormGroup;
      const coincideFila = Number(f.get('id_fila')?.value) === Number(idFila);
      if (!coincideFila) return false;

      // Si indRep es null, no filtramos por ind_rep (compatibilidad)
      if (indRep === null || indRep === undefined) return true;
      return Number(f.get('ind_rep')?.value) === Number(indRep);
    }) as FormGroup[];
  }

  /**
   * Verifica si un requerimiento ya tiene al menos una fila con tipo 'GLOBAL'.
   */
  marcarComoEditado(): void {
    if (!this.buscando) {
      this.equipoEditado = true;
    }
  }

  esFechaGlobalRegistrada(row: any, diaCalendario: any): boolean {
    if (!row || !diaCalendario || !row.desagregadosCompleto) return false;

    const fechaCalStr = (diaCalendario.fecha || '').split('T')[0];

    return row.desagregadosCompleto.some((item: any) => {
      const fechaItemStr = (item.fechaRegistroGlobal || item.fecha || '').split('T')[0];
      return fechaItemStr === fechaCalStr;
    });
  }

  async cargarPresupuesto() {
    const obj = {
      id_proyecto: this.id_proyecto
    };

    try {
      const resp = await this.RecursosHumanosService.listarPresupuestoProyecto(obj);

      if (resp && resp.length > 0) {
        this.listaPresupuesto = resp.map((item: any) => ({
          ...item,
          seleccionado: false,
          disabled: !item.unidad   // <-- deshabilitado si no tiene unidad
        }));
      } else {
        this.listaPresupuesto = [];
      }
    } catch (error) {
      console.error('Error al cargar presupuesto:', error);
      this.listaPresupuesto = [];
    }
  }

  async abrirModalVincularPartida(idx: number): Promise<void> {
    this.mostrar_carga_todo = true
    this.vinculandoTodasFilas = false;
    this.idxTiempoVinculando = idx;

    if (!this.listaPresupuesto.length) {
      await this.cargarPresupuesto();
    }
    this.pintar()
    this.filtroBusqueda = '';
    this.partidaSeleccionada = null;
    this.filtrarPartidas();
    const idActual = this.tiempos.at(idx).get('idPartida')?.value;
    this.partidaSeleccionada = idActual
      ? this.listaPresupuesto.find(p => String(p.indice) === String(idActual)) || null
      : null;
    this.mostrar_carga_todo = false
    this.modalPartida.show();
  }

  pintar() {
    this.titulo1 = this.aspectos.tipoPresupuesto.split('|');
    this.titulo1color = this.aspectos.colorPresupuesto.split('|');
    this.titulo1letra = this.aspectos.letraPresupuesto.split('|');
  }

  filtrarPartidas() {
    const texto = this.filtroBusqueda.toLowerCase().trim();

    // Si no hay texto, mostramos todo
    if (!texto) {
      this.listaPresupuestoTemporal = this.listaPresupuesto.map(p => ({ ...p, esTituloSuperior: false }));
      return;
    }

    // Encontrar todas las partidas que coinciden con la búsqueda
    const coincidencias = this.listaPresupuesto.filter(p =>
      p.descripcion.toLowerCase().includes(texto) ||
      p.item.includes(texto)
    );

    const itemsAMostrar = new Set<any>();

    // Extraer los padres de cada coincidencia
    coincidencias.forEach(coincidencia => {
      itemsAMostrar.add(coincidencia);

      const partes = coincidencia.item.split('.');
      let itemPadreAcumulado = '';

      for (let i = 0; i < partes.length - 1; i++) {
        itemPadreAcumulado += (i === 0 ? partes[i] : '.' + partes[i]);
        const padre = this.listaPresupuesto.find(p => p.item === itemPadreAcumulado);
        if (padre) {
          itemsAMostrar.add(padre);
        }
      }
    });

    // Convertir el Set a un Array y ordenarlo por su índice original
    this.listaPresupuestoTemporal = Array.from(itemsAMostrar)
      .sort((a, b) => a.indice - b.indice)
      .map(p => {
        // Marcamos si es un título superior que fue traído solo por el contexto de la búsqueda
        const esCoincidenciaDirecta = coincidencias.some(c => c.indice === p.indice);
        return { ...p, esTituloSuperior: !esCoincidenciaDirecta && !p.unidad };
      });
  }

  seleccionarPartida(p: any) {
    // Si no tiene unidad, es un título, no se puede seleccionar
    if (p.disabled || !p.unidad) return;

    this.partidaSeleccionada = p;
  }

  cerrarModalVincularPartida(): void {
    this.modalPartida.hide();   // <-- antes era .close()
    this.idxTiempoVinculando = null;
    this.partidaSeleccionada = null;
    this.vinculandoTodasFilas = false;
  }


  guardarVinculoPartida(): void {
    if (!this.partidaSeleccionada) return;

    if (this.vinculandoTodasFilas) {
      // Vincular TODAS las filas actuales al mismo índice de partida
      this.tiempos.controls.forEach((fg: any) => {
        fg.get('idPartida')?.setValue(this.partidaSeleccionada.indice);
        fg.markAsDirty();
      });
      this.equipoEditado = true;
      this.cerrarModalVincularPartida();
      return;
    }

    if (this.idxTiempoVinculando === null) return;
    const control = this.tiempos.at(this.idxTiempoVinculando).get('idPartida');
    control?.setValue(this.partidaSeleccionada.indice);
    control?.markAsDirty();
    this.equipoEditado = true;

    this.cerrarModalVincularPartida();
  }

  async quitarVinculoPartida(idx: number): Promise<void> {
    const control = this.tiempos.at(idx) as FormGroup;
    const idRegActividad = control.get('idRegActividad')?.value;

    const ok = await this.eliminarRegistroActividadSiEsUltimo(idRegActividad, idx);
    if (!ok) return;

    control.get('idPartida')?.setValue('');
    control.get('idRegActividad')?.setValue('');
    control.markAsDirty();
    this.equipoEditado = true;
  }

  buscarPartida = (term: string, item: any): boolean => {
    const texto = (term || '').toLowerCase();
    return (item.item || '').toString().toLowerCase().includes(texto)
      || (item.descripcion || '').toString().toLowerCase().includes(texto);
  }

  private calcularMontoFilaEquipo(tiempoValue: any): number {
    const tiempo = Number(tiempoValue?.tiempo) || 0;

    if (this.tipoSeleccionado === 'H-M') {
      return Number((tiempo / 60).toFixed(5));
    }
    if (this.tipoSeleccionado === 'DIA') {
      return tiempo > 0 ? 1 : 0;
    }
    // MES / GLOBAL: 'tiempo' representa días del periodo
    return tiempo;
  }

  private async sincronizarRegistrosActividades(
    idDesagregado: number,
    targetRow: any,
    fechaPayload: string
  ): Promise<string> {

    const controles = this.tiempos.controls as FormGroup[];
    const regActividadesPorFila: string[] = new Array(controles.length).fill('');

    // ==========================================
    // 1. Agrupar filas por idPartida
    // ==========================================
    const grupos = new Map<string, { indices: number[], montoTotal: number, idRegExistentes: Set<number> }>();

    controles.forEach((fg, idx) => {
      const val = fg.value;
      const idPartida = val.idPartida ? String(Number(val.idPartida)) : null;
      if (!idPartida) return;

      const monto = this.calcularMontoFilaEquipo(val);
      const idRegExistente = val.idRegActividad ? Number(val.idRegActividad) : 0;

      if (!grupos.has(idPartida)) {
        grupos.set(idPartida, { indices: [], montoTotal: 0, idRegExistentes: new Set() });
      }
      const g = grupos.get(idPartida)!;
      g.indices.push(idx);
      g.montoTotal += monto;
      if (idRegExistente) g.idRegExistentes.add(idRegExistente);
    });

    // ==========================================
    // 2. Procesar cada grupo -> UN solo registro por índice de partida
    // ==========================================
    for (const [idPartidaStr, grupo] of grupos.entries()) {
      const idPartida = Number(idPartidaStr);
      const idsExistentes = Array.from(grupo.idRegExistentes);
      const idRegMaestro = idsExistentes.length ? idsExistentes[0] : 0;

      const payload: any = {
        accion: idRegMaestro ? 'ACTUALIZAR' : 'CREAR',
        id_reg: idRegMaestro || 0,
        indice: idPartida,
        tipo: 2,
        fecha: fechaPayload,
        monto_registro: grupo.montoTotal,        // <-- acumulado de todas las filas del grupo
        id_equipo: targetRow.id_equipo,
        id_desagregado: idDesagregado,
        id_proyecto: this.id_proyecto
      };

      const res = await this.equiposServiciosService.guardarMovimientoSaldo(payload);
      const dataRes = Array.isArray(res) && res.length > 0 ? res[0] : res;
      const idRegFinal = dataRes?.id_reg || idRegMaestro;

      // Si el grupo traía más de un id_reg distinto (filas que antes eran independientes
      // y ahora se fusionan en el mismo índice), eliminar los sobrantes
      for (const idSobrante of idsExistentes) {
        if (idSobrante !== idRegFinal) {
          await this.equiposServiciosService.guardarMovimientoSaldo({
            accion: 'ELIMINAR',
            id_reg: idSobrante,
            indice: 0,
            tipo: 2,
            fecha: fechaPayload,
            monto_registro: 0,
            id_equipo: targetRow.id_equipo,
            id_desagregado: idDesagregado,
            id_proyecto: this.id_proyecto
          });
        }
      }

      // Asignar el mismo id_reg a TODAS las filas del grupo
      grupo.indices.forEach(idx => {
        controles[idx].get('idRegActividad')?.setValue(idRegFinal, { emitEvent: false });
        regActividadesPorFila[idx] = idRegFinal ? String(idRegFinal) : '';
      });
    }

    // ==========================================
    // 3. Filas sin partida vinculada: si antes tenían un registro, eliminarlo
    // ==========================================
    for (let idx = 0; idx < controles.length; idx++) {
      const fg = controles[idx];
      const val = fg.value;
      const idPartida = val.idPartida ? Number(val.idPartida) : null;
      if (idPartida) continue; // ya se procesó en el paso 2

      const idRegExistente = val.idRegActividad ? Number(val.idRegActividad) : 0;
      if (idRegExistente) {
        await this.equiposServiciosService.guardarMovimientoSaldo({
          accion: 'ELIMINAR',
          id_reg: idRegExistente,
          indice: 0,
          tipo: 2,
          fecha: fechaPayload,
          monto_registro: 0,
          id_equipo: targetRow.id_equipo,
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
          tipo: 2,
          fecha: fechaPayload,
          monto_registro: 0,
          id_equipo: targetRow.id_equipo,
          id_desagregado: idDesagregado,
          id_proyecto: this.id_proyecto
        });
      }
    }
  }



  get todasFilasValidasParaVincular(): boolean {
    if (!this.tiempos.length) return false;

    return this.tiempos.controls.every((fg: any) => {
      if (this.tipoSeleccionado === 'H-M' || this.tipoSeleccionado === 'DIA') {
        return !!fg.get('inicio')?.value && !!fg.get('fin')?.value && fg.valid;
      } else {
        return !!fg.get('fechaInicio')?.value && !!fg.get('fechaFin')?.value && fg.valid;
      }
    });
  }
  async abrirModalVincularTodas(): Promise<void> {
    if (!this.todasFilasValidasParaVincular) return;
    this.mostrar_carga_todo = true
    if (!this.listaPresupuesto.length) {
      await this.cargarPresupuesto();
    }

    this.vinculandoTodasFilas = true;
    this.idxTiempoVinculando = null;
    this.partidaSeleccionada = null;
    this.mostrar_carga_todo = false
    this.modalPartida.show();
  }

  private contarOtrasFilasConMismoRegistro(idRegActividad: any, idxExcluir: number): number {
    return this.tiempos.controls.filter((fg: any, i: number) => {
      if (i === idxExcluir) return false;
      return String(fg.get('idRegActividad')?.value || '') === String(idRegActividad);
    }).length;
  }

  private async eliminarRegistroActividadSiEsUltimo(idRegActividad: any, idxExcluir: number): Promise<boolean> {
    if (!idRegActividad) return true; // nada que eliminar en BD

    const otrasFilas = this.contarOtrasFilasConMismoRegistro(idRegActividad, idxExcluir);
    if (otrasFilas > 0) {
      // Otra fila sigue usando este mismo registro -> NO se elimina en BD
      return true;
    }

    // Es la última fila que referencia este id_reg -> eliminar en BD
    const fila = this.tablaPlanilla[this.selFilPlan];
    let targetIndex = this.selFilPlan;
    let diaSeleccionado = null;

    if (fila.tipo === 'H-M' || fila.tipo === 'DIA') {
      targetIndex = this.celdaSel[0];
      diaSeleccionado = this.calendarioFiltrado?.dias?.[this.celdaSel[1]];
    } else if (fila.tipo === 'MES') {
      diaSeleccionado = this.calendarioFiltrado?.dias?.[0];
    }

    const targetRow = this.tablaPlanilla[targetIndex];
    const fechaPayload = fila.tipo === 'GLOBAL'
      ? this.formDesagregado.get('fechaRegistroGlobal')?.value
      : diaSeleccionado?.fecha;
    const idDesagregado = this.id_desagregado.value;

    try {
      this.mostrar_carga_todo = true;
      await this.equiposServiciosService.guardarMovimientoSaldo({
        accion: 'ELIMINAR',
        id_reg: Number(idRegActividad),
        indice: 0,
        tipo: 2,
        fecha: fechaPayload,
        monto_registro: 0,
        id_equipo: targetRow.id_equipo,
        id_desagregado: idDesagregado || 0,
        id_proyecto: this.id_proyecto
      });
      this.mostrar_carga_todo = false;
      return true;
    } catch (error) {
      console.error('Error al eliminar registro de actividad vinculado:', error);
      SwalService.error();
      this.mostrar_carga_todo = false;
      return false;
    }
  }

  requerimientoEnTope(row: any): boolean {
    const cantidadRequerida = Number(row.cantidad) || 0;

    // 1. Cantidad ya creada en BD (excluyendo cabeceras)
    const equiposBD = this.tablaServiciosCompleto.filter(
      ele =>
        Number(ele.id_grupo) === Number(row.idgrupo) &&
        Number(ele.id_registro) === Number(this.id_registro) &&
        Number(ele.id_fila) === Number(row.idfila) &&
        Number(ele.ind_rep) === Number(row.indrep) &&
        ele.index_elemento !== 0
    );
    const cantidadBD = equiposBD.reduce((sum, eq) => sum + (Number(eq.cantidad) || 0), 0);

    // 2. Cantidad agregada en el modal (aún no guardada)
    let cantidadModal = 0;
    const controles = this.equipos?.controls || [];
    controles.forEach(ctrl => {
      const idFila = Number(ctrl.get('id_fila')?.value);
      const indRep = Number(ctrl.get('ind_rep')?.value);
      if (idFila === Number(row.idfila) && indRep === Number(row.indrep)) {
        cantidadModal += Number(ctrl.get('cantidad')?.value) || 0;
      }
    });

    const totalCreado = cantidadBD + cantidadModal;
    return cantidadRequerida > 0 && totalCreado >= cantidadRequerida;
  }

  requerimientoSeleccionadoEnTope(): boolean {
    const idx = this.formEquipo.get('fila_requerimiento')?.value;
    if (idx === '' || idx === null || idx === undefined) return false;
    const row = this.tablaRequerimientos[Number(idx)];
    if (!row) return false;
    return this.requerimientoEnTope(row);
  }

  get requerimientosDisponibles(): any[] {
    // 1. Validación de seguridad
    if (!this.tablaRequerimientos || !Array.isArray(this.tablaRequerimientos)) {
      return [];
    }

    // 2. Mapeo y filtrado
    return this.tablaRequerimientos
      .map((row, index) => ({
        ...row,
        indexOriginal: index,
        saldo: this.saldoRequerimiento(row)
      }))
      .filter(row => row.saldo > 0 && !this.requerimientoEsGlobal(row.idfila));
  }

  saldoRequerimiento(row: any): number {
    const cantidadRequerida = Number(row.cantidad) || 0;

    const cantidadBD = this.tablaServiciosCompleto
      .filter(ele =>
        Number(ele.id_grupo) === Number(row.idgrupo) &&
        Number(ele.id_registro) === Number(this.id_registro) &&
        Number(ele.id_fila) === Number(row.idfila) &&
        Number(ele.ind_rep) === Number(row.indrep) &&
        ele.index_elemento !== 0
      )
      .reduce((sum, eq) => sum + (Number(eq.cantidad) || 0), 0);

    const cantidadModal = this.equipos?.controls
      ? this.equipos.controls
        .filter(c => Number(c.get('id_fila')?.value) === Number(row.idfila)
          && Number(c.get('ind_rep')?.value) === Number(row.indrep))
        .reduce((sum, c) => sum + (Number(c.get('cantidad')?.value) || 0), 0)
      : 0;

    return Math.max(0, cantidadRequerida - cantidadBD - cantidadModal);
  }

  toggleCargarSaldos() {
    if (!this.cargarTodosLosSaldos) {
      this.equipos.clear();
      this.fila_requerimiento.setValue('', { emitEvent: false });
      return;
    }

    this.equipos.clear();
    this.fila_requerimiento.setValue('', { emitEvent: false });

    const disponibles = this.requerimientosDisponibles;

    if (disponibles.length === 0) {
      this.toaster.warning('No hay saldos disponibles para cargar', 'Aviso');
      this.cargarTodosLosSaldos = false;
      return;
    }

    const regAct = this.tablaRegActividades[this.filSelRegAct];

    disponibles.forEach((req, index) => {
      const precio = this.obtenerPrecioRequerimiento(req, regAct?.nroprov);

      const form = this.fb.group({
        item: ['E-' + req.idfila + (req.indrep > 0 ? '-' + req.indrep : '')],
        descripcion: [req.descripcion || '', Validators.required],
        placa: [''],
        fecha_solicitud: [req.fecha_sol ?? null],
        unidad: [req.unidad],
        cantidad: [req.saldo, [Validators.required, Validators.min(0.00001), this.validadorTope]],
        precio_unitario: [{ value: precio, disabled: true }],
        parcial: [req.saldo * precio],
        estado: [1],
        index_grupo: [0],
        id_grupo: [0],
        id_equipo: [null],
        id_registro: [req.id_registro],
        id_fila: [req.idfila],
        ind_rep: [req.indrep],
        index_elemento: [index],
        id_proyecto: [this.id_proyecto],
        tipo_registro: ['ALQUILADO'],
        tipo: ['H-M'],
        nroprov: [regAct?.nroprov],
        desagregadosCompleto: [[]],
        tiempo_registrado: [0],
        total_registrado: [{ value: 0, disabled: true }]
      });

      this.escucharCambioTipo(form);
      this.equipos.push(form);
    });

    this.revalidarCantidades();
  }




  cambiarDecimales(n: number) {
    this.decimalesVisualizacion = Number(n);
  }

  // helper
  mostrarTruncado(ctrl: AbstractControl): string {
    return new TruncarDecimalesPipe().transform(ctrl.value, this.decimalesVisualizacion);
  }


  // Devuelve el valor TRUNCADO (no redondeado) para pintar en el input
  displayTruncado(ctrl: AbstractControl | null): string {
    if (!ctrl) return '';
    let v = ctrl.value;

    // Extrae el valor real si es un objeto
    if (v && typeof v === 'object') {
      v = v.valor ?? v.value ?? Object.values(v)[0] ?? '';
    }

    if (v === null || v === undefined || v === '') return '';
    const n = Number(v);
    if (isNaN(n)) return String(v);
    const f = Math.pow(10, this.decimalesVisualizacion);
    return (Math.trunc(n * f) / f).toFixed(this.decimalesVisualizacion);
  }

  // Solo escribe en el control si el usuario cambió el texto respecto al truncado mostrado
  onBlurEditable(ctrl: AbstractControl | null, event: Event) {
    if (!ctrl) return;
    const raw = (event.target as HTMLInputElement).value?.trim();
    if (raw === '' || raw === null) { ctrl.setValue(null); return; }

    const n = Number(raw.replace(/,/g, ''));
    if (isNaN(n)) return;

    // Valor truncado que estaba viendo el usuario
    const actual = Number(ctrl.value);
    const f = Math.pow(10, this.decimalesVisualizacion);
    const truncadoActual = Math.trunc(actual * f) / f;

    // Si no tocó nada (solo vio el truncado), no pisamos el valor real
    if (Math.abs(n - truncadoActual) < 1e-9) return;

    ctrl.setValue(n);
  }

  // Limita el número a máximo 5 decimales (truncando, no redondeando) mientras el usuario escribe
  limitar5Decimales(event: Event): void {
    const input = event.target as HTMLInputElement;
    const raw = input.value;
    if (raw === '' || raw === null) return;

    // Reemplaza coma por punto por si el usuario escribe con coma
    const normalizado = raw.replace(',', '.');

    // Si no es un número válido (aún escribiendo "1." o "1.2"), no forzamos
    if (!/^-?\d*(\.\d*)?$/.test(normalizado)) {
      input.value = normalizado.replace(/[^\d.-]/g, '');
      return;
    }

    const partes = normalizado.split('.');
    if (partes.length === 2 && partes[1].length > 5) {
      // Truncamos a 5 decimales
      input.value = partes[0] + '.' + partes[1].slice(0, 5);
    }
  }

  // Helper para obtener el saldo máximo permitido de un requerimiento




  private escucharCambioCantidad(form: FormGroup): void {
    const cantidadCtrl = form.get('cantidad');
    if (!cantidadCtrl) return;

    cantidadCtrl.valueChanges.subscribe(() => {
      // Revalida el control y propaga al FormArray
      cantidadCtrl.updateValueAndValidity({ onlySelf: false, emitEvent: true });
      this.formEquipo.updateValueAndValidity({ onlySelf: false, emitEvent: true });
      this.cdRef.detectChanges();
    });
  }


  private sincronizarTipoItem(
    idFila: any,
    indRep: any,
    nuevoTipo: string,
    formOrigen: FormGroup
  ): void {
    const filasItem = this.obtenerFilasPorRequerimiento(idFila, indRep);

    for (const fila of filasItem) {
      const ctrl = fila.get('tipo');
      if (!ctrl) continue;

      if (fila === formOrigen) continue; // la de origen ya tiene el valor

      // Evitar bucles: setValue con emitEvent false
      ctrl.setValue(nuevoTipo, { emitEvent: false });

      // Reaplicar reglas de habilitación/deshabilitación de controles
      this.aplicarReglasPorTipo(fila, nuevoTipo, idFila, indRep);

      // Revalidar cada fila y propagar
      fila.updateValueAndValidity({ onlySelf: false, emitEvent: true });
    }

    // Revalidar el FormArray completo
    this.formEquipo.updateValueAndValidity({ onlySelf: false, emitEvent: true });
    this.cdRef.detectChanges();
  }

  private aplicarReglasPorTipo(form: FormGroup, nuevoTipo: string, idFila: any, indRep: any = null, sobrescribir = true): void {
    const cantidadCtrl = form.get('cantidad');
    const precioCtrl = form.get('precio_unitario');
    const totalCtrl = form.get('total_registrado');
    const tiempoCtrl = form.get('tiempo_registrado');
    const parcialCtrl = form.get('parcial');

    if (nuevoTipo === 'GLOBAL') {
      if (sobrescribir) {
        const idGrupo = form.get('id_grupo')?.value;
        const filaReqIndex = this.fila_requerimiento?.value;
        const requerimiento =
          (filaReqIndex !== null && filaReqIndex !== '' && this.tablaRequerimientos[filaReqIndex]) ||
          this.tablaRequerimientos.find(req =>
            Number(req.idgrupo) === Number(idGrupo) &&
            Number(req.idfila) === Number(idFila) &&
            (Number(req.indrep) || 0) === (Number(indRep) || 0));

        const cantInicial = Number(requerimiento?.cantidad ?? cantidadCtrl?.value) || 0;
        const precioInicial = Number(requerimiento?.precio ?? precioCtrl?.value) || 0;
        const totalInicial = Number(requerimiento?.parcial ?? (cantInicial * precioInicial)) || 0;

        cantidadCtrl?.setValue(cantInicial, { emitEvent: false });
        precioCtrl?.setValue(precioInicial, { emitEvent: false });
        totalCtrl?.setValue(totalInicial, { emitEvent: false });
        tiempoCtrl?.setValue(cantInicial, { emitEvent: false });
        parcialCtrl?.setValue(totalInicial, { emitEvent: false });
      }
      cantidadCtrl?.disable({ emitEvent: false });
      precioCtrl?.disable({ emitEvent: false });
    } else {
      cantidadCtrl?.enable({ emitEvent: false });
      precioCtrl?.enable({ emitEvent: false });
    }
    totalCtrl?.disable({ emitEvent: false });
    form.updateValueAndValidity({ emitEvent: false });
  }

  /** ¿Algún equipo del ítem (modal o global) tiene registros en planilla? */
  public itemTieneDesagregados(idFila: any, indRep: any): boolean {
    const modal = this.obtenerFilasPorRequerimiento(idFila, indRep)
      .some(f => (f.get('desagregadosCompleto')?.value || []).length > 0);

    const global = this.obtenerEquiposGlobalesPorRequerimiento(idFila, indRep)
      .some(e => (e.desagregadosCompleto || []).length > 0);

    return modal || global;
  }

  private cantidadRequerida(idFila: any, indRep: any): number {
    const act = this.tablaRegActividades[this.filSelRegAct];
    return this.reqCompletos
      .filter(r =>
        Number(r.idgrupo) === Number(act?.idgrupo) &&
        Number(r.idfila) === Number(idFila) &&
        (Number(r.indrep) || 0) === (Number(indRep) || 0))
      .reduce((s, r) => s + (Number(r.cantidad) || 0), 0);
  }

  /** Cantidad ya usada por OTROS equipos del mismo requerimiento (BD + modal) */
  private cantidadOcupadaPorOtros(actual: AbstractControl): number {
    const act = this.tablaRegActividades[this.filSelRegAct];
    const idFila = Number(actual.get('id_fila')?.value);
    const indRep = Number(actual.get('ind_rep')?.value) || 0;

    // equipos que el modal ya representa (o eliminó): se leen del modal, no de la BD
    const idsModal = new Set<number>();
    this.equipos.controls.forEach(c => {
      const id = Number(c.get('id_equipo')?.value);
      if (id) idsModal.add(id);
    });
    this.idEquiposEliminar.forEach(id => idsModal.add(Number(id)));

    const enBD = this.tablaServiciosCompleto
      .filter(e =>
        e.index_elemento !== 0 &&
        Number(e.id_grupo) === Number(act?.idgrupo) &&
        Number(e.id_registro) === Number(this.id_registro) &&
        Number(e.id_fila) === idFila &&
        (Number(e.ind_rep) || 0) === indRep &&
        !idsModal.has(Number(e.id_equipo)))
      .reduce((s, e) => s + (Number(e.cantidad) || 0), 0);

    const enModal = this.equipos.controls
      .filter(c => c !== actual &&
        Number(c.get('id_fila')?.value) === idFila &&
        (Number(c.get('ind_rep')?.value) || 0) === indRep)
      .reduce((s, c) => s + (Number(c.get('cantidad')?.value) || 0), 0);

    return enBD + enModal;
  }

  maxPermitido(fg: AbstractControl): number {
    const req = this.cantidadRequerida(fg.get('id_fila')?.value, fg.get('ind_rep')?.value);
    return Math.max(0, req - this.cantidadOcupadaPorOtros(fg));
  }

  /** Validador dinámico: recalcula el tope en cada validación */
  validadorTope = (control: AbstractControl): ValidationErrors | null => {
    const fg = control.parent;
    const valor = Number(control.value);
    if (!fg || isNaN(valor) || valor <= 0) return null; // required/min ya lo cubren
    const max = this.maxPermitido(fg);
    return valor - max > 1e-9 ? { excedeTope: Number(max.toFixed(5)) } : null;
  };

  revalidarCantidades() {
    this.equipos.controls.forEach(c => c.get('cantidad')?.updateValueAndValidity({ emitEvent: false }));
  }

  onCantidadInput(equipo: AbstractControl) {
    equipo.get('cantidad')?.markAsTouched();
    this.revalidarCantidades(); // al cambiar una fila, el tope de las hermanas también cambia
  }

  private get actividadActiva() {
    return this.tablaRegActividades[this.filSelRegAct];
  }

  private sumarDiasHorasDetalle(h?: string): number {
    if (!h) return 0;
    return h.split('/').reduce((s, r) => s + (parseFloat(r.split('|')[2]) || 0), 0);
  }

  private diasEnFormulario(): number {
    return this.tiempos.controls.reduce(
      (acc, c) => acc + (Number(c.get('tiempo')?.value) || 0), 0);
  }

  private calcularUtilizado(fila: any): number {
    const idActual = this.id_desagregado.value ? String(this.id_desagregado.value) : null;
    const fechaActual = this.fechaRegistroActual(fila);
    const vistos = new Set<string>();

    // registros guardados del equipo, sin el que se está editando y sin duplicados
    const otros = (fila?.desagregadosCompleto || []).filter((d: any) => {
      const id = String(d.id_desagregado ?? '');
      if (id) {
        if (vistos.has(id)) return false;
        vistos.add(id);
      }
      if (idActual && id === idActual) return false;
      const fReg = String(d.fecha || '').split('T')[0];
      if (fechaActual && fReg === fechaActual) return false;
      return true;
    });

    // ── MES y GLOBAL: no se suma; si hay algún registro, se considera toda la cantidad requerida ──
    if (fila?.tipo === 'MES' || fila?.tipo === 'GLOBAL') {
      const hayActual =
        this.diasEnFormulario() > 0 ||
        (fila.tipo === 'GLOBAL' && !!idActual);   // GLOBAL puede guardarse solo con la fecha
      const tieneRegistro = hayActual || otros.length > 0;
      return tieneRegistro ? (Number(fila.cantidad) || 0) : 0;
    }

    // ── H-M y DIA: sí se suma (registro en edición + los demás) ──
    return (Number(this.horas_dia.value) || 0) +
      otros.reduce((a: number, d: any) => a + (Number(d.horas_dia) || 0), 0);
  }

  private fechaRegistroActual(fila: any): string | null {
    const dias = this.calendarioFiltrado?.dias;
    let f: string | null = null;
    if (fila?.tipo === 'H-M' || fila?.tipo === 'DIA') {
      f = dias?.[this.celdaSel[1]]?.fecha ?? null;
    } else if (fila?.tipo === 'MES') {
      f = dias?.[0]?.fecha ?? null;
    } else {
      f = this.fechaRegistroGlobal.value || null;
    }
    return f ? String(f).split('T')[0] : null;
  }

  private refrescarUtilizadoYSaldo(fila: any): void {
    const total = this.calcularUtilizado(fila);
    this.tiempo_utilizado.setValue(total, { emitEvent: false });
    this.saldo_utilizar.setValue((Number(this.tiempo_programado.value) || 0) - total, { emitEvent: false });
  }

  private mayorFecha(a?: string | null, b?: string | null): string {
    if (!a) return b || ''; if (!b) return a; return a > b ? a : b;
  }

  private menorFecha(a?: string | null, b?: string | null): string {
    if (!a) return b || ''; if (!b) return a; return a < b ? a : b;
  }

  get errorFechaAsignada(): string | null {
    if (this.tipoSeleccionado !== 'GLOBAL') return null;
    const f = (this.fechaRegistroGlobal.value || '').split('T')[0];
    if (!f) return null;

    const min = this.obtenerMinFechaGlobal();
    const max = this.obtenerMaxFechaGlobal();
    if ((min && f < min) || (max && f > max)) {
      return 'La fecha está fuera del rango del proyecto';
    }

    const periodos = this.tiempos.controls
      .map(c => ({ ini: c.get('fechaInicio')?.value, fin: c.get('fechaFin')?.value }))
      .filter(p => p.ini && p.fin);

    if (!periodos.length) return 'Registre al menos un periodo antes de asignar la fecha';
    return periodos.some(p => f >= p.ini && f <= p.fin)
      ? null
      : 'La fecha asignada debe estar dentro de alguno de los periodos registrados';
  }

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

  /** Total registrado; en la fila seleccionada de la subvista 2 incluye lo que se está editando */
  private totalParaExceso(row: any, i: number): number {
    if (this.subvista === 2 && this.selFilPlan === i) {
      return this.calcularUtilizado(row);
    }
    return this.totalRegistradoGuardado(row);
  }

  excedeRegistro(row: any, i: number): boolean {
    if (!row || row.item === 0) return false;
    if (row.tipo !== 'H-M' && row.tipo !== 'DIA') return false;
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

  private fechaIso(f: any): string {
    return String(f || '').split('T')[0];
  }

  /** Registro ya existente del equipo para esa fecha (GLOBAL: el único registro del equipo) */
  private buscarDesagregadoExistente(row: any, fechaPayload: string): any | null {
    const lista = row?.desagregadosCompleto || [];
    if (row?.tipo === 'GLOBAL') {
      return row.valorGlobal || lista[0] || null;
    }
    const f = this.fechaIso(fechaPayload);
    return lista.find((d: any) => this.fechaIso(d.fecha) === f) || null;
  }

  private upsertDesagregado(arr: any[], obj: any): any[] {
    const sinElMismo = (arr || []).filter(
      d => String(d.id_desagregado) !== String(obj.id_desagregado)
    );
    return [...sinElMismo, obj];
  }

  private async autoGuardarSiHayCambios(): Promise<boolean> {
    if (!this.equipoEditado) return true;

    this.evitandoDobleEjecucion = true;   // se activa de forma síncrona
    try {
      const ok = await this.guardarActualizarCambiosDesagregado(true);
      return ok !== false;
    } catch (err) {
      console.error('Error durante autoguardado:', err);
      return false;
    } finally {
      this.evitandoDobleEjecucion = false;
    }
  }
}

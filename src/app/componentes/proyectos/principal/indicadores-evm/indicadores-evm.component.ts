import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { SwalService } from 'src/app/servicios/swal.service';
import { PrincipalService } from 'src/app/servicios/principal.service';
import { RecursosHumanosService } from 'src/app/servicios/recursoshumanos.service';
import * as moment from 'moment';
import { UntypedFormGroup } from '@angular/forms';
import { SubcontratosService } from 'src/app/servicios/subcontratos.service';
import { ToastrService } from 'ngx-toastr';
export interface filaProgramacion {
  descripcion?: string;
  fechafin: string;
  fechaini: string;
  referencia: string;
  referenciados: any;
  restriccion: any;
  restriccion2: any;
  condini: any;
  condfin: any;
  parcial?: any;
  hijos: any;
  hijos_uid: any;
  detalle_partida?: any;
  predecesor: boolean;
  nroclick: number;
  editarRest: boolean;
  editarCua?: boolean;
  editarDur: boolean;
  editarFF?: boolean;
  editarFI: boolean;
  editarPred: boolean;
  editarDescrip: boolean;
  indice_ref_hito: any;
  fechafinBD?: boolean;
  fechainiBD?: boolean;
  idgantt: number;
  filaEditada: boolean;
  cuadrillaMO?: any;
  cuadrillaEQ?: any;
  cuadrillaMO1?: any;
  cuadrillaEQ1?: any;
  diasHabilesValido: boolean;
  duracion: number;
  unidad?: string;
  cuadrilla: number;
  metrado: number;
  rendimiento: number;
  tiempoUnitario: number;
  duraciontot: number;
  duracionreq: number;
  icomost?: number;
  id_proyecto?: number;
  id_unidad?: any;
  id_usuario?: any;
  ind: number;
  ind2: number;
  indice: number;
  item?: string;
  mostrar?: number;
  nivel?: number;
  uid: number;
  meses?: any[];
}
export interface FilaEvm {
  id: string;
  nombre: string;
  fecha: string;
  // Datos Base
  vpMensual: number;
  vpPorcentaje: number;
  evMensual: number;
  evPorcentaje: number;
  acMensual: number;
  acPorcentaje: number;
  // Calculados (Derecha)
  sv: number;
  spi: number;
  estadoSpi: string;
  cv: number;
  cpi: number;
  estadoCpi: string;
  sci: number;
  estadoSci: string;
}

export interface ValorPlanificadoMes {
  anio: number;
  mes: number;
  mesNombre: string;
  montoMensual: number;
  montoAcumulado: number;
  porcentajeMensual: number;
  porcentajeAcumulado: number;
}

export interface ValorPlanificadoTotal {
  totalProyecto: number;
  totalPorcentaje: number;
  meses: ValorPlanificadoMes[];
}

export interface FilaPartidaEvm {
  id: string;
  item: string;
  descripcion: string;
  unidad: string;
  parcial: number;
  nivel: number;
  esGrupo: boolean;
  meses: number[];

  // --- CAMPOS PARA LA TABLA ---
  metradoTotal?: number;
  acu?: number;
  metradoProgramado?: number;
  metradoEjecutado?: number;

  // --- NUEVOS CAMPOS PARA FECHAS Y DURACIÓN ---
  fechaini?: string | null;
  fechafin?: string | null;
  duracion?: number;
  diasHabilesTotales?: number;
  diasHabilesPorMes?: number[];
  // --------------------------------------------

  vpTotal: number;
  evTotal?: number;
  acTotal?: number;
  sv?: number;
  cv?: number;
  spi?: number;
  cpi?: number;
  sci?: number;
  estadoSpi?: string;
  estadoCpi?: string;
  estadoSci?: string;
  tieneHijos?: boolean;
  mostrar?: boolean;
}

export interface FilaResumenSemanal {
  nombre: string;
  valorPlanificado: number;
  valorGanado: number;
  valorReal: number;
  sv: number;
  cv: number;
}

export interface filaAcue {
  id_proyecto: number;
  indice: number;
  tipo: number;
  ind_gp: number;
  fecha: string;
  mostrar: number;
  descripcion: string;
  unidad: string;
  cuadrilla: number;
  cantidad: number;
  precio: number;
  parcial: number;
  agrupados?: any[]; // <--- Arreglo para almacenar los objetos originales del backend
  esCabecera?: boolean;
}

@Component({
  selector: 'app-indicadores-evm',
  templateUrl: './indicadores-evm.component.html',
  styleUrls: ['./indicadores-evm.component.scss']
})
export class IndicadoresEvmComponent implements OnInit {
  partidaSeleccionada = null
  colores
  arrColoresPresupuesto: string[] = [];
  arrLetrasPresupuesto: string[] = [];
  @Input() set tabproyecto(value: any) {
    this.idProyecto = value.get('id_proyecto').value;
    const aspectosGen = value.get('aspectos_generales') as UntypedFormGroup;
    const datosproy = aspectosGen.get('datos_proyecto') as UntypedFormGroup;
    const datosrec = aspectosGen.get('datos_recuperado') as UntypedFormGroup;

    this.simbolo = datosrec.value.simbolo;

    const coloresStr = value.get('aspectab').value;
    if (coloresStr) {
      this.aspectos = JSON.parse(coloresStr);

      // Separamos los strings por el pipe '|'
      if (this.aspectos.colorPresupuesto) {
        this.arrColoresPresupuesto = this.aspectos.colorPresupuesto.split('|');
      }
      if (this.aspectos.letraPresupuesto) {
        this.arrLetrasPresupuesto = this.aspectos.letraPresupuesto.split('|');
      }
    }
  }
  trackByItem(index: number, item: FilaPartidaEvm) {
    return item.item;
  }
  subvista = 1
  mostrar_carga_todo = false
  scrollbut = false;
  datosTabla: FilaEvm[] = [];
  valorPlanificado: ValorPlanificadoTotal | null = null;
  @Input() idProyecto: any = null;
  totalVP: number = 0;
  totalEV: number = 0;
  totalAC: number = 0;
  totalSV: number = 0;
  totalCV: number = 0;
  simbolo = 'S/';
  dec_parcial = 2;
  arrayMeses: string[] = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  configuracionEVM: {
    SCI: any[],
    CPI: any[],
    SPI: any[]
  } = { SCI: [], CPI: [], SPI: [] };
  listaEstadosLeyenda: any[] = [];
  private obtenerConfiguracionPorDefecto(tipo: number): any[] {
    switch (tipo) {
      case 3: return [ // SCI
        { rango: '> 1.15', estado: 'Excelente' },
        { rango: '1.05 – 1.15', estado: 'Óptimo' },
        { rango: '0.95 – 1.05', estado: 'Estable' },
        { rango: '0.85 – 0.95', estado: 'Riesgo' },
        { rango: '< 0.85', estado: 'Crítico' }
      ];
      case 4: return [ // CPI
        { rango: '> 1.20', estado: 'Muy eficiente' },
        { rango: '1.05 – 1.20', estado: 'Óptimo' },
        { rango: '0.95 – 1.05', estado: 'Normal' },
        { rango: '0.85 – 0.95', estado: 'Alerta' },
        { rango: '< 0.85', estado: 'Crítico' }
      ];
      case 5: return [ // SPI
        { rango: '> 1.20', estado: 'Muy adelantado' },
        { rango: '1.05 – 1.20', estado: 'Adelantado' },
        { rango: '0.95 – 1.05', estado: 'En línea' },
        { rango: '0.85 – 0.95', estado: 'Atraso leve' },
        { rango: '< 0.85', estado: 'Atraso crítico' }
      ];
      default: return [];
    }
  }
  private _programacionVersion: filaProgramacion[] = [];
  private _mesesHeader: any[] = [];
  private evPorMes: Record<string, number> = {};
  private evCargado = false;
  private _feriados: Set<string> = new Set();
  private _noLaborables: string[] = [];

  @Input() set programacionVersion(value: filaProgramacion[] | null) {
    this._programacionVersion = value ?? [];
    this.recalcularValorPlanificado();
  }

  get programacionVersion(): filaProgramacion[] {
    return this._programacionVersion;
  }

  @Input() set mesesHeaderInput(value: any[] | null) {
    this._mesesHeader = value ?? [];
    this.recalcularValorPlanificado();
  }

  get mesesHeaderInput(): any[] {
    return this._mesesHeader;
  }

  versionActual: string | number = 0;
  private cacheValorPlanificado = new Map<string | number, ValorPlanificadoTotal>();
  versions: any[] = [];
  versionSel: any = 0;
  private acPorMes: Record<string, number> = {};
  private acCargado = false;
  vistaActual: number = 1;
  chartCurvaS: any;
  chartCPI: any;
  chartSPI: any;
  chartOptionsBase = {
    responsive: true,
    maintainAspectRatio: false,
    legend: { position: 'bottom' },
    tooltip: { mode: 'index', intersect: false }
  };
  subvistaPanel: number = 1;
  mostrarLeyendas: boolean = true;
  datosPartidas: FilaPartidaEvm[] = [];
  totalParcialPartidas = 0;
  totalesMensualesPartidas: number[] = [];
  datosResumenSemanal: FilaResumenSemanal[] = [];
  resumenCostos = { cv: 0, cvAcum: 0, cpi: 0 };
  resumenCronograma = { sv: 0, svAcum: 0, spi: 0 };
  titulo1: string = '';
  titulo1color: string = '';
  titulo1letra: string = '';
  aspectos: any;
  mesesDisponibles: any[] = [];
  mesSeleccionado: any = null;
  mostrarTablaInferior: boolean = false;
  metradosPorMes: Record<string, { programado: number, ejecutado: number }> = {};
  private resumenMesCache = new Map<string, any>();
  tablaAcueMes: filaAcue[] = [];
  totalAcueMes = 0;
  resumenMesCargado = false;
  diasResumenMes: any[] = [];
  registroAnteriorMes: any = {
    metradoProgramado: 0, metradoEjecutado: 0,
    pv: 0, ev: 0, ac: 0,
    cv: 0, cvAcum: 0, cpi: 0,
    sv: 0, svAcum: 0, spi: 0
  };
  totalMetradoMes = 0;
  totalMetradoProgramadoMes = 0;
  totalMetradoEjecutadoMes = 0;
  totalPVMes = 0;
  totalEVMes = 0;
  totalACMes = 0;
  totalCVMes = 0;
  totalSVMes = 0;
  cpiMes = 0;
  spiMes = 0;

  private readonly NOMBRES_DIA = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];

  private esDiaHabil(fecha: moment.Moment): boolean {
    const key = fecha.format('YYYY-MM-DD');
    if (this._feriados.has(key)) return false;
    const nombre = this.NOMBRES_DIA[fecha.day()];
    return !this._noLaborables.includes(nombre);
  }

  constructor(private toaster: ToastrService,
    private principalService: PrincipalService,
    private recursosHumanosService: RecursosHumanosService,
    private subcontratosService: SubcontratosService,
    private cdRef: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    if (this.idProyecto !== null) {
      this.mostrar_carga_todo = true
      await this.cargarConfiguracionEVM();
      await this.cargarVersiones();
      this.mostrar_carga_todo = false
    }
  }

  pintar() {
    try {
      // La directiva espera que le pasemos las propiedades por separado o el objeto entero
      this.titulo1 = this.aspectos.color1;
      this.titulo1color = this.aspectos.color1;
      this.titulo1letra = this.aspectos.letra1;
    } catch (error) {
      console.error('Error al pintar', error);
    }
  }

  ngOnDestroy(): void {

  }

  async cargarConfiguracionEVM() {
    try {
      const res = await this.subcontratosService.listarIncidencia({
        id_proyecto: this.idProyecto,
        id_registro: 0
      });

      // Filtramos
      let sciBD = res.filter((r: any) => r.tipo === 3);
      let cpiBD = res.filter((r: any) => r.tipo === 4);
      let spiBD = res.filter((r: any) => r.tipo === 5);

      this.configuracionEVM.SCI = sciBD.length > 0 ? sciBD : this.obtenerConfiguracionPorDefecto(3);
      this.configuracionEVM.CPI = cpiBD.length > 0 ? cpiBD : this.obtenerConfiguracionPorDefecto(4);
      this.configuracionEVM.SPI = spiBD.length > 0 ? spiBD : this.obtenerConfiguracionPorDefecto(5);

      // Ordenar (como vimos en la respuesta anterior)
      const ordenarRangos = (arr: any[]) => arr.sort((a, b) => {
        const numA = parseFloat(a.rango.replace(/[^\d.]/g, '')) || 0;
        const numB = parseFloat(b.rango.replace(/[^\d.]/g, '')) || 0;
        return numB - numA;
      });

      this.configuracionEVM.SCI = ordenarRangos(this.configuracionEVM.SCI);
      this.configuracionEVM.CPI = ordenarRangos(this.configuracionEVM.CPI);
      this.configuracionEVM.SPI = ordenarRangos(this.configuracionEVM.SPI);


      this.listaEstadosLeyenda = this.configuracionEVM.SCI.map((conf: any) => {
        let desc = conf.interpretacion;
        if (!desc || desc.trim() === '') {
          if (conf.estado === 'Excelente') desc = 'Óptimo desempeño';
          else if (conf.estado === 'Óptimo') desc = 'Buen desempeño global';
          else if (conf.estado === 'Estable') desc = 'Dentro de lo esperado';
          else if (conf.estado === 'Riesgo') desc = 'Desviación moderada';
          else if (conf.estado === 'Crítico') desc = 'Problemas serios';
          else desc = 'Estado del indicador';
        }

        return {
          estado: conf.estado,
          descripcion: desc,
          colorClase: this.obtenerClaseEstado(conf.estado)
        };
      });

    } catch (error) {
      console.error('Error al cargar configuración EVM', error);
      this.configuracionEVM.SCI = this.obtenerConfiguracionPorDefecto(3);
      this.configuracionEVM.CPI = this.obtenerConfiguracionPorDefecto(4);
      this.configuracionEVM.SPI = this.obtenerConfiguracionPorDefecto(5);

      // Fallback de la leyenda
      this.listaEstadosLeyenda = this.obtenerConfiguracionPorDefecto(3).map((conf: any) => ({
        estado: conf.estado,
        descripcion: 'Configuración por defecto',
        colorClase: this.obtenerClaseEstado(conf.estado)
      }));
    }
  }

  async cargarVersiones() {
    // this.mostrar_carga_todo = true
    const res = await this.recursosHumanosService.listarVersionProgramacion({ id_proyecto: this.idProyecto });
    this.versions = [{ id_version: 0, descripcion: 'Base (No Editable)' }, ...(res ?? [])];
    this.versionSel = this.versions[this.versions.length - 1].id_version; // la última por defecto
    await this.cargarVP(this.versionSel);
    // this.mostrar_carga_todo = false
  }

  async onCambioVersion(version: any) {
    await this.cargarVP(version);
  }

  private calcularTotalesValorizado(rows: any[], proyecto: any, feriados: Set<string>, noLab: string[]) {
    const nombres = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
    const esHabil = (m: moment.Moment) =>
      !feriados.has(m.format('YYYY-MM-DD')) && !noLab.includes(nombres[m.day()]);

    const partidas = rows.filter(r => r.unidad && !r.indice_ref_hito && r.fechaini && r.fechafin);

    // rango de meses
    let min = moment(proyecto.fecha_inicio).startOf('month');
    let max = moment(proyecto.fecha_culmina).startOf('month');
    for (const r of partidas) {
      const a = moment(r.fechaini).startOf('month');
      const b = moment(r.fechafin).startOf('month');
      if (a.isBefore(min)) min = a;
      if (b.isAfter(max)) max = b;
    }

    const mesesHeader: any[] = [];
    const idx = new Map<string, number>();
    for (let m = min.clone(); !m.isAfter(max); m.add(1, 'month')) {
      idx.set(m.format('YYYY-MM'), mesesHeader.length);
      mesesHeader.push({ mes: m.month() + 1, anio: m.year() });
    }

    const totales = new Array<number>(mesesHeader.length).fill(0);
    const dec = Number(this.dec_parcial) || 2;

    for (const r of partidas) {
      const ini = moment(r.fechaini), fin = moment(r.fechafin);
      const porMes = new Map<string, number>(); // días hábiles por mes
      let diasTotal = 0;
      for (const d = ini.clone(); !d.isAfter(fin, 'day'); d.add(1, 'day')) {
        if (!esHabil(d)) continue;
        const k = d.format('YYYY-MM');
        porMes.set(k, (porMes.get(k) ?? 0) + 1);
        diasTotal++;
      }
      if (!diasTotal) continue;
      const parcial = Number(r.parcial) || 0;
      porMes.forEach((dias, k) => {
        const monto = Number(((parcial / diasTotal) * dias).toFixed(dec)); // redondeo por partida-mes, igual que programación
        totales[idx.get(k)!] += monto;
      });
    }
    return { mesesHeader, totales };
  }

  calcularFila(fila: FilaEvm): FilaEvm {
    fila.sv = this.round2(fila.evMensual - fila.vpMensual);
    fila.spi = fila.vpMensual !== 0 ? this.round2(fila.evMensual / fila.vpMensual) : null;
    fila.estadoSpi = fila.spi !== null ? this.obtenerEstadoSPI(fila.spi) : '';

    fila.cv = this.round2(fila.evMensual - fila.acMensual);
    fila.cpi = fila.acMensual !== 0 ? this.round2(fila.evMensual / fila.acMensual) : null;
    fila.estadoCpi = fila.cpi !== null ? this.obtenerEstadoCPI(fila.cpi) : '';

    fila.sci = fila.spi !== null && fila.cpi !== null ? this.round2(fila.spi * fila.cpi) : null;
    fila.estadoSci = fila.sci !== null ? this.obtenerEstadoSCI(fila.sci) : '';

    return fila;
  }

  calcularTotales(): void {
    let vp = 0, ev = 0, ac = 0;
    for (let i = 0; i < this.datosTabla.length; i++) {
      const f = this.datosTabla[i];
      if (f.id === 'total') continue;
      vp += f.vpMensual;
      ev += f.evMensual;
      ac += f.acMensual;
    }
    this.totalVP = this.round2(vp);
    this.totalEV = this.round2(ev);
    this.totalAC = this.round2(ac);
    this.totalSV = this.round2(this.totalEV - this.totalVP);
    this.totalCV = this.round2(this.totalEV - this.totalAC);
  }

  calcularValorPlanificado(
    programacion: filaProgramacion[],
    mesesHeader: any[]
  ): ValorPlanificadoTotal {

    const n = mesesHeader.length;
    if (n === 0 || programacion.length === 0) {
      return { totalProyecto: 0, totalPorcentaje: 100, meses: [] };
    }

    // 1) Acumular en una sola pasada
    const totalesMes = new Array<number>(n).fill(0);

    for (let p = 0, len = programacion.length; p < len; p++) {
      const row = programacion[p];
      if (!row.unidad || !row.meses) continue;

      const mesesRow = row.meses;
      const max = Math.min(n, mesesRow.length);
      for (let i = 0; i < max; i++) {
        const m = mesesRow[i];
        if (m && m.monto) {
          totalesMes[i] += m.monto;
        }
      }
    }

    // 2) Redondeo diferido (1 sola pasada)
    const dec = this.dec_parcial ?? 2;
    const factor = Math.pow(10, dec);
    for (let i = 0; i < n; i++) {
      totalesMes[i] = Math.round(totalesMes[i] * factor) / factor;
    }

    // 3) Total global
    let sumaTotal = 0;
    for (let i = 0; i < n; i++) sumaTotal += totalesMes[i];
    const totalRed = Math.round(sumaTotal * factor) / factor;

    // 4) Armar meses
    const meses: ValorPlanificadoMes[] = new Array(n);
    let acumulado = 0;

    for (let i = 0; i < n; i++) {
      const monto = totalesMes[i];
      acumulado += monto;
      const acumuladoRed = Math.round(acumulado * factor) / factor;

      const h = mesesHeader[i];
      const mesNum = Number(h?.mes ?? h?.month ?? 0);
      const anio = Number(h?.anio ?? h?.year ?? 0);

      meses[i] = {
        anio,
        mes: mesNum,
        mesNombre: this.arrayMeses[mesNum - 1] ?? '',
        montoMensual: monto,
        montoAcumulado: acumuladoRed,
        porcentajeMensual: totalRed > 0 ? Math.round((monto / totalRed) * 10000) / 100 : 0,
        porcentajeAcumulado: totalRed > 0 ? Math.round((acumuladoRed / totalRed) * 10000) / 100 : 0,
      };
    }

    return { totalProyecto: totalRed, totalPorcentaje: 100, meses };
  }

  recalcularValorPlanificado(): void {
    if (!this._programacionVersion?.length || !this._mesesHeader?.length) {
      return;
    }

    const key = String(this.versionActual);
    let vp = this.cacheValorPlanificado.get(key);

    if (!vp) {
      vp = this.calcularValorPlanificado(this._programacionVersion, this._mesesHeader);
      this.cacheValorPlanificado.set(key, vp);
    }

    this.valorPlanificado = vp;
    this.sincronizarTablaConVP(vp);

    // ✅ Solo reconstruir si ya se está mostrando la subvista 2
    if (this.subvista === 2 && this.datosPartidas.length) {
      this.construirTablaPartidas();
    }
  }

  private sincronizarTablaConVP(vp: ValorPlanificadoTotal): void {
    const totalVP = vp.totalProyecto;
    const filasMeses = this.datosTabla.filter(f => f.id !== 'total');

    if (this.datosTabla.length === 0 || filasMeses.length !== vp.meses.length) {
      // Crear filas desde los meses planificados
      this.datosTabla = vp.meses.map((m, i) => {
        const clave = this.claveMes(m.anio, m.mes);
        const ev = this.round2(this.evPorMes[clave] ?? 0);
        const ac = this.round2(this.acPorMes[clave] ?? 0); // Obtenemos el AC

        const fila: FilaEvm = {
          id: `mes-${i}`,
          nombre: `${m.mesNombre} ${m.anio}`,
          fecha: clave,
          vpMensual: m.montoMensual,
          vpPorcentaje: m.porcentajeMensual,
          evMensual: ev,
          evPorcentaje: totalVP > 0 ? this.round2((ev / totalVP) * 100) : 0,
          acMensual: ac, // Asignamos el AC
          acPorcentaje: totalVP > 0 ? this.round2((ac / totalVP) * 100) : 0, // Calculamos su %
          sv: 0, spi: 0, estadoSpi: '',
          cv: 0, cpi: 0, estadoCpi: '',
          sci: 0, estadoSci: '',
        };
        return this.calcularFila(fila);
      });
    } else {
      // Ya hay filas: actualiza VP, EV y AC, y recalcula derivados
      for (let i = 0; i < filasMeses.length; i++) {
        const fila = filasMeses[i];
        const m = vp.meses[i];
        const clave = this.claveMes(m.anio, m.mes);
        const ev = this.round2(this.evPorMes[clave] ?? 0);
        const ac = this.round2(this.acPorMes[clave] ?? 0); // Obtenemos el AC

        fila.fecha = clave;
        fila.vpMensual = m.montoMensual;
        fila.vpPorcentaje = m.porcentajeMensual;
        fila.evMensual = ev;
        fila.evPorcentaje = totalVP > 0 ? this.round2((ev / totalVP) * 100) : 0;
        fila.acMensual = ac; // Asignamos el AC
        fila.acPorcentaje = totalVP > 0 ? this.round2((ac / totalVP) * 100) : 0;

        this.calcularFila(fila);
      }
    }

    this.actualizarFilaTotal(totalVP);
    this.calcularTotales();
  }

  private actualizarFilaTotal(totalVP: number): void {
    const idx = this.datosTabla.findIndex(f => f.id === 'total');

    let sumEV = 0, sumAC = 0;
    for (const f of this.datosTabla) {
      if (f.id === 'total') continue;
      sumEV += f.evMensual;
      sumAC += f.acMensual;
    }

    const filaTotal: FilaEvm = {
      id: 'total',
      nombre: 'COSTO DIRECTO',
      fecha: '',
      vpMensual: totalVP,
      vpPorcentaje: 100,
      evMensual: this.round2(sumEV),
      evPorcentaje: totalVP > 0 ? this.round2((sumEV / totalVP) * 100) : 0,
      acMensual: this.round2(sumAC),
      acPorcentaje: totalVP > 0 ? this.round2((sumAC / totalVP) * 100) : 0,
      sv: 0, spi: 0, estadoSpi: '',
      cv: 0, cpi: 0, estadoCpi: '',
      sci: 0, estadoSci: '',
    };
    this.calcularFila(filaTotal);

    if (idx >= 0) {
      this.datosTabla[idx] = filaTotal;
    } else {
      this.datosTabla.unshift(filaTotal);
    }
  }

  async cambioVersion(
    nuevaVersion: string | number,
    programacion: filaProgramacion[],
    mesesHeader: any[]
  ): Promise<void> {
    if (nuevaVersion === this.versionActual
      && this._programacionVersion === programacion
      && this._mesesHeader === mesesHeader) {
      return;
    }

    this.versionActual = nuevaVersion;
    this._programacionVersion = programacion;
    this._mesesHeader = mesesHeader;

    this.mostrar_carga_todo = true;
    try {
      this.recalcularValorPlanificado();
      if (this.subvista === 2) {
        this.construirTablaPartidas();
      }
    } catch (e) {
      console.error(e);
      SwalService.error();
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  private round2(v: number): number {
    return Math.round(v * 100) / 100;
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value ?? 0);
  }

  formatPercent(value: number): string {
    return (value ?? 0).toFixed(1) + '%';
  }

  quitarfoco(element: any): void {
    element.target.blur();
    element.target.parentElement.blur();
  }

  async cambioVista(ind: any): Promise<void> {
    if (ind == this.subvista) return;
    this.subvista = ind;

    if (ind === 2) {
      if (!this.datosPartidas.length) {
        this.construirTablaPartidas();
      }
      this.cargarMesesDisponibles();

      if (this.mesSeleccionado !== null) {
        const m = this.mesesDisponibles[this.mesSeleccionado];
        if (m) {
          const anioMes = this.claveMes(m.anio, m.mes);
          await this.cargarResumenMesEVM(anioMes);
        }
      }
      this.cdRef.detectChanges();
    }
  }

  private async cargarEV(): Promise<void> {
    try {
      const resp = await this.recursosHumanosService.valorEjecutadoPorMes({
        id_proyecto: this.idProyecto
      });
      const mapa: Record<string, number> = {};
      for (const m of (resp?.meses ?? [])) {
        mapa[m.codigo_mes] = Number(m.valor_ejecutado) || 0;
      }
      this.evPorMes = mapa;
      this.evCargado = true;
    } catch (e) {
      console.error('Error al cargar EV:', e);
      this.evPorMes = {};
      this.evCargado = false;   // permite reintentar
    }
  }

  private claveMes(anio: number, mes: number): string {
    return `${anio}-${String(mes).padStart(2, '0')}`;
  }

  async refrescarEV(): Promise<void> {
    this.evCargado = false;
    await this.cargarEV();
    if (this.valorPlanificado) this.sincronizarTablaConVP(this.valorPlanificado);
  }

  async cargarVP(version: any) {
    this.mostrar_carga_todo = true;
    try {
      const key = String(version);

      const evPromise = this.evCargado ? Promise.resolve() : this.cargarEV();
      const acPromise = this.acCargado ? Promise.resolve() : this.cargarAC();
      let vp = this.cacheValorPlanificado.get(key);

      if (!vp) {
        const [proyecto, aspectos, prog] = await Promise.all([
          this.principalService.recuperarDatosProyecto({ id_proyecto: this.idProyecto }),
          this.principalService.ListarAspectosDiasProy({ id_proyecto: this.idProyecto }),
          this.principalService.listarProgramacionProyecto({ id_proyecto: this.idProyecto, version }),
        ]);

        const noLab: string[] = aspectos[0]?.[0]?.nolabo1 ? aspectos[0][0].nolabo1.split('|') : [];
        const feriados = new Set<string>(
          (aspectos[1] ?? []).map((f: any) => moment(f.fecha).format('YYYY-MM-DD'))
        );

        const { mesesHeader, totales } = this.calcularTotalesValorizado(prog[0] ?? [], proyecto, feriados, noLab);

        const filaAgregada: any = { unidad: 'X', meses: totales.map(m => ({ monto: m })) };
        vp = this.calcularValorPlanificado([filaAgregada], mesesHeader);
        this.cacheValorPlanificado.set(key, vp);

        // Guardar programación real y contexto de días hábiles
        this._programacionVersion = prog[0] ?? [];
        this._mesesHeader = mesesHeader;
        this._feriados = feriados;
        this._noLaborables = noLab;
      }

      await Promise.all([evPromise, acPromise]);

      this.versionActual = version;
      this.valorPlanificado = vp;
      this.sincronizarTablaConVP(vp);

      // ✅ Solo construir la tabla de partidas si ya estamos en la subvista 2
      if (this.subvista === 2) {
        this.construirTablaPartidas();
        this.cargarMesesDisponibles();
        const m = this.mesesDisponibles[this.mesSeleccionado];
        if (m) {
          const anioMes = this.claveMes(m.anio, m.mes);
          await this.cargarResumenMesEVM(anioMes);
        }
      }
    } catch (e) {
      console.error(e);
      SwalService.error();
    } finally {
      this.mostrar_carga_todo = false;
    }
  }

  private async cargarAC(): Promise<void> {
    try {
      const resp = await this.recursosHumanosService.valorRealPorMes({
        id_proyecto: this.idProyecto
      });
      const mapa: Record<string, number> = {};
      for (const m of (resp?.meses ?? [])) {
        // Convertimos el código de mes (ej. '2026-07') al monto
        mapa[m.codigo_mes] = Number(m.valor_ejecutado) || 0;
      }
      this.acPorMes = mapa;
      this.acCargado = true;
    } catch (e) {
      console.error('Error al cargar AC:', e);
      this.acPorMes = {};
      this.acCargado = false;
    }
  }

  private evaluarRangoTexto(valor: number, textoRango: string): boolean {
    if (!textoRango) return false;

    // Limpiamos el texto: quitamos espacios, cambiamos el guion largo "–" por el normal "-", y comas por puntos
    const limpio = textoRango.replace(/\s+/g, '').replace('–', '-').replace(',', '.');

    if (limpio.startsWith('>')) {
      const num = parseFloat(limpio.replace('>', ''));
      return valor > num;
    }
    if (limpio.startsWith('<')) {
      const num = parseFloat(limpio.replace('<', ''));
      return valor < num;
    }
    if (limpio.includes('-')) {
      const partes = limpio.split('-');
      const min = parseFloat(partes[0]);
      const max = parseFloat(partes[1]);
      // Usamos >= y <= para cubrir los límites exactos
      return valor >= min && valor <= max;
    }
    return false;
  }

  obtenerEstadoSPI(spi: number): string {
    if (!this.configuracionEVM.SPI.length) return 'Sin configurar';
    // Recorremos la configuración hasta encontrar en qué rango cae
    for (const conf of this.configuracionEVM.SPI) {
      if (this.evaluarRangoTexto(spi, conf.rango)) {
        return conf.estado; // Devuelve 'Muy adelantado', 'Atraso crítico', etc.
      }
    }
    return 'Fuera de rango';
  }

  obtenerEstadoCPI(cpi: number): string {
    if (!this.configuracionEVM.CPI.length) return 'Sin configurar';
    for (const conf of this.configuracionEVM.CPI) {
      if (this.evaluarRangoTexto(cpi, conf.rango)) {
        return conf.estado; // Devuelve 'Muy eficiente', 'Óptimo', etc.
      }
    }
    return 'Fuera de rango';
  }

  obtenerEstadoSCI(sci: number): string {
    if (!this.configuracionEVM.SCI.length) return 'Sin configurar';
    for (const conf of this.configuracionEVM.SCI) {
      if (this.evaluarRangoTexto(sci, conf.rango)) {
        return conf.estado; // Devuelve 'Excelente', 'Riesgo', etc.
      }
    }
    return 'Fuera de rango';
  }

  obtenerClaseEstado(estado: string): string {
    if (!estado) return 'status-normal';
    const e = estado.toLowerCase();

    if (e.includes('excelente') || e.includes('eficiente') || e.includes('adelantado') || e.includes('óptimo')) return 'status-excelente';
    if (e.includes('estable') || e.includes('normal') || e.includes('línea') || e.includes('monitorear')) return 'status-normal';
    if (e.includes('riesgo') || e.includes('alerta') || e.includes('atraso leve') || e.includes('moderada')) return 'status-alerta';
    if (e.includes('crítico') || e.includes('problema') || e.includes('fuerte')) return 'status-critico';

    return 'status-normal';
  }

  cambioVistaGrafico(vista: number) {
    this.vistaActual = vista;
    // Usamos setTimeout para asegurar que el DOM ya se dibujó antes de crear los gráficos
    setTimeout(() => {
      if (vista === 2) this.generarGraficoCurvaS();
      if (vista === 3) {
        this.generarGraficoCPI();
        this.generarGraficoSPI();
      }
    }, 100);
  }

  generarGraficoCurvaS() {
    if (this.chartCurvaS) { this.chartCurvaS.destroy(); this.chartCurvaS = null; }

    const filasMeses = this.datosTabla.filter(f => f.id !== 'total');
    const labels = filasMeses.map(f => f.nombre);

    let acumVP = 0, acumEV = 0, acumAC = 0;
    const dataVP = filasMeses.map(f => { acumVP += f.vpMensual; return acumVP; });
    const dataEV = filasMeses.map(f => { acumEV += f.evMensual; return acumEV; });
    const dataAC = filasMeses.map(f => { acumAC += f.acMensual; return acumAC; });

    this.chartCurvaS = {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Valor Planificado (VP)', data: dataVP, borderColor: '#0056b3', backgroundColor: '#0056b3',
            borderWidth: 2, pointRadius: 5, pointHoverRadius: 7, fill: false, tension: 0.1
          },
          {
            label: 'Valor Ganado (EV)', data: dataEV, borderColor: '#dc3545', backgroundColor: '#dc3545',
            borderWidth: 2, pointRadius: 5, pointHoverRadius: 7, fill: false, tension: 0.1
          },
          {
            label: 'Costo Real (AC)', data: dataAC, borderColor: '#28a745', backgroundColor: '#28a745',
            borderWidth: 2, pointRadius: 5, pointHoverRadius: 7, fill: false, tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 10, padding: 20, font: { size: 12 } } },
          tooltip: {
            backgroundColor: 'rgba(0,0,0,0.8)',
            callbacks: {
              label: function (context: any) {
                let label = context.dataset.label || '';
                if (label) { label += ': '; }
                return label + 'S/ ' + context.parsed.y.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              }
            }
          },
          datalabels: {
            align: 'top', anchor: 'end', color: (context: any) => context.dataset.borderColor,
            font: { size: 9, weight: 'bold' },
            formatter: (value: any) => 'S/ ' + value.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          }
        },
        scales: {
          x: { grid: { display: false } },
          // AQUI ESTA LA MAGIA PARA QUE EL EJE Y SEA DINAMICO Y NO SE VEA AMONTONADO
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => 'S/ ' + value.toLocaleString(),
              maxTicksLimit: 10 // Esto limita la cantidad de lineas horizontales
            },
            grid: { color: '#f0f0f0' }
          }
        }
      }
    };
  }

  generarGraficoCPI() {
    if (this.chartCPI) { this.chartCPI.destroy(); this.chartCPI = null; }

    const filasMeses = this.datosTabla.filter(f => f.id !== 'total' && f.cpi > 0);
    const labels = filasMeses.map(f => f.nombre);
    const dataCPI = filasMeses.map(f => f.cpi);

    this.chartCPI = {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Índice de Rendimiento del Presupuesto (CPI)', data: dataCPI, borderColor: '#c0392b',
          backgroundColor: '#fff', pointBackgroundColor: '#c0392b', pointBorderColor: '#c0392b',
          borderWidth: 2, pointRadius: 4, pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { mode: 'index', intersect: false },
          datalabels: { align: 'top', color: '#c0392b', font: { size: 10, weight: 'bold' } }
        },
        scales: {
          x: { grid: { display: false } },
          // EJE Y DINAMICO PARA CPI
          y: {
            beginAtZero: true,
            ticks: { maxTicksLimit: 15 },
            grid: { color: '#f0f0f0' }
          }
        }
      }
    };
  }

  generarGraficoSPI() {
    if (this.chartSPI) { this.chartSPI.destroy(); this.chartSPI = null; }

    const filasMeses = this.datosTabla.filter(f => f.id !== 'total' && f.spi > 0);
    const labels = filasMeses.map(f => f.nombre);
    const dataSPI = filasMeses.map(f => f.spi);

    this.chartSPI = {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Índice de Rendimiento del Cronograma (SPI)', data: dataSPI, borderColor: '#c0392b',
          backgroundColor: '#fff', pointBackgroundColor: '#c0392b', pointBorderColor: '#c0392b',
          borderWidth: 2, pointRadius: 4, pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { mode: 'index', intersect: false },
          datalabels: { align: 'top', color: '#c0392b', font: { size: 10, weight: 'bold' } }
        },
        scales: {
          x: { grid: { display: false } },
          // EJE Y DINAMICO PARA SPI
          y: {
            beginAtZero: true,
            ticks: { maxTicksLimit: 15 },
            grid: { color: '#f0f0f0' }
          }
        }
      }
    };
  }

  cambiarSubvistaPanel(vista: number) {
    this.subvistaPanel = vista;
    this.cdRef.detectChanges();

    if (vista === 2) {
      this.construirTablaPartidas(); // ← construir tabla por partida
    } else if (vista === 3) {
      this.generarGraficoCPI();
      this.generarGraficoSPI();
    }
  }

  toggleLeyendas() {
    this.mostrarLeyendas = !this.mostrarLeyendas;
  }

  construirTablaPartidas(): void {
    const prog = this._programacionVersion ?? [];
    const mesesCount = this._mesesHeader?.length ?? 0;

    const partidas = prog
      .filter(r => r.descripcion)
      .sort((a, b) => {
        const aParts = (a.item ?? '').split('.').map(Number);
        const bParts = (b.item ?? '').split('.').map(Number);
        for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
          const av = aParts[i] ?? 0;
          const bv = bParts[i] ?? 0;
          if (av !== bv) return av - bv;
        }
        return 0;
      });

    this.datosPartidas = partidas.map(p => {
      const nivel = (p.item ?? '').split('.').length - 1;
      const unidadLimpia = p.unidad ? String(p.unidad).trim() : '';
      const esGrupo = unidadLimpia === '';
      const tieneHijos = partidas.some(child =>
        child.item && p.item && child.item.startsWith(p.item + '.')
      );

      const metradoTotal = Number(p.metrado ?? 0);
      // ✅ El ACU real viene en `precio` (el campo `rendimiento` es rendimiento de producción)
      let acu = Number((p as any).precio ?? 0);
      if (!acu && metradoTotal > 0 && p.parcial) {
        acu = Number(p.parcial) / metradoTotal;
      }
      acu = this.round2(acu);

      const parcial = p.parcial != null
        ? Number(p.parcial)
        : this.round2(metradoTotal * acu);

      const rendimientoProd = Number(p.rendimiento ?? 0);

      const meses = new Array(mesesCount).fill(0);
      const metradosPorMes = new Array<number>(mesesCount).fill(0);
      let diasHabilesTotales = 0;
      const diasHabilesPorMes = new Array<number>(mesesCount).fill(0);

      if (!esGrupo && p.fechaini && p.fechafin && metradoTotal > 0) {
        const fIni = moment(p.fechaini).startOf('day');
        const fFin = moment(p.fechafin).startOf('day');
        const duracionLaborable = Number(p.duracion ?? 0);

        let contados = 0;
        for (const d = fIni.clone(); !d.isAfter(fFin, 'day'); d.add(1, 'day')) {
          if (!this.esDiaHabil(d)) continue;
          if (duracionLaborable > 0 && contados >= duracionLaborable) break;
          contados++;
          diasHabilesTotales++;
          const ym = d.format('YYYY-MM');
          const idxMes = this._mesesHeader.findIndex((h: any) =>
            this.claveMes(h.anio, h.mes) === ym
          );
          if (idxMes >= 0) diasHabilesPorMes[idxMes]++;
        }

        if (diasHabilesTotales > 0) {
          const metradoPorDia = metradoTotal / diasHabilesTotales;
          for (let i = 0; i < mesesCount; i++) {
            if (diasHabilesPorMes[i] === 0) continue;
            metradosPorMes[i] = metradoPorDia * diasHabilesPorMes[i];
            // ✅ PV del mes = ACU × Metrado Programado del mes
            meses[i] = this.round2(acu * metradosPorMes[i]);
          }
        }
      }

      return {
        id: String(p.idgantt ?? p.item),
        indice: Number(p.indice ?? 0),
        item: p.item ?? '',
        descripcion: p.descripcion ?? '',
        unidad: p.unidad ?? '',
        parcial,
        nivel,
        esGrupo,
        tieneHijos,
        mostrar: true,
        meses,
        metradosPorMes,
        diasHabilesTotales,
        diasHabilesPorMes,
        fechaini: p.fechaini ?? null,
        fechafin: p.fechafin ?? null,
        duracion: Number(p.duracion ?? 0),
        rendimiento: rendimientoProd,
        vpTotal: 0,
        evTotal: 0,
        acTotal: 0,
        sv: 0, cv: 0, spi: 0, cpi: 0,
        estadoSpi: '',
        estadoCpi: '',
        estadoSci: '',
        metradoTotal,
        acu,
        metradoProgramado: 0,
        metradoEjecutado: 0,
        metradoPorDia: [] // ✅ Se inicializa para no perder la referencia
      } as any;
    });

    this.calcularTotalesPartidas();
    this.generarResumenSemanal();
    this.cargarMesesDisponibles();
  }

  generarResumenSemanal(): void {
    // Para este ejemplo, dividiremos el total en 4 semanas genéricas basadas en el VP total.
    // Si tuvieras las fechas exactas de los metrados, esto se calcularía por fecha real.
    const semanas = ['Registro Anterior', 'V1', 'V2', 'V3', 'V4'];
    this.datosResumenSemanal = semanas.map((sem, index) => {
      const factor = index === 0 ? 0.2 : 0.2; // Ejemplo: 20% por semana
      const vp = this.round2(this.totalVP * factor);

      // Simulamos un rendimiento
      const ev = this.round2(vp * 1.05); // Ejemplo: ganamos un 5% más
      const ac = this.round2(vp * 0.98); // Ejemplo: gastamos un 2% menos

      return {
        nombre: sem,
        valorPlanificado: vp,
        valorGanado: ev,
        valorReal: ac,
        sv: this.round2(ev - vp),
        cv: this.round2(ev - ac)
      };
    });

    // Calcular totales del resumen
    let cvTotal = 0, svTotal = 0, evTotal = 0, acTotal = 0, vpTotal = 0;
    this.datosResumenSemanal.forEach(d => {
      cvTotal += d.cv;
      svTotal += d.sv;
      evTotal += d.valorGanado;
      acTotal += d.valorReal;
      vpTotal += d.valorPlanificado;
    });

    this.resumenCostos = {
      cv: cvTotal,
      cvAcum: cvTotal, // Aquí podrías sumar acumulados reales
      cpi: acTotal > 0 ? this.round2(evTotal / acTotal) : 0
    };

    this.resumenCronograma = {
      sv: svTotal,
      svAcum: svTotal, // Aquí podrías sumar acumulados reales
      spi: vpTotal > 0 ? this.round2(evTotal / vpTotal) : 0
    };
  }

  calcularTotalesPartidas(): void {
    const mesesCount = this._mesesHeader?.length ?? 0;
    this.totalesMensualesPartidas = new Array(mesesCount).fill(0);
    let totalParcial = 0;

    for (const fila of this.datosPartidas) {
      if (fila.esGrupo) continue; // solo partidas hoja (con unidad)
      totalParcial += fila.parcial;
      for (let i = 0; i < Math.min(fila.meses.length, mesesCount); i++) {
        this.totalesMensualesPartidas[i] += fila.meses[i];
      }
    }

    this.totalParcialPartidas = this.round2(totalParcial);
    this.totalesMensualesPartidas = this.totalesMensualesPartidas.map(v => this.round2(v));
  }

  estaExpandido(fila: FilaPartidaEvm): boolean {
    if (!fila.tieneHijos) return false;
    return this.datosPartidas.some(row =>
      row.item !== fila.item && row.item.startsWith(fila.item + '.') && row.mostrar
    );
  }

  toggleFila(fila: FilaPartidaEvm, event: Event) {
    event.stopPropagation();
    if (!fila.tieneHijos) return;

    // Determinamos el nuevo estado (si estaba abierto, lo cerramos)
    const nuevoEstado = !this.estaExpandido(fila);

    // Modificamos los hijos
    for (const row of this.datosPartidas) {
      if (row.item !== fila.item && row.item.startsWith(fila.item + '.')) {
        row.mostrar = nuevoEstado;
      }
    }

    // Forzamos a Angular a repintar
    this.cdRef.detectChanges();
  }

  obtenerColorFondo(nivel: number): string {
    if (!this.arrColoresPresupuesto) return 'transparent';

    const color = this.arrColoresPresupuesto[nivel];

    // Si el color existe, no es 'none' y no está vacío, lo devolvemos
    if (color && color !== 'none' && color !== 'null' && color.trim() !== '') {
      return color;
    }
    // Si no cumple, devolvemos fondo transparente
    return 'transparent';
  }

  obtenerColorLetra(nivel: number): string {
    if (!this.arrLetrasPresupuesto) return 'inherit';

    const letra = this.arrLetrasPresupuesto[nivel];

    // Si la letra existe, no es 'unset' y no está vacía, la devolvemos
    if (letra && letra !== 'unset' && letra !== 'none' && letra.trim() !== '') {
      return letra;
    }
    return 'inherit';
  }

  cargarMesesDisponibles() {
    if (this._mesesHeader && this._mesesHeader.length > 0) {
      this.mesesDisponibles = this._mesesHeader.map((m, index) => ({
        id: index,
        nombre: `${this.arrayMeses[m.mes - 1]} ${m.anio}`,
        mes: m.mes,
        anio: m.anio
      }));
      this.mesSeleccionado = this.mesesDisponibles[0].id; // Primer mes por defecto
      this.cambiarMes(); // Forzamos la actualización de la vista
    }
  }

  cambiarMes() {
    if (this.mesSeleccionado === null || !this.mesesDisponibles[this.mesSeleccionado]) return;

    const idxMes = this.mesSeleccionado;

    // 1) Calcular partidas hoja
    this.datosPartidas.forEach(fila => {
      if (fila.esGrupo) return;

      const mpMes = ((fila as any).metradosPorMes ?? [])[idxMes] ?? 0;

      if (fila.metradoTotal > 0 && ((fila as any).diasHabilesTotales ?? 0) > 0) {
        fila.metradoProgramado = this.round2(mpMes);
        // ✅ PV del mes = ACU (precio) × Metrado Programado del mes
        fila.vpTotal = this.round2((fila.acu || 0) * mpMes);
      } else {
        fila.metradoProgramado = 0;
        fila.vpTotal = 0;
      }

      // ❌ NO simular EV/AC aquí, porque cargarResumenMesEVM traerá los reales
      // y si los sobreescribimos con factores nos quedamos sin metrado ejecutado.
      // Solo dejamos los campos preparados si aún no hay datos del backend.
      if (!fila.evTotal) fila.evTotal = 0;
      if (!fila.acTotal) fila.acTotal = 0;

      fila.sv = this.round2((fila.evTotal || 0) - (fila.vpTotal || 0));
      fila.cv = this.round2((fila.evTotal || 0) - (fila.acTotal || 0));
      fila.spi = fila.vpTotal > 0 ? this.round2((fila.evTotal || 0) / fila.vpTotal) : 0;
      fila.cpi = fila.acTotal > 0 ? this.round2((fila.evTotal || 0) / fila.acTotal) : 0;

      fila.estadoSpi = this.obtenerEstadoSPI(fila.spi);
      fila.estadoCpi = this.obtenerEstadoCPI(fila.cpi);
      fila.estadoSci = this.obtenerEstadoSCI(fila.spi * fila.cpi);
    });

    // 2) Sumar valores de hijas en las filas de grupo (de abajo hacia arriba)
    const grupos = this.datosPartidas.filter(f => f.esGrupo).sort((a, b) => b.nivel - a.nivel);
    for (const g of grupos) {
      const hijas = this.datosPartidas.filter(f =>
        !f.esGrupo && f.item.startsWith(g.item + '.')
      );

      const mp = hijas.reduce((s, f) => s + (f.metradoProgramado || 0), 0);
      const me = hijas.reduce((s, f) => s + (f.metradoEjecutado || 0), 0);
      const vp = hijas.reduce((s, f) => s + (f.vpTotal || 0), 0);
      const ev = hijas.reduce((s, f) => s + (f.evTotal || 0), 0);
      const ac = hijas.reduce((s, f) => s + (f.acTotal || 0), 0);

      g.metradoProgramado = this.round2(mp);
      g.metradoEjecutado = this.round2(me);
      g.vpTotal = this.round2(vp);
      g.evTotal = this.round2(ev);
      g.acTotal = this.round2(ac);

      g.sv = this.round2(ev - vp);
      g.cv = this.round2(ev - ac);
      g.spi = vp > 0 ? this.round2(ev / vp) : 0;
      g.cpi = ac > 0 ? this.round2(ev / ac) : 0;

      g.estadoSpi = this.obtenerEstadoSPI(g.spi);
      g.estadoCpi = this.obtenerEstadoCPI(g.cpi);
      g.estadoSci = this.obtenerEstadoSCI(g.spi * g.cpi);
    }

    // 3) Totales globales del mes
    let vpMes = 0, evMes = 0, acMes = 0;
    this.datosPartidas.forEach(f => {
      if (!f.esGrupo) {
        vpMes += f.vpTotal || 0;
        evMes += f.evTotal || 0;
        acMes += f.acTotal || 0;
      }
    });

    this.totalVP = this.round2(vpMes);
    this.totalEV = this.round2(evMes);
    this.totalAC = this.round2(acMes);

    const m = this.mesesDisponibles[this.mesSeleccionado];
    const anioMes = this.claveMes(m.anio, m.mes);

    // 4) Cargar resumen del mes desde backend (inyecta metradoEjecutado, EV y AC reales)
    this.cargarResumenMesEVM(anioMes, this.partidaSeleccionada).then(() => {
      // Re-sumar grupos y totales tras inyectar datos reales
      this.recalcularGruposYtotales();
      this.cdRef.detectChanges();
    });
  }

  async cargarResumenMesEVM(anioMes: string, filaSel?: FilaPartidaEvm | null) {
    const seleccion = filaSel ?? this.partidaSeleccionada;

    const key = `${this.idProyecto}|${anioMes}`;
    let data = this.resumenMesCache.get(key);

    if (!data) {
      data = await this.recursosHumanosService.resumenEvmMes({
        id_proyecto: String(this.idProyecto),
        anio_mes: anioMes
      });
      this.resumenMesCache.set(key, data);
    }

    // Helpers
    const sumaParcialArray = (arr: any): number => {
      if (!arr) return 0;
      if (typeof arr === 'number') return arr;
      if (!Array.isArray(arr)) return 0;
      return arr.reduce((s, x) => s + (Number(
        x.parcial ?? x.parcial_mes ?? x.parcial_dia ?? x.total ?? x.costo ?? x.monto ?? 0
      ) || 0), 0);
    };

    const extraerAcTotalPartida = (p: any): number => {
      const parcialMes = Number(p.parcial_mes ?? 0) || 0;
      const mo = sumaParcialArray(p.mano_obra);
      const eq = sumaParcialArray(p.equipo ?? p.equipos);
      const mat = sumaParcialArray(p.materiales ?? p.material);
      const sub = sumaParcialArray(p.subcontratos ?? p.subcontrato);
      const ac = parcialMes + mo;
      if (ac === 0) return mo + eq + mat + sub;
      return ac;
    };

    // 1) Mapas del mes (por indice Y por item)
    const metradoMesPorClave = new Map<string, number>();
    const acPorClave = new Map<string, number>();
    const diasPorClave = new Map<string, { fecha: string; metrado: number; ac: number; }[]>();

    const setAmbas = (map: Map<string, any>, p: any, val: any) => {
      if (p.item) map.set(String(p.item), val);
      if (p.indice != null) map.set(String(p.indice), val);
    };

    for (const p of (data?.partidas ?? [])) {
      const met = Number(p.metrado_mes ?? 0) || 0;
      const ac = extraerAcTotalPartida(p);
      setAmbas(metradoMesPorClave, p, met);
      setAmbas(acPorClave, p, ac);
    }

    // Detalle diario global
    for (const d of (data?.detalle_dias ?? [])) {
      const ind = String(d.indice ?? '');
      if (!ind) continue;
      const met = Number(d.metrado_dia ?? 0) || 0;
      const arr = diasPorClave.get(ind) ?? [];
      arr.push({ fecha: d.fecha, metrado: met, ac: 0 });
      diasPorClave.set(ind, arr);
    }

    // 2) Inyectar valores del mes en TODAS las partidas hoja
    for (const fila of this.datosPartidas) {
      if (fila.esGrupo) continue;
      const itemKey = String(fila.item ?? '');
      const indKey = String((fila as any).indice ?? '');

      const metMes = metradoMesPorClave.get(itemKey) ?? metradoMesPorClave.get(indKey) ?? 0;
      const acMes = acPorClave.get(itemKey) ?? acPorClave.get(indKey) ?? 0;
      const acu = Number(fila.acu ?? 0);
      const evMes = this.round2(acu * metMes);

      fila.metradoEjecutado = this.round2(metMes);
      fila.evTotal = evMes;
      fila.acTotal = this.round2(acMes);
      fila.sv = this.round2(evMes - (fila.vpTotal || 0));
      fila.cv = this.round2(evMes - acMes);
      fila.spi = (fila.vpTotal || 0) > 0 ? this.round2(evMes / (fila.vpTotal || 0)) : 0;
      fila.cpi = acMes > 0 ? this.round2(evMes / acMes) : 0;
      fila.estadoSpi = this.obtenerEstadoSPI(fila.spi);
      fila.estadoCpi = this.obtenerEstadoCPI(fila.cpi);
      fila.estadoSci = this.obtenerEstadoSCI(fila.spi * fila.cpi);
    }

    // Recalcular grupos y totales de la tabla superior
    this.recalcularGruposYtotales();

    // 3) Si hay partida seleccionada, además cargar su detalle diario y acumulado anterior
    if (seleccion && !seleccion.esGrupo) {
      const itemKey = String(seleccion.item ?? '');
      const indKey = String((seleccion as any).indice ?? '');

      const diasArr = diasPorClave.get(indKey) ?? diasPorClave.get(itemKey) ?? [];
      (seleccion as any).metradoPorDia = diasArr.map((d: any) => ({
        fecha: moment(d.fecha).format('YYYY-MM-DD'),
        metrado: d.metrado,
        ac: d.ac
      }));

      const acu = Number(seleccion.acu ?? 0);
      const metMesSel = Number(seleccion.metradoEjecutado ?? 0);
      const evMesSel = this.round2(acu * metMesSel);
      const acMesSel = Number(seleccion.acTotal ?? 0);

      const acumAnt = await this.calcularAcumuladoAnteriorPartida(anioMes, seleccion);

      const cvAcumAnt = this.round2(acumAnt.ev - acumAnt.ac);
      const svAcumAnt = this.round2(acumAnt.ev - acumAnt.pv);
      const cpiAcumAnt = acumAnt.ac > 0 ? this.round2(acumAnt.ev / acumAnt.ac) : 0;
      const spiAcumAnt = acumAnt.pv > 0 ? this.round2(acumAnt.ev / acumAnt.pv) : 0;

      this.registroAnteriorMes = {
        metradoProgramado: acumAnt.metradoProgramado,
        metradoEjecutado: acumAnt.metradoEjecutado,
        pv: acumAnt.pv,
        ev: acumAnt.ev,
        ac: acumAnt.ac,
        cv: cvAcumAnt,
        cvAcum: cvAcumAnt,
        cpi: cpiAcumAnt,
        sv: svAcumAnt,
        svAcum: svAcumAnt,
        spi: spiAcumAnt
      };

      this.construirDiasResumenMes(data, seleccion, this.registroAnteriorMes, anioMes);
      this.resumenMesCargado = true;

      this.cdRef.detectChanges();
    } else {
      // No hay partida seleccionada: limpiar solo el detalle inferior
      this.registroAnteriorMes = {
        metradoProgramado: 0, metradoEjecutado: 0,
        pv: 0, ev: 0, ac: 0,
        cv: 0, cvAcum: 0, cpi: 0,
        sv: 0, svAcum: 0, spi: 0
      };
      this.diasResumenMes = [];
      this.resumenMesCargado = false;

      this.cdRef.detectChanges();
    }
  }

  get diasPartidaSeleccionada(): { fecha: string; metrado: number }[] {
    return (this.partidaSeleccionada as any)?.metradoPorDia ?? [];
  }

  abrirDetalleGrupoMes(fila: FilaPartidaEvm) {
    this.partidaSeleccionada = fila;

    const mo = (fila as any).manoObraMes as any[];
    const grupos = (fila as any).gruposMes as any[];

    // Reconstruir la misma estructura que consume tu tablaAcue
    const acueMes: filaAcue[] = [];

    // 1) Mano de obra
    const moCabecera: filaAcue = {
      id_proyecto: this.idProyecto,
      indice: Number((fila as any).indice ?? 0),
      tipo: 1,
      ind_gp: 0,
      fecha: 'MANO DE OBRA',
      mostrar: 1,
      descripcion: 'MANO DE OBRA',
      unidad: '',
      cuadrilla: null,
      cantidad: 0,
      precio: 0,
      parcial: mo.reduce((s, x) => s + (Number(x.parcial) || 0), 0),
      agrupados: [],
      esCabecera: true
    };
    acueMes.push(moCabecera);

    mo.forEach((x, i) => {
      acueMes.push({
        id_proyecto: this.idProyecto,
        indice: Number((fila as any).index_elemento_gp ?? 0),
        tipo: 1,
        ind_gp: i + 1,
        fecha: '',
        mostrar: 1,
        descripcion: `${x.descripcion} (${x.key_cargo})`,
        unidad: 'HH',
        cuadrilla: x.cantidad_hh,
        cantidad: x.cantidad_dh,
        precio: x.precio,
        parcial: x.parcial,
        agrupados: [],
        esCabecera: false
      });
    });

    // 2) Grupos (2=Equipos, 3=Materiales, 4=Subcontratos) — según tus categorías
    const categorias = [
      { tipo: 2, nombre: 'EQUIPO' },
      { tipo: 3, nombre: 'MATERIALES' },
      { tipo: 4, nombre: 'SUB CONTRATOS' }
    ];

    categorias.forEach(cat => {
      const items = grupos.filter(g => Number(g.tipo) === cat.tipo);
      if (!items.length) return;

      const cabecera: filaAcue = {
        id_proyecto: this.idProyecto,
        indice: Number((fila as any).index_elemento_gp ?? 0),
        tipo: cat.tipo,
        ind_gp: 0,
        fecha: cat.nombre,
        mostrar: 1,
        descripcion: cat.nombre,
        unidad: '',
        cuadrilla: null,
        cantidad: 0,
        precio: 0,
        parcial: items.reduce((s, x) => s + (Number(x.parcial_mes) || 0), 0),
        agrupados: [],
        esCabecera: true
      };
      acueMes.push(cabecera);

      items.forEach((x, i) => {
        acueMes.push({
          id_proyecto: this.idProyecto,
          indice: Number((fila as any).index_elemento_gp ?? 0),
          tipo: cat.tipo,
          ind_gp: i + 1,
          fecha: '',
          mostrar: 1,
          descripcion: x.descripcion,
          unidad: x.unidad,
          cuadrilla: null,
          cantidad: Number(x.cantidad_mes) || 0,
          precio: Number(x.precio) || 0,
          parcial: Number(x.parcial_mes) || 0,
          agrupados: [],
          esCabecera: false
        });
      });
    });

    this.tablaAcueMes = acueMes; // propiedad nueva del componente
    this.calcularTotalesGrupoAcueMes();
  }

  calcularTotalesGrupoAcueMes() {
    let subtotalGrupo = 0;
    let indiceCabecera = -1;
    this.totalAcueMes = 0;

    for (let idx = 0; idx < this.tablaAcueMes.length; idx++) {
      const item = this.tablaAcueMes[idx];
      if (item.esCabecera) {
        if (indiceCabecera !== -1) {
          this.tablaAcueMes[indiceCabecera].parcial = subtotalGrupo;
          this.totalAcueMes += subtotalGrupo;
        }
        indiceCabecera = idx;
        subtotalGrupo = 0;
      } else {
        subtotalGrupo += Number(item.parcial || 0);
      }
    }
    if (indiceCabecera !== -1) {
      this.tablaAcueMes[indiceCabecera].parcial = subtotalGrupo;
      this.totalAcueMes += subtotalGrupo;
    }
  }

  private recalcularGruposYtotales() {
    // 1) Sumar hijas hoja en cada grupo (de abajo hacia arriba)
    const grupos = this.datosPartidas
      .filter(f => f.esGrupo)
      .sort((a, b) => b.nivel - a.nivel);

    for (const g of grupos) {
      const hijas = this.datosPartidas.filter(
        f => !f.esGrupo && f.item.startsWith(g.item + '.')
      );

      const mp = hijas.reduce((s, f) => s + (f.metradoProgramado || 0), 0);
      const me = hijas.reduce((s, f) => s + (f.metradoEjecutado || 0), 0);
      const vp = hijas.reduce((s, f) => s + (f.vpTotal || 0), 0);
      const ev = hijas.reduce((s, f) => s + (f.evTotal || 0), 0);
      const ac = hijas.reduce((s, f) => s + (f.acTotal || 0), 0);

      g.metradoProgramado = this.round2(mp);
      g.metradoEjecutado = this.round2(me);
      g.vpTotal = this.round2(vp);
      g.evTotal = this.round2(ev);
      g.acTotal = this.round2(ac);

      g.sv = this.round2(ev - vp);
      g.cv = this.round2(ev - ac);
      g.spi = vp > 0 ? this.round2(ev / vp) : 0;
      g.cpi = ac > 0 ? this.round2(ev / ac) : 0;

      g.estadoSpi = this.obtenerEstadoSPI(g.spi);
      g.estadoCpi = this.obtenerEstadoCPI(g.cpi);
      g.estadoSci = this.obtenerEstadoSCI(g.spi * g.cpi);
    }

    // 2) Totales globales
    let vp = 0, ev = 0, ac = 0;
    for (const f of this.datosPartidas) {
      if (f.esGrupo) continue;
      vp += f.vpTotal || 0;
      ev += f.evTotal || 0;
      ac += f.acTotal || 0;
    }
    this.totalVP = this.round2(vp);
    this.totalEV = this.round2(ev);
    this.totalAC = this.round2(ac);
    this.totalSV = this.round2(ev - vp);
    this.totalCV = this.round2(ev - ac);
  }

  seleccionarPartidaMes(fila: FilaPartidaEvm) {
    // console.log('🔎 seleccionarPartidaMes → fila:', fila?.item, '|', fila?.descripcion);
    // console.log('   mesSeleccionado:', this.mesSeleccionado);
    // console.log('   mesesDisponibles:', this.mesesDisponibles);
    // console.log('   _mesesHeader:', this._mesesHeader);
    // console.log('   fila.acu:', fila?.acu,
    //   '| fila.metradoTotal:', fila?.metradoTotal,
    //   '| fila.meses:', fila?.meses,
    //   '| fila.diasHabilesPorMes:', (fila as any)?.diasHabilesPorMes,
    //   '| fila.diasHabilesTotales:', (fila as any)?.diasHabilesTotales,
    //   '| fila.indice:', (fila as any)?.indice);

    if (fila.esGrupo || !fila.unidad || fila.unidad.trim() === '') {
      this.partidaSeleccionada = null;
      this.diasResumenMes = [];
      this.resumenMesCargado = false;
      this.mostrarTablaInferior = false;
      this.cdRef.detectChanges();
      return;
    }

    this.partidaSeleccionada = fila;

    const m = this.mesesDisponibles[this.mesSeleccionado];
    if (m) {
      const anioMes = this.claveMes(m.anio, m.mes);
      // console.log('   → llamando cargarResumenMesEVM con anioMes:', anioMes);
      this.cargarResumenMesEVM(anioMes, fila).then(() => {
        // console.log('   ✅ cargarResumenMesEVM terminó');
        // console.log('   registroAnteriorMes:', this.registroAnteriorMes);
        // console.log('   diasResumenMes.length:', this.diasResumenMes.length);
        // console.log('   totalPVMes:', this.totalPVMes, 'totalEVMes:', this.totalEVMes, 'totalACMes:', this.totalACMes);
        this.cdRef.detectChanges();
      });
    } else {
      console.warn('   ⚠️ No hay mesesDisponibles para mesSeleccionado =', this.mesSeleccionado);
      this.cdRef.detectChanges();
    }
  }

  private construirDiasResumenMes(
    data: any,
    filaSel: FilaPartidaEvm | null,
    registroAnterior?: any,
    anioMes?: string
  ) {
    const mesStr = anioMes ?? (() => {
      const mi = this.mesesDisponibles[this.mesSeleccionado];
      return mi ? this.claveMes(mi.anio, mi.mes) : '';
    })();
    if (!mesStr || !filaSel) {
      console.warn('⚠️ construirDiasResumenMes salió temprano. mesStr:', mesStr, 'filaSel:', filaSel);
      return;
    }

    const [anioStr, mesNumStr] = mesStr.split('-');
    const anio = Number(anioStr);
    const mes = Number(mesNumStr);
    if (!anio || !mes) {
      console.warn('⚠️ construirDiasResumenMes con anio/mes inválidos:', anio, mes);
      return;
    }

    // console.log('🔎 construirDiasResumenMes → anio:', anio, 'mes:', mes, 'registroAnterior:', registroAnterior);

    const ultimoDia = new Date(anio, mes, 0).getDate();
    const diasDelMes: moment.Moment[] = [];
    for (let d = 1; d <= ultimoDia; d++) diasDelMes.push(moment(new Date(anio, mes - 1, d)));

    const hoyStr = moment().format('YYYY-MM-DD');
    const nombresDia = this.NOMBRES_DIA;

    // 1) Datos reales por día desde metradoPorDia
    const porDia: Record<string, { metradoEjecutado: number; acReal: number }> = {};
    const arrDias = ((filaSel as any).metradoPorDia ?? []) as {
      fecha: string; metrado: number; ac?: number; mo?: number; eq?: number; mat?: number; sub?: number;
    }[];

    // console.log('   arrDias (metradoPorDia):', arrDias);

    let sumaAcDias = 0;
    let sumaMetDias = 0;
    for (const d of arrDias) {
      const fKey = moment(d.fecha).format('YYYY-MM-DD');
      if (!porDia[fKey]) porDia[fKey] = { metradoEjecutado: 0, acReal: 0 };
      const met = Number(d.metrado) || 0;
      porDia[fKey].metradoEjecutado += met;
      sumaMetDias += met;

      const acDirecto = Number(d.ac ?? 0) || 0;
      const acInsumos = (Number(d.mo ?? 0) || 0) + (Number(d.eq ?? 0) || 0) +
        (Number(d.mat ?? 0) || 0) + (Number(d.sub ?? 0) || 0);
      const acDia = acDirecto > 0 ? acDirecto : acInsumos;
      porDia[fKey].acReal += acDia;
      sumaAcDias += acDia;
    }

    const acTotalFila = Number(filaSel.acTotal || 0);
    if (sumaAcDias === 0 && acTotalFila > 0 && sumaMetDias > 0) {
      for (const fechaStr of Object.keys(porDia)) {
        const metDia = porDia[fechaStr].metradoEjecutado;
        if (metDia > 0) porDia[fechaStr].acReal = this.round2((metDia / sumaMetDias) * acTotalFila);
      }
    }
    // console.log('   porDia después de armar AC:', porDia);

    // 2) Rango de fechas
    const rangoIni = (filaSel as any)?.fechaini ? moment((filaSel as any).fechaini).startOf('day') : null;
    const rangoFin = (filaSel as any)?.fechafin ? moment((filaSel as any).fechafin).startOf('day') : null;
    const duracionFila = Number((filaSel as any)?.duracion ?? 0);

    // console.log('   rangoIni:', rangoIni?.format('YYYY-MM-DD'), 'rangoFin:', rangoFin?.format('YYYY-MM-DD'), 'duracion:', duracionFila);

    const diasActivosMes = diasDelMes.filter(d => {
      if (!this.esDiaHabil(d)) return false;
      if (rangoIni && d.isBefore(rangoIni, 'day')) return false;
      if (rangoFin && d.isAfter(rangoFin, 'day')) return false;
      return true;
    });

    let diasActivos = diasActivosMes;
    if (duracionFila > 0 && diasActivos.length > duracionFila) diasActivos = diasActivos.slice(0, duracionFila);

    const diasActivosStr = diasActivos.map(d => d.format('YYYY-MM-DD'));
    const activosSet = new Set(diasActivosStr);
    const nDiasActivos = diasActivosStr.length || 1;

    // console.log('   días activos del mes:', diasActivosStr);

    // 3) Totales de programación
    const metradoProgMes = Number((filaSel as any).metradoProgramado ?? 0);
    const acuFila = Number(filaSel.acu ?? 0);
    const vpMesTotal = this.round2(acuFila * metradoProgMes);
    const mpPorDiaExacto = metradoProgMes / nDiasActivos;

    // console.log('   metradoProgMes:', metradoProgMes, 'acuFila:', acuFila, 'vpMesTotal:', vpMesTotal, 'mpPorDiaExacto:', mpPorDiaExacto);

    let mpAsignado = 0;
    let vpAsignado = 0;
    let contadorActivos = 0;

    const regAnt = registroAnterior ?? this.registroAnteriorMes ?? {};
    let acumPV = Number(regAnt.pv ?? 0);
    let acumEV = Number(regAnt.ev ?? 0);
    let acumAC = Number(regAnt.ac ?? 0);

    // console.log('   acumulados iniciales:', { acumPV, acumEV, acumAC });

    const diasResp: any[] = [];

    for (const fecha of diasDelMes) {
      const fechaStr = fecha.format('YYYY-MM-DD');
      const dow = fecha.day();
      const habil = this.esDiaHabil(fecha);
      const activo = activosSet.has(fechaStr);
      const datos = porDia[fechaStr] ?? { metradoEjecutado: 0, acReal: 0 };

      let mpDia = 0;
      let vpDia = 0;

      if (activo) {
        contadorActivos++;
        const esUltimoActivo = contadorActivos === nDiasActivos;
        if (esUltimoActivo) {
          mpDia = this.round2(metradoProgMes - mpAsignado);
          vpDia = this.round2(vpMesTotal - vpAsignado);
        } else {
          mpDia = this.round2(mpPorDiaExacto);
          vpDia = this.round2(acuFila * mpDia);
        }
        mpAsignado += mpDia;
        vpAsignado += vpDia;
      }

      const meDia = this.round2(datos.metradoEjecutado);
      const evDiaFinal = this.round2(meDia * acuFila);
      const acDia = this.round2(datos.acReal);

      acumPV += vpDia;
      acumEV += evDiaFinal;
      acumAC += acDia;

      const cvDia = this.round2(evDiaFinal - acDia);
      const svDia = this.round2(evDiaFinal - vpDia);
      const cpiDia = acDia > 0 ? this.round2(evDiaFinal / acDia) : null;
      const spiDia = vpDia > 0 ? this.round2(evDiaFinal / vpDia) : null;

      diasResp.push({
        fecha: fechaStr, fechaCorta: fecha.format('DD/MM'), diaNombre: nombresDia[dow],
        esHoy: fechaStr === hoyStr, noLaborable: !habil, activo,
        conRegistro: meDia > 0 || acDia > 0,
        metradoProgramado: mpDia, metradoEjecutado: meDia,
        metradoVariacion: this.round2(meDia - mpDia),
        pv: vpDia, ev: evDiaFinal, ac: acDia,
        cv: cvDia, cvAcum: this.round2(acumEV - acumAC), cpi: cpiDia,
        sv: svDia, svAcum: this.round2(acumEV - acumPV), spi: spiDia,
      });
    }

    this.diasResumenMes = diasResp;

    // Totales del mes
    this.totalMetradoMes = this.round2(diasResp.reduce((s, d) => s + (d.metradoVariacion || 0), 0));
    this.totalMetradoProgramadoMes = this.round2(diasResp.reduce((s, d) => s + (d.metradoProgramado || 0), 0));
    this.totalMetradoEjecutadoMes = this.round2(diasResp.reduce((s, d) => s + (d.metradoEjecutado || 0), 0));
    this.totalPVMes = this.round2(diasResp.reduce((s, d) => s + (d.pv || 0), 0));
    this.totalEVMes = this.round2(diasResp.reduce((s, d) => s + (d.ev || 0), 0));
    this.totalACMes = this.round2(diasResp.reduce((s, d) => s + (d.ac || 0), 0));
    this.totalCVMes = this.round2(this.totalEVMes - this.totalACMes);
    this.totalSVMes = this.round2(this.totalEVMes - this.totalPVMes);
    this.cpiMes = this.totalACMes > 0 ? this.round2(this.totalEVMes / this.totalACMes) : 0;
    this.spiMes = this.totalPVMes > 0 ? this.round2(this.totalEVMes / this.totalPVMes) : 0;

    // console.log('   ✅ diasResp (primeros 3):', diasResp.slice(0, 3));
    // console.log('   ✅ diasResp (últimos 3):', diasResp.slice(-3));
    // console.log('   ✅ totales del mes:', {
    //   totalMetradoProgramadoMes: this.totalMetradoProgramadoMes,
    //   totalMetradoEjecutadoMes: this.totalMetradoEjecutadoMes,
    //   totalPVMes: this.totalPVMes,
    //   totalEVMes: this.totalEVMes,
    //   totalACMes: this.totalACMes,
    //   totalCVMes: this.totalCVMes,
    //   totalSVMes: this.totalSVMes,
    //   cpiMes: this.cpiMes,
    //   spiMes: this.spiMes,
    // });
  }

  // private acuPromedioResumen(): number {
  //   const hojas = this.datosPartidas.filter(f => !f.esGrupo && f.acu > 0);
  //   if (!hojas.length) return 0;
  //   const sumParcial = hojas.reduce((s, f) => s + (f.parcial || 0), 0);
  //   const sumMetrado = hojas.reduce((s, f) => s + (f.metradoTotal || 0), 0);
  //   return sumMetrado > 0 ? sumParcial / sumMetrado : 0;
  // }

  // private calcularRegistroAnteriorMes(anio: number, mes: number, filaSel: FilaPartidaEvm | null) {
  //   const idxActual = this._mesesHeader.findIndex((h: any) => h.anio === anio && h.mes === mes);
  //   if (idxActual <= 0) {
  //     return {
  //       metradoProgramado: 0, metradoEjecutado: 0,
  //       pv: 0, ev: 0, ac: 0, cv: 0, cvAcum: 0, cpi: 0, sv: 0, svAcum: 0, spi: 0
  //     };
  //   }

  //   let mp = 0, me = 0, pv = 0, ev = 0, ac = 0;

  //   for (let i = 0; i < idxActual; i++) {
  //     if (filaSel) {
  //       pv += (filaSel.meses?.[i] ?? 0);
  //       const diasTot = (filaSel as any).diasHabilesTotales ?? 0;
  //       const diasMes = ((filaSel as any).diasHabilesPorMes ?? [])[i] ?? 0;
  //       if (diasTot > 0) mp += (filaSel.metradoTotal / diasTot) * diasMes;
  //     } else {
  //       pv += this.datosPartidas
  //         .filter(f => !f.esGrupo)
  //         .reduce((s, f) => s + (f.meses?.[i] ?? 0), 0);
  //       mp += this.datosPartidas
  //         .filter(f => !f.esGrupo)
  //         .reduce((s, f) => {
  //           const dt = (f as any).diasHabilesTotales ?? 0;
  //           const dm = ((f as any).diasHabilesPorMes ?? [])[i] ?? 0;
  //           return s + (dt > 0 ? (f.metradoTotal / dt) * dm : 0);
  //         }, 0);
  //     }
  //   }

  //   return {
  //     metradoProgramado: this.round2(mp),
  //     metradoEjecutado: this.round2(me),
  //     pv: this.round2(pv),
  //     ev: this.round2(ev),
  //     ac: this.round2(ac),
  //     cv: this.round2(ev - ac),
  //     cvAcum: this.round2(ev - ac),
  //     cpi: ac > 0 ? this.round2(ev / ac) : 0,
  //     sv: this.round2(ev - pv),
  //     svAcum: this.round2(ev - pv),
  //     spi: pv > 0 ? this.round2(ev / pv) : 0,
  //   };
  // }
  onToggleMostrarDetalle(event: any) {
    if (
      event.checked &&
      (!this.partidaSeleccionada ||
        this.partidaSeleccionada.esGrupo ||
        !this.partidaSeleccionada.unidad ||
        this.partidaSeleccionada.unidad.trim() === '')
    ) {
      this.mostrarTablaInferior = false;
      this.diasResumenMes = [];
      this.resumenMesCargado = false;
      this.cdRef.detectChanges();

      this.toaster.error(
        'Debe seleccionar una partida (fila con unidad) para ver el detalle diario.',
        'Advertencia',
        { closeButton: false, positionClass: 'toast-bottom-right', timeOut: 5000 }
      );
      return;
    }
  }

  formatMonto(value: number | null | undefined): string {
    if (value === null || value === undefined) return '';
    const rounded = Math.round(value * 100) / 100;
    if (rounded === 0) return '';
    return rounded.toFixed(2);
  }

  formatValorDia(value: number | null | undefined, conRegistro: boolean): string {
    if (!conRegistro) return '';
    if (value === null || value === undefined) return '';
    const rounded = Math.round(value * 100) / 100;
    if (rounded === 0) return '';
    return rounded.toFixed(2);
  }

  formatIndicador(value: number | null | undefined): string {
    if (value === null || value === undefined) return 'N.C.';
    return (Math.round(value * 100) / 100).toFixed(2);
  }

  private async calcularAcumuladoAnteriorPartida(
    anioMesSel: string,
    partida: FilaPartidaEvm
  ): Promise<{ metradoProgramado: number; metradoEjecutado: number; pv: number; ev: number; ac: number }> {
    const res = { metradoProgramado: 0, metradoEjecutado: 0, pv: 0, ev: 0, ac: 0 };

    // console.log('🔎 calcularAcumuladoAnteriorPartida → anioMesSel:', anioMesSel, '| partida.item:', partida?.item, '| partida.indice:', (partida as any)?.indice);
    // console.log('   _mesesHeader:', this._mesesHeader);
    // console.log('   partida.meses:', partida?.meses);
    // console.log('   partida.diasHabilesPorMes:', (partida as any)?.diasHabilesPorMes);
    // console.log('   partida.diasHabilesTotales:', (partida as any)?.diasHabilesTotales);
    // console.log('   partida.metradoTotal:', partida?.metradoTotal);
    // console.log('   partida.acu:', partida?.acu);

    if (!partida || !this._mesesHeader?.length) {
      console.warn('⚠️ salió temprano: partida o _mesesHeader vacío');
      return res;
    }

    const itemSel = String(partida.item ?? '');
    const indiceSel = String((partida as any).indice ?? '');
    const acu = Number((partida as any).acu ?? 0);

    const sel = moment(anioMesSel + '-01', 'YYYY-MM-DD');
    const idxSel = this._mesesHeader.findIndex((h: any) =>
      this.claveMes(h.anio, h.mes) === anioMesSel
    );
    const limite = idxSel >= 0 ? idxSel : this._mesesHeader.length;

    // console.log('   idxSel:', idxSel, '| limite (meses anteriores):', limite);

    // 1) PV y metrado programado acumulados (memoria)
    for (let i = 0; i < limite; i++) {
      res.pv += Number(partida.meses?.[i] ?? 0) || 0;
      const diasMes = (partida as any).diasHabilesPorMes?.[i] ?? 0;
      const diasTot = (partida as any).diasHabilesTotales ?? 0;
      const metTot = partida.metradoTotal ?? 0;
      if (diasTot > 0 && diasMes > 0) {
        res.metradoProgramado += (metTot / diasTot) * diasMes;
      }
    }
    // console.log('   PV y metradoProgramado acumulados (memoria):', { pv: res.pv, metradoProgramado: res.metradoProgramado });

    // 2) EV y AC acumulados: iterar meses anteriores
    const primerH = this._mesesHeader[0];
    const cursor = moment({ year: primerH.anio, month: primerH.mes - 1, day: 1 });

    const sumaArr = (arr: any): number => {
      if (!arr) return 0;
      if (typeof arr === 'number') return arr;
      if (!Array.isArray(arr)) return 0;
      return arr.reduce((s, x) => s + (Number(
        x.parcial ?? x.parcial_mes ?? x.parcial_dia ?? x.total ?? x.costo ?? x.monto ?? 0
      ) || 0), 0);
    };

    while (cursor.isBefore(sel, 'month')) {
      const ym = cursor.format('YYYY-MM');
      const key = `${this.idProyecto}|${ym}`;
      // console.log('   → mes anterior cursor:', ym, 'key:', key);

      let data = this.resumenMesCache.get(key);
      if (!data) {
        try {
          data = await this.recursosHumanosService.resumenEvmMes({
            id_proyecto: String(this.idProyecto),
            anio_mes: ym
          });
          this.resumenMesCache.set(key, data);
          // console.log('   ← resumenEvmMes(', ym, ') devolvió partidas:', (data?.partidas ?? []).length);
        } catch (e) {
          // console.error('   ❌ Error resumenEvmMes(', ym, '):', e);
          cursor.add(1, 'month');
          continue;
        }
      } else {
        // console.log('   → data desde cache para', ym);
      }

      const p = (data?.partidas ?? []).find((x: any) => {
        const xItem = String(x.item ?? '');
        const xInd = String(x.indice ?? '');
        return (itemSel && xItem === itemSel) || (indiceSel && xInd === indiceSel);
      });

      // console.log('   → partida encontrada en', ym, ':', p);

      if (p) {
        const metMes = Number(p.metrado_mes ?? 0) || 0;
        const parcialMes = Number(p.parcial_mes ?? 0) || 0;
        const mo = sumaArr(p.mano_obra);
        const eq = sumaArr(p.equipo ?? p.equipos);
        const mat = sumaArr(p.materiales ?? p.material);
        const sub = sumaArr(p.subcontratos ?? p.subcontrato);
        const acMes = parcialMes + mo > 0 ? parcialMes + mo : mo + eq + mat + sub;

        // console.log('     metMes:', metMes, '| acMes:', acMes, '| parcialMes:', parcialMes, '| mo:', mo);

        res.metradoEjecutado += metMes;
        res.ev += acu * metMes;
        res.ac += acMes;
      }

      cursor.add(1, 'month');
    }

    res.metradoProgramado = this.round2(res.metradoProgramado);
    res.metradoEjecutado = this.round2(res.metradoEjecutado);
    res.pv = this.round2(res.pv);
    res.ev = this.round2(res.ev);
    res.ac = this.round2(res.ac);

    // console.log('   ✅ res final acumulado:', res);
    return res;
  }

  formatMonto2(value: number | null | undefined): string {
    if (value === null || value === undefined) return '0.00';
    return (Math.round(Number(value) * 100) / 100).toFixed(2);
  }
}

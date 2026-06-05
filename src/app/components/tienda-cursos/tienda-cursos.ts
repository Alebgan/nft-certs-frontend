import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../../services/web3.service';

interface Curso {
  id: number;
  nombre: string;
  descripcion: string;
  precioETH: bigint;
  precioETHStr: string;
  precioTAK: bigint;
  precioTAKStr: string;
  salaEdificio: string;
  duracion: string;
  fechaCurso: string;
  impartidoPor: string;
  estudiantesInscritos: number;
  activo: boolean;
}

@Component({
  selector: 'app-tienda-cursos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tienda-contenedor">
      <h2> Tienda de Cursos</h2>
      <p class="subtitulo">Paga con Sepolia ETH o con tokens TAK</p>

      <!-- Balance TAK del estudiante -->
      @if (web3.account() && !web3.esOwner()) {
        <div class="balance-bar">
          <span> Tu balance TAK: <strong>{{ balanceTAK() }} TAK</strong></span>
          <button class="btn-comprar-tak-mini" (click)="mostrarComprarTAK.set(!mostrarComprarTAK())">
            {{ mostrarComprarTAK() ? '✕ Cerrar' : '+ Comprar TAK' }}
          </button>
        </div>

        @if (mostrarComprarTAK()) {
          <div class="panel-comprar-tak">
            <h4>Comprar TAK con ETH</h4>
            <p class="tak-info"> Precio actual: <strong>0.001 ETH = 1 TAK</strong></p>
            <div class="tak-form">
              <div class="tak-input-group">
                <input
                  type="number"
                  step="0.001"
                  [(ngModel)]="ethParaTAK"
                  placeholder="ETH a gastar"
                  class="input"
                  (ngModelChange)="calcularTAKPreview()"
                />
                <span class="tak-arrow">→</span>
                <div class="tak-preview">
                  <span class="tak-cantidad">{{ takPreview() }}</span>
                  <span class="tak-label">TAK</span>
                </div>
              </div>
              <button class="btn-comprar-tak" (click)="comprarTAK()" [disabled]="comprandoTAK()">
                @if (comprandoTAK()) { ⏳ Comprando... } @else {  Comprar TAK }
              </button>
            </div>
          </div>
        }
      }

      <!-- Panel Admin: Crear Curso -->
      @if (web3.esOwner()) {
        <div class="panel-crear">
          <h3> Crear Nuevo Curso</h3>
          <div class="form-grid">
            <div class="form-grupo">
              <label>Nombre del curso</label>
              <input [(ngModel)]="nuevoCurso.nombre" placeholder="Ej: Desarrollo Web 3.0" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Precio en ETH</label>
              <input type="number" step="0.001" [(ngModel)]="nuevoCurso.precioETH" placeholder="Ej: 0.01 (0 si no acepta ETH)" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Precio en TAK</label>
              <input type="number" step="1" [(ngModel)]="nuevoCurso.precioTAK" placeholder="Ej: 10 (0 si no acepta TAK)" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Sala / Edificio</label>
              <input [(ngModel)]="nuevoCurso.salaEdificio" placeholder="Ej: Sala A - Edificio Central" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Duración</label>
              <input [(ngModel)]="nuevoCurso.duracion" placeholder="Ej: 40 horas" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Fecha del curso</label>
              <input [(ngModel)]="nuevoCurso.fechaCurso" placeholder="Ej: 15 Ene - 28 Feb 2025" class="input"/>
            </div>
            <div class="form-grupo">
              <label>Impartido por</label>
              <input [(ngModel)]="nuevoCurso.impartidoPor" placeholder="Ej: Dr. García" class="input"/>
            </div>
            <div class="form-grupo full-width">
              <label>Descripción</label>
              <textarea [(ngModel)]="nuevoCurso.descripcion" placeholder="Descripción del curso..." class="input"></textarea>
            </div>
          </div>
          <button (click)="crearCurso()" [disabled]="creando()" class="btn-crear">
            @if (creando()) { ⏳ Creando... } @else {  Crear Curso }
          </button>
        </div>
      }

      <!-- Cargando -->
      @if (cargando()) {
        <div class="cargando">
          <div class="spinner"></div>
          <p>Cargando cursos...</p>
        </div>
      }

      <!-- Catálogo -->
      @if (!cargando() && cursos().length > 0) {
        <div class="info-cursos">
          <p> {{ cursos().length }} curso(s) disponible(s)</p>
        </div>

        <div class="galeria-cursos">
          @for (curso of cursos(); track curso.id) {
            <div class="curso-card">
              <div class="curso-header">
                <h3 class="curso-titulo">{{ curso.nombre }}</h3>
                <span class="curso-id">#{{ curso.id }}</span>
              </div>

              <p class="curso-descripcion">{{ curso.descripcion }}</p>

              <div class="curso-meta">
                @if (curso.impartidoPor) {
                  <div class="meta-item"> <span>{{ curso.impartidoPor }}</span></div>
                }
                @if (curso.fechaCurso) {
                  <div class="meta-item"> <span>{{ curso.fechaCurso }}</span></div>
                }
                @if (curso.duracion) {
                  <div class="meta-item"> <span>{{ curso.duracion }}</span></div>
                }
                @if (curso.salaEdificio) {
                  <div class="meta-item"> <span>{{ curso.salaEdificio }}</span></div>
                }
              </div>

              <!-- Precios -->
              <div class="curso-stats">
                @if (curso.precioETH > 0) {
                  <div class="stat">
                    <span class="label">Precio ETH</span>
                    <span class="valor">⟠ {{ curso.precioETHStr }}</span>
                  </div>
                }
                @if (curso.precioTAK > 0) {
                  <div class="stat">
                    <span class="label">Precio TAK</span>
                    <span class="valor"> {{ curso.precioTAKStr }}</span>
                  </div>
                }
                <div class="stat">
                  <span class="label">Inscritos</span>
                  <span class="valor"> {{ curso.estudiantesInscritos }}</span>
                </div>
              </div>

              <!-- Botones de compra -->
              @if (yaInscritos[curso.id]) {
                <button class="btn-acceso" disabled> Ya Inscrito</button>
              } @else {
                <div class="btns-compra">
                  @if (curso.precioETH > 0) {
                    <button
                      class="btn-comprar btn-eth"
                      (click)="comprarConETH(curso.id)"
                      [disabled]="comprando()">
                      @if (comprando()) { ⏳ } @else { ⟠ {{ curso.precioETHStr }} ETH }
                    </button>
                  }
                  @if (curso.precioTAK > 0) {
                    <button
                      class="btn-comprar btn-tak"
                      (click)="comprarConTAK(curso.id)"
                      [disabled]="comprando()">
                      @if (comprando()) { ⏳ } @else {  {{ curso.precioTAKStr }} TAK }
                    </button>
                  }
                </div>
              }
            </div>
          }
        </div>
      }

      @if (!cargando() && cursos().length === 0) {
        <div class="sin-cursos"><p> No hay cursos disponibles</p></div>
      }

      @if (mensaje()) {
        <div class="mensaje" [class]="tipoMensaje()">{{ mensaje() }}</div>
      }
    </div>
  `,
  styles: [`
    .tienda-contenedor { max-width: 1000px; margin: 0 auto; padding: 20px; }
    h2 { font-size: 1.8rem; color: #fff; margin-bottom: 8px; }
    .subtitulo { color: #8fa3c0; margin-bottom: 24px; }

    /* Balance TAK */
    .balance-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(240,165,0,0.08);
      border: 1px solid rgba(240,165,0,0.3);
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 16px;
      color: #e0e0e0;
      font-size: 0.9rem;
    }
    .balance-bar strong { color: #f0a500; }

    .btn-comprar-tak-mini {
      padding: 6px 14px;
      background: linear-gradient(135deg, #f0a500 0%, #c8860a 100%);
      color: #fff;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.82rem;
      font-weight: 500;
      transition: all 0.3s;
    }
    .btn-comprar-tak-mini:hover { transform: translateY(-1px); }

    /* Panel comprar TAK */
    .panel-comprar-tak {
      background: linear-gradient(135deg, #1a1a0a 0%, #2a2010 100%);
      border: 1px solid rgba(240,165,0,0.3);
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .panel-comprar-tak h4 { color: #f0a500; margin: 0 0 8px; }
    .tak-info { color: #8fa3c0; font-size: 0.85rem; margin-bottom: 16px; }
    .tak-info strong { color: #f0a500; }
    .tak-form { display: flex; flex-direction: column; gap: 12px; }
    .tak-input-group { display: flex; align-items: center; gap: 12px; }
    .tak-input-group .input { flex: 1; }
    .tak-arrow { color: #f0a500; font-size: 1.2rem; }
    .tak-preview {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: rgba(240,165,0,0.1);
      border: 1px solid rgba(240,165,0,0.3);
      border-radius: 8px;
      padding: 8px 16px;
      min-width: 80px;
    }
    .tak-cantidad { color: #f0a500; font-size: 1.1rem; font-weight: 700; }
    .tak-label { color: #8fa3c0; font-size: 0.75rem; }
    .btn-comprar-tak {
      width: 100%;
      padding: 11px;
      background: linear-gradient(135deg, #f0a500 0%, #c8860a 100%);
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }
    .btn-comprar-tak:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(240,165,0,0.3); }
    .btn-comprar-tak:disabled { background: #4a5568; cursor: not-allowed; }

    /* Panel Crear */
    .panel-crear {
      background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
      border: 1px solid #2d3e52;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 32px;
    }
    .panel-crear h3 { color: #fff; margin-bottom: 16px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
    .form-grupo { display: flex; flex-direction: column; gap: 6px; }
    .form-grupo.full-width { grid-column: 1 / -1; }
    .form-grupo label { color: #8fa3c0; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px; }
    .input {
      padding: 11px 14px;
      background: #16202e;
      border: 1px solid #2d3e52;
      border-radius: 8px;
      color: #fff;
      font-size: 0.9rem;
      font-family: inherit;
      width: 100%;
      box-sizing: border-box;
    }
    .input:focus { outline: none; border-color: #4a90e2; background: #1a2537; }
    textarea.input { resize: vertical; min-height: 80px; }
    .btn-crear {
      width: 100%;
      padding: 12px;
      background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%);
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
    }
    .btn-crear:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(74,144,226,0.3); }
    .btn-crear:disabled { background: #4a5568; cursor: not-allowed; }

    /* Cargando */
    .cargando { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; gap: 20px; }
    .spinner { width: 50px; height: 50px; border: 4px solid #2d3e52; border-top: 4px solid #4a90e2; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Catálogo */
    .info-cursos { margin-bottom: 20px; color: #8fa3c0; }
    .galeria-cursos { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .curso-card {
      background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
      border: 1px solid #2d3e52;
      border-radius: 12px;
      padding: 20px;
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
    }
    .curso-card:hover { border-color: #4a90e2; box-shadow: 0 8px 24px rgba(74,144,226,0.15); transform: translateY(-4px); }
    .curso-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px; }
    .curso-titulo { font-size: 1.1rem; color: #fff; margin: 0; flex: 1; }
    .curso-id { font-size: 0.75rem; color: #4a90e2; background: rgba(74,144,226,0.1); padding: 4px 8px; border-radius: 4px; }
    .curso-descripcion { color: #8fa3c0; font-size: 0.9rem; margin-bottom: 14px; line-height: 1.4; }
    .curso-meta { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .meta-item { display: flex; gap: 8px; font-size: 0.85rem; color: #8fa3c0; }
    .meta-item span { color: #c0d0e0; }
    .curso-stats { display: flex; gap: 16px; margin-bottom: 16px; padding: 12px 0; border-top: 1px solid rgba(74,144,226,0.1); border-bottom: 1px solid rgba(74,144,226,0.1); }
    .stat { flex: 1; display: flex; flex-direction: column; }
    .stat .label { color: #637080; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat .valor { color: #e0e0e0; font-weight: 500; margin-top: 4px; }

    /* Botones compra */
    .btns-compra { display: flex; gap: 8px; margin-top: auto; }
    .btn-comprar { flex: 1; padding: 10px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; font-size: 0.85rem; }
    .btn-eth { background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%); color: #fff; }
    .btn-tak { background: linear-gradient(135deg, #f0a500 0%, #c8860a 100%); color: #fff; }
    .btn-eth:hover:not(:disabled), .btn-tak:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    .btn-comprar:disabled { background: #4a5568; cursor: not-allowed; }
    .btn-acceso { width: 100%; padding: 10px; border: none; border-radius: 8px; cursor: not-allowed; font-weight: 500; font-size: 0.9rem; background: rgba(39,174,96,0.1); color: #27ae60; border: 1px solid #27ae60; margin-top: auto; }

    .sin-cursos { text-align: center; padding: 60px 20px; color: #637080; }
    .mensaje { padding: 14px; border-radius: 8px; margin-top: 20px; text-align: center; font-weight: 500; }
    .mensaje.exito { background: rgba(39,174,96,0.1); color: #27ae60; border: 1px solid #27ae60; }
    .mensaje.error { background: rgba(231,76,60,0.1); color: #e74c3c; border: 1px solid #e74c3c; }

    @media (max-width: 600px) {
      .form-grid { grid-template-columns: 1fr; }
      .form-grupo.full-width { grid-column: 1; }
      .tak-input-group { flex-direction: column; }
    }
  `]
})
export class TiendaCursosComponent implements OnInit {
  web3 = inject(Web3Service);

  cursos        = signal<Curso[]>([]);
  cargando      = signal<boolean>(false);
  creando       = signal<boolean>(false);
  comprando     = signal<boolean>(false);
  comprandoTAK  = signal<boolean>(false);
  mensaje       = signal<string>('');
  tipoMensaje   = signal<string>('');
  balanceTAK    = signal<string>('0');
  takPreview    = signal<string>('0');
  mostrarComprarTAK = signal<boolean>(false);
  yaInscritos: {[key: number]: boolean} = {};

  ethParaTAK = '';

  nuevoCurso = {
    nombre: '', descripcion: '',
    precioETH: '', precioTAK: '',
    salaEdificio: '', duracion: '',
    fechaCurso: '', impartidoPor: ''
  };

  async ngOnInit() {
    await this.cargarCursos();
    if (this.web3.account()) {
      this.balanceTAK.set(await this.web3.balanceTAK());
    }
  }

  async cargarCursos() {
    this.cargando.set(true);
    try {
      const cursos = await this.web3.obtenerCursos();
      this.cursos.set(cursos);
      for (const curso of cursos) {
        this.yaInscritos[curso.id] = await this.web3.estoyInscrito(curso.id);
      }
    } catch (err: any) {
      this.mostrarMensaje(err.message || 'Error al cargar cursos', 'error');
    } finally {
      this.cargando.set(false);
    }
  }

  async calcularTAKPreview() {
    if (!this.ethParaTAK || Number(this.ethParaTAK) <= 0) {
      this.takPreview.set('0');
      return;
    }
    const tak = await this.web3.calcularTAK(this.ethParaTAK.toString());
    this.takPreview.set(tak);
  }

  async comprarTAK() {
    if (!this.ethParaTAK || Number(this.ethParaTAK) <= 0) {
      this.mostrarMensaje('Ingresa la cantidad de ETH', 'error');
      return;
    }
    this.comprandoTAK.set(true);
    try {
      await this.web3.comprarTAK(this.ethParaTAK.toString());
      this.mostrarMensaje(`✅ Compraste ${this.takPreview()} TAK`, 'exito');
      this.ethParaTAK = '';
      this.takPreview.set('0');
      this.balanceTAK.set(await this.web3.balanceTAK());
    } catch (err: any) {
      this.mostrarMensaje(err.reason || err.message || 'Error al comprar TAK', 'error');
    } finally {
      this.comprandoTAK.set(false);
    }
  }

  async crearCurso() {
    const { nombre, precioETH, precioTAK, salaEdificio, duracion, fechaCurso, impartidoPor, descripcion } = this.nuevoCurso;
    if (!nombre || !salaEdificio || !duracion || !fechaCurso || !impartidoPor) {
      this.mostrarMensaje('Completa todos los campos obligatorios', 'error');
      return;
    }
    if (!precioETH && !precioTAK) {
      this.mostrarMensaje('Define al menos un precio (ETH o TAK)', 'error');
      return;
    }
    this.creando.set(true);
    try {
      await this.web3.crearCurso(
        nombre, descripcion,
        precioETH || '0', precioTAK || '0',
        salaEdificio, duracion, fechaCurso, impartidoPor
      );
      this.nuevoCurso = { nombre: '', descripcion: '', precioETH: '', precioTAK: '', salaEdificio: '', duracion: '', fechaCurso: '', impartidoPor: '' };
      this.mostrarMensaje('✅ Curso creado exitosamente', 'exito');
      await this.cargarCursos();
    } catch (err: any) {
      this.mostrarMensaje(err.reason || err.message || 'Error al crear curso', 'error');
    } finally {
      this.creando.set(false);
    }
  }

  async comprarConETH(cursoId: number) {
    this.comprando.set(true);
    try {
      await this.web3.comprarCursoETH(cursoId);
      this.mostrarMensaje('✅ Curso comprado con ETH', 'exito');
      await this.cargarCursos();
    } catch (err: any) {
      this.mostrarMensaje(err.reason || err.message || 'Error al comprar', 'error');
    } finally {
      this.comprando.set(false);
    }
  }

  async comprarConTAK(cursoId: number) {
    this.comprando.set(true);
    try {
      await this.web3.comprarCursoTAK(cursoId);
      this.mostrarMensaje('✅ Curso comprado con TAK', 'exito');
      this.balanceTAK.set(await this.web3.balanceTAK());
      await this.cargarCursos();
    } catch (err: any) {
      this.mostrarMensaje(err.reason || err.message || 'Error al comprar con TAK', 'error');
    } finally {
      this.comprando.set(false);
    }
  }

  private mostrarMensaje(texto: string, tipo: string) {
    this.mensaje.set(texto);
    this.tipoMensaje.set(tipo);
    setTimeout(() => this.mensaje.set(''), 4000);
  }
}
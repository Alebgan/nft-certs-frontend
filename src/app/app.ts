import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from './services/web3.service';
import { VerificarNftComponent } from './components/verificar-nft';
import { AdminEmitirComponent } from './components/admin-emitir/admin-emitir';
import { PerfilEstudianteComponent } from './components/perfil-estudiante/perfil-estudiante';
import { VerificacionPublicaComponent } from './components/verificacion-publica/verificacion-publica';
import { TiendaCursosComponent } from './components/tienda-cursos/tienda-cursos';
import { ActivatedRoute } from '@angular/router';

type Seccion = 'emitir' | 'verificar' | 'perfil'| 'tienda'| 'ganancias';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule,TiendaCursosComponent,VerificarNftComponent, AdminEmitirComponent, PerfilEstudianteComponent, VerificacionPublicaComponent],
  template: `
    <!-- HEADER -->
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <span class="logo-icon">🌐</span>
          <h1>Certificados NFT</h1>
        </div>
        <div class="header-right">
          @if (web3.account()) {
            <div class="wallet-info">
              <span class="wallet-label">Wallet:</span>
              <span class="wallet-address">{{ acortarWallet(web3.account()!) }}</span>
              <button class="btn-disconnect" (click)="desconectar()">Desconectar</button>
            </div>
          } @else {
            <button class="btn-connect" (click)="web3.connectWallet()">Conectar MetaMask</button>
          }
        </div>
      </div>
    </header>

    @if (web3.account()) {
      <div class="main-container">
        
        <!-- SIDEBAR ADMIN (solo si es owner) -->
        
          <aside class="sidebar">
            <nav class="sidebar-nav">
             @if (web3.esOwner()) {
                <button 
                  class="nav-item" 
                  [class.activo]="seccion() === 'emitir'"
                  (click)="seccion.set('emitir')">
                  <span class="icon"></span>
                  <span>Emitir Certificado</span>
                </button>
              }
                <button 
                  class="nav-item" 
                  [class.activo]="seccion() === 'verificar'"
                  (click)="seccion.set('verificar')">
                  <span class="icon"></span>
                  <span>Verificar</span>
                </button>
                <button 
                  class="nav-item" 
                  [class.activo]="seccion() === 'perfil'"
                  (click)="seccion.set('perfil')">
                  <span class="icon"></span>
                  <span>Perfil Estudiante</span>
                </button>
                <button 
                   class="nav-item" 
                   [class.activo]="seccion() === 'tienda'"
                   (click)="seccion.set('tienda')">
                   <span class="icon"></span>
                   <span>Tienda de Cursos</span>
                   </button>
                   @if (web3.esOwner()) {
                     <div class="sidebar-spacer"></div>
                     <button 
                       class="nav-item nav-ganancias" 
                       [class.activo]="seccion() === 'ganancias'"
                       (click)="seccion.set('ganancias'); cargarGanancias()">
                       <span class="icon">💰</span>
                       <span>Ganancias</span>
                       </button>
                    }
              
            </nav>
          </aside>
        

        <!-- CONTENIDO PRINCIPAL -->
        <main class="content" [class.sidebar-open]="web3.esOwner()">
          @if (seccion() === 'emitir' && web3.esOwner()) { <app-admin-emitir /> }
          @if (seccion() === 'verificar') { <app-verificar-nft /> }
          @if (seccion() === 'perfil') { <app-perfil-estudiante /> }
          @if (seccion() === 'tienda') { <app-tienda-cursos /> }
          @if (seccion() === 'ganancias' && web3.esOwner()) {
           <div class="panel-ganancias">
             <h2> Ganancias Acumuladas</h2>
             <p class="subtitulo">ETH recibido por compra de cursos en el contrato</p>

             <div class="ganancia-box">
              
                <p class="ganancia-valor">⟠ {{ gananciasETH() }} ETH</p>
                <p class="ganancia-usd">ganancias en ETH</p>
             </div>
             <div>
                <p class="ganancia-valor tak">🪙 {{ gananciasTAK() }} TAK</p>
                <p class="ganancia-usd">ganancias en TAK</p>
                <p class="ganancia-usd">disponible para retirar</p>
             </div>
             

            <div class="form-grupo">
              <label>Cantidad a retirar (ETH)</label>
              <input 
                type="number" 
                step="0.001"
                [(ngModel)]="cantidadRetirarETH"
                placeholder="Ej: 0.01"
                class="input"
              />
            </div>

            <button class="btn-retirar" (click)="retirarETH()" [disabled]="retirando()">
              @if (retirando()) { ⏳ Retirando... } @else {  Retirar a mi wallet }
            </button>
            <div class="form-grupo" style="margin-top:12px">
                  <label>Retirar TAK</label>
                  <input type="number" step="1" [(ngModel)]="cantidadRetirarTAK" placeholder="Ej: 10" class="input"/>
            </div>
            <button class="btn-retirar tak-btn" (click)="retirarTAK()" [disabled]="retirando()">
              @if (retirando()) { ⏳ } @else { 🪙 Retirar TAK }
            </button>

            @if (mensajeGanancias()) {
              <div class="mensaje" [class]="tipoMensajeGanancias()">
                {{ mensajeGanancias() }}
              </div>
            }
           </div>
          }
        </main>

      </div>
    } @else {
      @if (tieneDatosPublicos()) {
        <app-verificacion-publica />
      } @else {
        <div class="sin-conectar">
          <div class="sin-conectar-box">
            <h2>Bienvenido</h2>
            <p>Conecta tu wallet MetaMask para comenzar</p>
            <small>Asegúrate de estar en la red <strong>Sepolia Testnet</strong></small>
            <button class="btn-connect-large" (click)="web3.connectWallet()">Conectar MetaMask</button>
          </div>
        </div>
      }
    }

    <!-- FOOTER -->
    <footer class="footer">
      <p>&copy; 2026 Certificados NFT. Todos los derechos reservados.</p>
      <p>Solución de certificación digital basada en blockchain. <a href="#" target="_blank">Términos de uso</a></p>
    </footer>
  `,
  styles: [`
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

    /* HEADER */
    .header {
      background: linear-gradient(135deg, #1a2332 0%, #243548 100%);
      border-bottom: 1px solid #2d3e52;
      padding: 16px 0;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #fff;
    }

    .logo-icon { font-size: 2rem; }

    .logo h1 { font-size: 1.5rem; font-weight: 600; margin: 0; }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .wallet-info {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(255,255,255,0.05);
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
    }

    .wallet-label { font-size: 0.85rem; color: #a0aec0; }

    .wallet-address { font-family: monospace; font-size: 0.9rem; color: #fff; font-weight: 500; }

    .btn-connect, .btn-disconnect, .btn-connect-large {
      padding: 10px 20px;
      background: #4a90e2;
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-connect:hover, .btn-connect-large:hover { background: #357abd; }

    .btn-disconnect { padding: 8px 14px; font-size: 0.85rem; background: #e74c3c; }

    .btn-disconnect:hover { background: #c0392b; }

    /* LAYOUT PRINCIPAL */
    .main-container {
      display: flex;
      gap: 0;
      min-height: calc(100vh - 80px - 100px);
      width: 100%;
    }

    /* SIDEBAR */
    .sidebar {
      width: 240px;
      background: #16202e;
      border-right: 1px solid #2d3e52;
      padding: 20px 0;
      position: sticky;
      left: 0;
      top: 80px;
      min-height: calc(100vh - 80px);
      overflow-y: auto;
      display: flex;          
      flex-direction: column;
    }

    .sidebar-nav { display: flex; flex-direction: column; flex:1;}

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      background: none;
      border: none;
      color: #8fa3c0;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.3s;
      border-left: 3px solid transparent;
    }

    .nav-item:hover {
      background: rgba(74, 144, 226, 0.1);
      color: #a0aec0;
    }

    .nav-item.activo {
      background: rgba(74, 144, 226, 0.15);
      color: #4a90e2;
      border-left-color: #4a90e2;
    }

    .nav-item .icon { font-size: 1.2rem; }

    /* CONTENIDO */
    .content {
      flex: 1;
      padding: 40px;
      background: #0d1117;
      overflow-y: auto;
      display: flex;
      justify-content: center
    }

    .content > * {
      width: 100%;
      max-width: 700px;
    }

    .content.sidebar-open { margin-left: 1px; }



    /* SIN CONECTAR */
    .sin-conectar {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 80px - 100px);
      background: #0d1117;
    }

    .sin-conectar-box {
      text-align: center;
      padding: 40px;
      background: #16202e;
      border-radius: 12px;
      max-width: 400px;
    }

    .sin-conectar-box h2 { color: #fff; margin-bottom: 16px; font-size: 1.8rem; }

    .sin-conectar-box p { color: #8fa3c0; margin-bottom: 8px; }

    .sin-conectar-box small { color: #637080; display: block; margin-bottom: 20px; }

    .btn-connect-large { width: 100%; padding: 14px; font-size: 1rem; }

    /* FOOTER */
    .footer {
      background: linear-gradient(135deg, #1a2332 0%, #243548 100%);
      border-top: 1px solid #2d3e52;
      padding: 24px;
      text-align: center;
      color: #8fa3c0;
      font-size: 0.85rem;
      line-height: 1.6;
    }

    .footer p { margin: 4px 0; }

    .footer a { color: #4a90e2; text-decoration: none; }

    .footer a:hover { text-decoration: underline; }

 .sidebar-spacer {
   flex: 1;
   min-height: 40px;
 }

 .nav-ganancias {
   border-top: 1px solid #2d3e52;
   color: #f0a500 !important;
 }

 .nav-ganancias.activo {
   background: rgba(240, 165, 0, 0.15) !important;
   color: #f0a500 !important;
   border-left-color: #f0a500 !important;
 }

  /* Panel ganancias */
 .panel-ganancias {
   background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
   border: 1px solid #2d3e52;
   border-radius: 12px;
   padding: 24px;
   max-width: 480px;
   color: #e0e0e0;
 }

 .panel-ganancias h2 { color: #fff; margin-bottom: 6px; }
 .panel-ganancias .subtitulo { color: #8fa3c0; font-size: 0.85rem; margin-bottom: 24px; }

 .ganancia-box {
   background: rgba(240, 165, 0, 0.08);
   border: 1px solid rgba(240, 165, 0, 0.3);
   border-radius: 10px;
   padding: 24px;
   text-align: center;
   margin-bottom: 24px;
 }

 .ganancia-valor {
   font-size: 2rem;
   font-weight: 700;
   color: #f0a500;
   margin: 0 0 6px;
 }

 .ganancia-usd {
   color: #8fa3c0;
   font-size: 0.85rem;
   margin: 0;
 }

 .form-grupo { margin-bottom: 16px; }
 .form-grupo label { display: block; font-size: 0.82rem; color: #8fa3c0; margin-bottom: 6px; }
 .input {
   width: 100%;
   padding: 11px 14px;
   background: #16202e;
   border: 1px solid #2d3e52;
   border-radius: 8px;
   color: #fff;
   font-size: 0.9rem;
   box-sizing: border-box;
 }
 .input:focus { outline: none; border-color: #f0a500; }

 .btn-retirar {
   width: 100%;
   padding: 12px;
   background: linear-gradient(135deg, #f0a500 0%, #c8860a 100%);
   color: #fff;
   border: none;
   border-radius: 8px;
   cursor: pointer;
   font-weight: 600;
   font-size: 1rem;
   transition: all 0.3s;
 }
 .btn-retirar:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(240,165,0,0.3); }
 .btn-retirar:disabled { background: #4a5568; cursor: not-allowed; }

 .mensaje { padding: 12px; border-radius: 8px; margin-top: 16px; text-align: center; font-weight: 500; font-size: 0.9rem; }
 .mensaje.exito { background: rgba(39,174,96,0.1); color: #27ae60; border: 1px solid #27ae60; }
 .mensaje.error { background: rgba(231,76,60,0.1); color: #e74c3c; border: 1px solid #e74c3c; }  
  `]
})
export class App implements OnInit{
  public web3 = inject(Web3Service);
  public seccion = signal<Seccion>('perfil');
  public tieneDatosPublicos = signal<boolean>(false);
  private mostrarMensajeGanancias(texto: string, tipo: string) {
  this.mensajeGanancias.set(texto);
  this.tipoMensajeGanancias.set(tipo);
  setTimeout(() => this.mensajeGanancias.set(''), 4000);
 }

  gananciasETH = signal<string>('0');
  gananciasTAK = signal<string>('0');
  cargandoGanancias = signal<boolean>(false);
  retirando = signal<boolean>(false);
  cantidadRetirarETH = '';
  cantidadRetirarTAK = '';
  mensajeGanancias = signal<string>('');
  tipoMensajeGanancias = signal<string>('');


  acortarWallet(wallet: string): string {
    return wallet.slice(0, 6) + '...' + wallet.slice(-4);
  }

  desconectar() {
    this.web3.account.set(null);
    this.seccion.set('emitir');
  }
  private activatedRoute = inject(ActivatedRoute);
    ngOnInit() {
      this.activatedRoute.queryParams.subscribe(params => {
        this.tieneDatosPublicos.set(!!params['wallet']);
      });
    }

   async cargarGanancias() {
  this.cargandoGanancias.set(true);
  try {
    this.gananciasETH.set(await this.web3.verGananciasETH());
    this.gananciasTAK.set(await this.web3.verGananciasTAK());
  } finally {
    this.cargandoGanancias.set(false);
  }
}
async retirarETH() {
  if (!this.cantidadRetirarETH) return;
  this.retirando.set(true);
  try {
    await this.web3.retirarGananciasETH(this.cantidadRetirarETH.toString());
    this.mostrarMensajeGanancias('✅ ETH retirado exitosamente', 'exito');
    this.cantidadRetirarETH = '';
    await this.cargarGanancias();
  } catch (err: any) {
    this.mostrarMensajeGanancias(err.reason || err.message || 'Error', 'error');
  } finally {
    this.retirando.set(false);
  }
}

async retirarTAK() {
  if (!this.cantidadRetirarTAK) return;
  this.retirando.set(true);
  try {
    await this.web3.retirarGananciasTAK(this.cantidadRetirarTAK.toString());
    this.mostrarMensajeGanancias('✅ TAK retirado exitosamente', 'exito');
    this.cantidadRetirarTAK = '';
    await this.cargarGanancias();
  } catch (err: any) {
    this.mostrarMensajeGanancias(err.reason || err.message || 'Error', 'error');
  } finally {
    this.retirando.set(false);
  }
}  
}

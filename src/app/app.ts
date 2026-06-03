import { Component, inject, signal, OnInit } from '@angular/core';
import { Web3Service } from './services/web3.service';
import { VerificarNftComponent } from './components/verificar-nft';
import { AdminEmitirComponent } from './components/admin-emitir/admin-emitir';
import { PerfilEstudianteComponent } from './components/perfil-estudiante/perfil-estudiante';
import { VerificacionPublicaComponent } from './components/verificacion-publica/verificacion-publica';
import { ActivatedRoute } from '@angular/router';

type Seccion = 'emitir' | 'verificar' | 'perfil';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [VerificarNftComponent, AdminEmitirComponent, PerfilEstudianteComponent, VerificacionPublicaComponent],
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
              
            </nav>
          </aside>
        

        <!-- CONTENIDO PRINCIPAL -->
        <main class="content" [class.sidebar-open]="web3.esOwner()">
          @if (seccion() === 'emitir' && web3.esOwner()) { <app-admin-emitir /> }
          @if (seccion() === 'verificar') { <app-verificar-nft /> }
          @if (seccion() === 'perfil') { <app-perfil-estudiante /> }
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
    }

    .sidebar-nav { display: flex; flex-direction: column; }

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
  `]
})
export class App implements OnInit{
  public web3 = inject(Web3Service);
  public seccion = signal<Seccion>('perfil');
  public tieneDatosPublicos = signal<boolean>(false);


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
}

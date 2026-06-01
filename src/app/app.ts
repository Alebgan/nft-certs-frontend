// src/app/app.ts
import { Component, inject, signal } from '@angular/core';
import { Web3Service } from './services/web3.service';
import { VerificarNftComponent } from './components/verificar-nft';
import { AdminEmitirComponent } from './components/admin-emitir/admin-emitir';
import { PerfilEstudianteComponent } from './components/perfil-estudiante/perfil-estudiante';

type Seccion = 'admin' | 'verificar' | 'perfil';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [VerificarNftComponent, AdminEmitirComponent, PerfilEstudianteComponent],
  template: `
    <div class="app">

      <header>
        <h1>🎓 Certificados NFT</h1>
        <p class="subtitulo">Sistema de certificados digitales en Sepolia Testnet</p>
        @if (web3.account()) {
          <div class="cuenta">
            ✅ Wallet: <strong>{{ acortarWallet(web3.account()!) }}</strong>
          </div>
        } @else {
          <button class="btn-conectar" (click)="web3.connectWallet()">
            Conectar MetaMask
          </button>
        }
      </header>

      @if (web3.account()) {
       <nav>
        @if (web3.esOwner()) {
           <button [class.activo]="seccion() === 'admin'" (click)="seccion.set('admin')">
             🏫 Emitir Certificado
           </button>
        }
        <button [class.activo]="seccion() === 'verificar'" (click)="seccion.set('verificar')">
           🔍 Verificar
        </button>
        <button [class.activo]="seccion() === 'perfil'" (click)="seccion.set('perfil')">
           👨‍🎓 Perfil Estudiante
        </button>
       </nav>

        <main>
            @if (seccion() === 'admin' && web3.esOwner()) { <app-admin-emitir /> }
            @if (seccion() === 'verificar') { <app-verificar-nft /> }
            @if (seccion() === 'perfil') { <app-perfil-estudiante /> }
        </main>

      } @else {
        <div class="bienvenida">
          <p>Conecta tu wallet MetaMask para comenzar</p>
          <small>Asegúrate de estar en la red <strong>Sepolia Testnet</strong></small>
        </div>
      }

    </div>
  `,
  styles: [`
    .app { min-height: 100vh; background: #0d0d1a; color: #e0e0e0; font-family: 'Segoe UI', sans-serif; padding: 0 16px 40px; }
    header { text-align: center; padding: 40px 0 24px; border-bottom: 1px solid #1e1e3f; margin-bottom: 24px; }
    h1 { margin: 0 0 6px; font-size: 2rem; color: #fff; }
    .subtitulo { color: #666; margin: 0 0 20px; font-size: 0.9rem; }
    .btn-conectar { padding: 12px 28px; background: #e94560; color: #fff; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; }
    .cuenta { display: inline-block; padding: 8px 18px; background: #0f3460; border-radius: 8px; font-size: 0.9rem; }
    nav { display: flex; justify-content: center; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
    nav button { padding: 10px 24px; background: transparent; color: #aaa; border: 1px solid #333; border-radius: 8px; font-size: 0.95rem; cursor: pointer; }
    nav button.activo { background: #16213e; color: #fff; border-color: #e94560; }
    .bienvenida { text-align: center; padding: 60px 0; color: #555; }
    .bienvenida p { font-size: 1.1rem; margin-bottom: 8px; }
    .bienvenida strong { color: #aaa; }
  `]
})
export class App {
  public web3    = inject(Web3Service);
  public seccion = signal<Seccion>('admin');

  acortarWallet(wallet: string): string {
    return wallet.slice(0, 6) + '...' + wallet.slice(-4);
  }
}

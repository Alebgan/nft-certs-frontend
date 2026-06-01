// src/app/components/emitir-certificado/emitir-certificado.ts
// ─────────────────────────────────────────────────────────────
// Componente: formulario para que la institución emita un NFT
// Solo funciona si la wallet conectada es el owner del contrato
// ─────────────────────────────────────────────────────────────
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../services/web3.service';
 
@Component({
  selector: 'app-emitir-certificado',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="card">
      <h2>📜 Emitir Certificado NFT</h2>
      <p class="subtitulo">Solo disponible para la institución emisora</p>
 
      <!-- Campo: wallet del egresado -->
      <label>Wallet del egresado (dirección Ethereum)</label>
      <input
        type="text"
        [(ngModel)]="walletEgresado"
        placeholder="0x..."
      />
 
      <!-- Campo: URI de metadatos en IPFS -->
      <label>Token URI (enlace IPFS con los metadatos)</label>
      <input
        type="text"
        [(ngModel)]="tokenURI"
        placeholder="ipfs://QmHash..."
      />
      <small>
        Primero sube el JSON a Pinata.cloud y pega aquí el enlace ipfs://...
      </small>
 
      <!-- Botón emitir -->
      <button
        (click)="emitir()"
        [disabled]="web3.cargando() || !walletEgresado || !tokenURI"
      >
        @if (web3.cargando()) {
          ⏳ Esperando confirmación en Sepolia...
        } @else {
          Emitir NFT
        }
      </button>
 
      <!-- Resultado exitoso -->
      @if (tokenIdEmitido() !== null) {
        <div class="resultado-ok">
          ✅ ¡NFT emitido! Token ID asignado: <strong>#{{ tokenIdEmitido() }}</strong>
          <br>
          <a [href]="urlEtherscan()" target="_blank">
            Ver en Sepolia Etherscan →
          </a>
        </div>
      }
 
      <!-- Error -->
      @if (web3.error()) {
        <div class="resultado-error">
          ❌ {{ web3.error() }}
        </div>
      }
    </div>
  `,
  styles: [`
    .card {
      background: #1a1a2e;
      border: 1px solid #16213e;
      border-radius: 12px;
      padding: 24px;
      max-width: 560px;
      margin: 0 auto;
      color: #e0e0e0;
    }
    h2 { margin: 0 0 4px; font-size: 1.3rem; }
    .subtitulo { color: #888; font-size: 0.85rem; margin: 0 0 20px; }
    label { display: block; font-size: 0.85rem; color: #aaa; margin: 14px 0 4px; }
    input {
      width: 100%;
      box-sizing: border-box;
      background: #0f3460;
      border: 1px solid #e94560;
      border-radius: 8px;
      padding: 10px 14px;
      color: #fff;
      font-size: 0.9rem;
    }
    small { color: #666; font-size: 0.78rem; }
    button {
      width: 100%;
      margin-top: 20px;
      padding: 12px;
      background: #e94560;
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
    }
    button:disabled { background: #555; cursor: not-allowed; }
    .resultado-ok {
      margin-top: 16px;
      padding: 14px;
      background: #0d3b1e;
      border: 1px solid #2ecc71;
      border-radius: 8px;
      color: #2ecc71;
      font-size: 0.9rem;
      line-height: 1.6;
    }
    .resultado-ok a { color: #aaffcc; }
    .resultado-error {
      margin-top: 16px;
      padding: 14px;
      background: #3b0d0d;
      border: 1px solid #e74c3c;
      border-radius: 8px;
      color: #e74c3c;
      font-size: 0.9rem;
    }
  `]
})
export class EmitirCertificadoComponent {
  public web3 = inject(Web3Service);
 
  // Campos del formulario
  walletEgresado = '';
  tokenURI       = '';
 
  // Resultado
  tokenIdEmitido = signal<number | null>(null);
 
  urlEtherscan() {
    return `https://sepolia.etherscan.io/token/0xTU_CONTRATO?a=${this.tokenIdEmitido()}`;
  }
 
  async emitir() {
    try {
      const id = await this.web3.mintCertificate(this.walletEgresado, this.tokenURI);
      this.tokenIdEmitido.set(id);
      // Limpiar formulario
      this.walletEgresado = '';
      this.tokenURI = '';
    } catch {
      // El error ya lo maneja Web3Service en web3.error()
    }
  }
}
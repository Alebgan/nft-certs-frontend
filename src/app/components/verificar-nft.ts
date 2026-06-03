import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../services/web3.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-verificar-nft',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="card">
      <h2> Verificar Certificado NFT</h2>
      <p class="subtitulo">Comprueba al instante si un egresado posee un NFT específico</p>

      <label>Token ID del certificado</label>
      <input type="number" [(ngModel)]="tokenId" placeholder="Ej: 1" min="1"/>

      <label>Wallet del candidato a verificar</label>
      <input type="text" [(ngModel)]="walletAVerificar" placeholder="0x..."/>

      <button (click)="verificar()" [disabled]="web3.cargando() || !tokenId || !walletAVerificar">
        @if (web3.cargando()) { ⏳ Verificando... } @else { Verificar }
      </button>

      <!-- ✅ CERTIFICADO VÁLIDO -->
      @if (resultado() === true) {
        <div class="resultado-ok">
          ✅ VÁLIDO — La wallet <strong>{{ walletAVerificar }}</strong>
          posee el NFT <strong>#{{ tokenId }}</strong>
          <br><br>
          @if (info()) {
            <div class="info-detalle">
              <p><strong>Emisor:</strong> {{ info()?.emisor }}</p>
              <p><strong>Expiración:</strong> {{ formatearFecha(info()?.fechaExpiracion || 0) }}</p>
            </div>
          }
          @if (metadatos()) {
            <button class="btn-metadata" (click)="abrirMetadatos(metadatos())">
              Ver metadatos del certificado →
            </button>
          }
        </div>
      }

      <!--  CERTIFICADO INVÁLIDO - REVOCADO -->
      @if (resultado() === false && info() && info()!.revocado) {
        <div class="resultado-error">
           CERTIFICADO REVOCADO
          <br><br>
          <strong>Razón:</strong> Este certificado ha sido revocado por la institución emisora.
          <br><small>No debe ser considerado válido.</small>
        </div>
      }

      <!--  CERTIFICADO INVÁLIDO - EXPIRADO -->
      @if (resultado() === false && info() && !info()!.revocado && estaExpirado(info()!.fechaExpiracion)) {
        <div class="resultado-error">
           CERTIFICADO EXPIRADO
          <br><br>
          <strong>Fecha de expiración:</strong> {{ formatearFecha(info()?.fechaExpiracion || 0) }}
          <br><small>Este certificado ya no es válido.</small>
        </div>
      }

      <!-- ❌ GENERAL - WALLET NO POSEE EL NFT -->
      @if (resultado() === false && info() && !info()!.revocado && (info()!.fechaExpiracion === 0 || !estaExpirado(info()!.fechaExpiracion)) && !web3.cargando()) {
        <div class="resultado-error">
          ❌ INVÁLIDO — Esa wallet NO posee el NFT #{{ tokenId }}
        </div>
      }

      @if (web3.error()) {
        <div class="resultado-error">⚠️ {{ web3.error() }}</div>
      }
    </div>
  `,
  styles: [`
    .card { background: #11192b; border: 1px solid #16213e; border-radius: 12px; padding: 24px; max-width: 560px; margin: 0 auto; color: #e0e0e0; }
    h2 { margin: 0 0 4px; font-size: 1.3rem; }
    .subtitulo { color: #888; font-size: 0.85rem; margin: 0 0 20px; }
    label { display: block; font-size: 0.85rem; color: #aaa; margin: 14px 0 4px; }
    input { width: 100%; box-sizing: border-box; background: #0f3460; border: 1px solid #0040c9; border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; }
    button { width: 100%; margin-top: 20px; padding: 12px; background: #0040c9; color: #fff; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; }
    button:disabled { background: #555; cursor: not-allowed; }
    .resultado-ok { margin-top: 16px; padding: 14px; background: #0d3b1e; border: 1px solid #2ecc71; border-radius: 8px; color: #2ecc71; font-size: 0.9rem; line-height: 1.6; }
    .resultado-ok .info-detalle { background: rgba(46, 204, 113, 0.1); padding: 10px; border-radius: 6px; margin: 10px 0; font-size: 0.85rem; }
    .resultado-ok .info-detalle p { margin: 4px 0; }
    .btn-metadata { width: 100%; padding: 8px; background: transparent; border: 1px solid #2ecc71; color: #2ecc71; border-radius: 6px; cursor: pointer; font-size: 0.85rem; margin-top: 10px; }
    .resultado-error { margin-top: 16px; padding: 14px; background: #3b0d0d; border: 1px solid #e74c3c; border-radius: 8px; color: #e74c3c; font-size: 0.9rem; line-height: 1.6; }
  `]
})
export class VerificarNftComponent {
  public web3 = inject(Web3Service);

  tokenId          = '';
  walletAVerificar = '';
  resultado        = signal<boolean | null>(null);
  metadatos        = signal<string>('');
  info             = signal<{ revocado: boolean; fechaExpiracion: number; emisor: string } | null>(null);
  razonRevocacion  = signal<string>('');

  async verificar() {
    this.resultado.set(null);
    this.metadatos.set('');
    this.info.set(null);
    this.razonRevocacion.set('');

    // Verificar que la wallet posee el token
    const poseeToken = await this.web3.verificarNFT(Number(this.tokenId), this.walletAVerificar);

    // Verificar que el certificado es válido (no expirado, no revocado)
    const esCertificadoValido = await this.web3.esCertificadoValido(Number(this.tokenId));

    // Solo es válido si AMBAS condiciones se cumplen
    const esValido = poseeToken && esCertificadoValido;
    this.resultado.set(esValido);

    // Obtener información detallada del certificado
    const infoCompleta = await this.web3.obtenerInfoCertificado(Number(this.tokenId));
    this.info.set({
      revocado: infoCompleta.revocado,
      fechaExpiracion: infoCompleta.fechaExpiracion,
      emisor: infoCompleta.emisor
    });

    if (esValido) {
      const uri = await this.web3.obtenerMetadatos(Number(this.tokenId));
      this.metadatos.set(uri);
    }
  }

  formatearFecha(timestamp: number): string {
    if (timestamp === 0) return 'Nunca expira';
    return new Date(timestamp * 1000).toLocaleDateString('es-ES');
  }

  ipfsAHttp(uri: string): string {
    if (uri.startsWith('ipfs://')) return uri.replace('ipfs://', 'https://ipfs.io/ipfs/');
    if (uri.startsWith('bafk') || uri.startsWith('Qm')) return 'https://ipfs.io/ipfs/' + uri;
    return uri;
  }

  abrirMetadatos(uri: string) {
    window.open(this.ipfsAHttp(uri), '_blank', 'noopener,noreferrer');
  }

  estaExpirado(fechaExpiracion: number): boolean {
    if (fechaExpiracion === 0) return false;
    return Math.floor(Date.now() / 1000) > fechaExpiracion;
  }
}
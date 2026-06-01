// src/app/components/verificar-nft.ts
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../services/web3.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-verificar-nft',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="card">
      <h2>🔍 Verificar Certificado NFT</h2>
      <p class="subtitulo">Comprueba al instante si un egresado posee un NFT específico</p>
      <label>Token ID del certificado</label>
      <input type="number" [(ngModel)]="tokenId" placeholder="Ej: 42" min="1"/>
      <label>Wallet del candidato a verificar</label>
      <input type="text" [(ngModel)]="walletAVerificar" placeholder="0x..."/>
      <button (click)="verificar()" [disabled]="web3.cargando() || !tokenId || !walletAVerificar">
        @if (web3.cargando()) { ⏳ Consultando blockchain... } @else { Verificar }
      </button>
      @if (resultado() === true) {
        <div class="resultado-ok">
          ✅ VÁLIDO — La wallet <strong>{{ walletAVerificar }}</strong>
          es propietaria del NFT <strong>#{{ tokenId }}</strong>
          @if (metadatos()) {
            <button class="btn-link" (click)="abrirMetadatos()">Ver metadatos del certificado →</button>
          }
        </div>
      }
      @if (resultado() === false && !web3.cargando()) {
        <div class="resultado-error">❌ INVÁLIDO — Esa wallet NO posee el NFT #{{ tokenId }}</div>
      }
      @if (web3.error()) {
        <div class="resultado-error">⚠️ {{ web3.error() }}</div>
      }
    </div>
  `,
  styles: [`
    .card { background: #1a1a2e; border: 1px solid #16213e; border-radius: 12px; padding: 24px; max-width: 560px; margin: 0 auto; color: #e0e0e0; }
    h2 { margin: 0 0 4px; font-size: 1.3rem; }
    .subtitulo { color: #888; font-size: 0.85rem; margin: 0 0 20px; }
    label { display: block; font-size: 0.85rem; color: #aaa; margin: 14px 0 4px; }
    input { width: 100%; box-sizing: border-box; background: #0f3460; border: 1px solid #533483; border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; }
    button { width: 100%; margin-top: 20px; padding: 12px; background: #533483; color: #fff; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; }
    button:disabled { background: #555; cursor: not-allowed; }
    .resultado-ok { margin-top: 16px; padding: 14px; background: #0d3b1e; border: 1px solid #2ecc71; border-radius: 8px; color: #2ecc71; font-size: 0.9rem; line-height: 1.6; }
    .resultado-ok a { color: #aaffcc; }
    .resultado-error { margin-top: 16px; padding: 14px; background: #3b0d0d; border: 1px solid #e74c3c; border-radius: 8px; color: #e74c3c; font-size: 0.9rem; }
  `]
})
export class VerificarNftComponent {
  public web3 = inject(Web3Service);
  tokenId = '';
  walletAVerificar = '';
  resultado = signal<boolean | null>(null);
  metadatos = signal<string>('');

  async verificar() {
    this.resultado.set(null);
    this.metadatos.set('');
    const esValido = await this.web3.verificarNFT(Number(this.tokenId), this.walletAVerificar);
    this.resultado.set(esValido);
    if (esValido) {
      const uri = await this.web3.obtenerMetadatos(Number(this.tokenId));
      this.metadatos.set(uri);
    }
  }

  abrirMetadatos() {
   const url = this.ipfsAHttp(this.metadatos());
   console.log('URL de metadatos:', url);
   window.open(url, '_blank', 'noopener,noreferrer');
 }

  ipfsAHttp(uri: string): string {
  if (uri.startsWith('ipfs://')) {
    return uri.replace('ipfs://', 'https://ipfs.io/ipfs/');
  }
  if (uri.startsWith('bafk') || uri.startsWith('Qm')) {
    return 'https://ipfs.io/ipfs/' + uri;
  }
  return uri;
}
}
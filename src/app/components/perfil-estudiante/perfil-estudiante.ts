// src/app/components/perfil-estudiante/perfil-estudiante.ts
import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../../services/web3.service';
import QRCode from 'qrcode';

interface Certificado {
  tokenId: number;
  nombre: string;
  curso: string;
  institucion: string;
  fecha: string;
  calificacion: string;
  imagen: string;
  tokenURI: string;
}

@Component({
  selector: 'app-perfil-estudiante',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="contenedor">

      <!-- Vista estudiante: su propio perfil con QR -->
      @if (web3.account() && !web3.esOwner()) {
        <div class="mi-perfil">
          <h2>👨‍🎓 Mi Perfil</h2>
          <p class="subtitulo">Comparte tu QR con tu institución para recibir certificados</p>

          <div class="qr-seccion">
            <div class="qr-box">
              @if (qrDataUrl()) {
                <img [src]="qrDataUrl()" alt="QR wallet"/>
              }
            </div>
            <div class="qr-info">
              <p class="qr-label">Tu wallet</p>
              <p class="qr-wallet">{{ web3.account() }}</p>
              <small>El profe escanea este QR para emitirte un NFT</small>
              <button class="btn-copiar" (click)="copiarWallet()">
                {{ copiado() ? '✅ Copiado' : '📋 Copiar wallet' }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Buscador (visible para todos) -->
      <h2>🔍 Buscar Certificados</h2>
      <p class="subtitulo">Consulta todos los certificados NFT de una wallet</p>

      <div class="buscador">
        <input type="text" [(ngModel)]="walletBuscar" placeholder="Pega la wallet del estudiante: 0x..."/>
        <button (click)="buscar()" [disabled]="cargando() || !walletBuscar">
          @if (cargando()) { ⏳ } @else { Buscar }
        </button>
      </div>

      @if (web3.account()) {
        <button class="btn-mio" (click)="buscarMiWallet()">
          Ver mis propios certificados
        </button>
      }

      @if (error()) {
        <div class="resultado-error">⚠️ {{ error() }}</div>
      }

      @if (buscado() && certificados().length === 0 && !cargando()) {
        <div class="vacio">
          <p>Esta wallet no tiene certificados NFT todavía</p>
        </div>
      }

      @if (certificados().length > 0) {
        <div class="info-wallet">
          {{ certificados().length }} certificado(s) para <strong>{{ walletMostrada() }}</strong>
        </div>
        <div class="galeria">
          @for (cert of certificados(); track cert.tokenId) {
            <div class="cert-card">
              <div class="cert-imagen">
                @if (cert.imagen) {
                  <img [src]="ipfsAHttp(cert.imagen)" alt="certificado"/>
                } @else {
                  <div class="cert-imagen-placeholder">🎓</div>
                }
              </div>
              <div class="cert-info">
                <div class="token-id">NFT #{{ cert.tokenId }}</div>
                <div class="cert-curso">{{ cert.curso }}</div>
                <div class="cert-nombre">{{ cert.nombre }}</div>
                <div class="cert-meta">
                  <span>🏫 {{ cert.institucion }}</span>
                  <span>📅 {{ cert.fecha }}</span>
                  @if (cert.calificacion) {
                    <span>⭐ {{ cert.calificacion }}</span>
                  }
                </div>
                <button class="btn-ver" (click)="abrirMetadatos(cert.tokenURI)">
                  Ver en IPFS →
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .contenedor { max-width: 720px; margin: 0 auto; color: #e0e0e0; }
    h2 { margin: 0 0 4px; font-size: 1.3rem; }
    .subtitulo { color: #888; font-size: 0.85rem; margin: 0 0 16px; }
    .mi-perfil { background: #16213e; border: 1px solid #1e2d4a; border-radius: 12px; padding: 20px; margin-bottom: 28px; }
    .qr-seccion { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
    .qr-box { background: #fff; padding: 10px; border-radius: 10px; flex-shrink: 0; }
    .qr-box img { width: 140px; height: 140px; display: block; }
    .qr-info { flex: 1; }
    .qr-label { font-size: 11px; color: #666; margin: 0 0 4px; }
    .qr-wallet { font-size: 12px; font-family: monospace; color: #a88ad4; word-break: break-all; margin: 0 0 6px; }
    .qr-info small { font-size: 11px; color: #555; display: block; margin-bottom: 12px; }
    .btn-copiar { padding: 8px 16px; background: #0f3460; border: 1px solid #533483; color: #a88ad4; border-radius: 8px; cursor: pointer; font-size: 0.85rem; }
    .buscador { display: flex; gap: 10px; margin-bottom: 12px; }
    .buscador input { flex: 1; background: #0f3460; border: 1px solid #1a4a7a; border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; }
    .buscador button { padding: 10px 20px; background: #533483; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; white-space: nowrap; }
    .buscador button:disabled { background: #555; cursor: not-allowed; }
    .btn-mio { width: 100%; padding: 10px; background: transparent; border: 1px dashed #533483; color: #a88ad4; border-radius: 8px; cursor: pointer; font-size: 0.85rem; margin-bottom: 20px; }
    .info-wallet { font-size: 0.82rem; color: #888; margin-bottom: 16px; }
    .galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .cert-card { background: #16213e; border: 1px solid #1e2d4a; border-radius: 12px; overflow: hidden; }
    .cert-imagen { height: 160px; background: #0d1b2a; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .cert-imagen img { width: 100%; height: 100%; object-fit: cover; }
    .cert-imagen-placeholder { font-size: 3rem; }
    .cert-info { padding: 14px; }
    .token-id { font-size: 11px; color: #e94560; font-weight: 600; margin-bottom: 4px; }
    .cert-curso { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
    .cert-nombre { font-size: 13px; color: #aaa; margin-bottom: 10px; }
    .cert-meta { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #777; margin-bottom: 12px; }
    .btn-ver { width: 100%; padding: 8px; background: transparent; border: 1px solid #533483; color: #a88ad4; border-radius: 6px; cursor: pointer; font-size: 0.82rem; }
    .vacio { text-align: center; padding: 40px; color: #555; }
    .resultado-error { margin: 16px 0; padding: 14px; background: #3b0d0d; border: 1px solid #e74c3c; border-radius: 8px; color: #e74c3c; font-size: 0.9rem; }
  `]
})
export class PerfilEstudianteComponent implements OnInit {
  public web3 = inject(Web3Service);

  walletBuscar   = '';
  walletMostrada = signal<string>('');
  certificados   = signal<Certificado[]>([]);
  cargando       = signal<boolean>(false);
  error          = signal<string>('');
  buscado        = signal<boolean>(false);
  qrDataUrl      = signal<string>('');
  copiado        = signal<boolean>(false);

  async ngOnInit() {
    if (this.web3.account() && !this.web3.esOwner()) {
      await this.generarQR();
    }
  }

  async generarQR() {
    try {
      const walletUrl = `http://localhost:4200?wallet=${this.web3.account()}`;
      const url = await QRCode.toDataURL(walletUrl, {
        width: 140,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' }
      });
      this.qrDataUrl.set(url);
    } catch (err) {
      console.error('Error generando QR:', err);
    }
  }

  async copiarWallet() {
    await navigator.clipboard.writeText(this.web3.account()!);
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 2000);
  }

  async buscarMiWallet() {
    this.walletBuscar = this.web3.account()!;
    await this.buscar();
  }

  async buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.certificados.set([]);
    this.buscado.set(false);

    try {
      this.walletMostrada.set(this.walletBuscar.slice(0, 6) + '...' + this.walletBuscar.slice(-4));
      const certs: Certificado[] = [];
      const totalEmitidos = await this.web3.totalEmitidos();

      for (let i = 1; i <= totalEmitidos; i++) {
        try {
          const dueno = await this.web3.ownerOf(i);
          if (dueno.toLowerCase() === this.walletBuscar.toLowerCase()) {
            const uri = await this.web3.obtenerMetadatos(i);
            const meta = await this.fetchMetadatos(uri);
            certs.push({ tokenId: i, tokenURI: uri, ...meta });
          }
        } catch { continue; }
      }

      this.certificados.set(certs);
      this.buscado.set(true);
    } catch (err: any) {
      this.error.set('Error al buscar certificados. Verifica la wallet.');
    } finally {
      this.cargando.set(false);
    }
  }

  async fetchMetadatos(uri: string): Promise<Omit<Certificado, 'tokenId' | 'tokenURI'>> {
    try {
      const url = this.ipfsAHttp(uri);
      const res = await fetch(url);
      const data = await res.json();
      const attr = (key: string) => data.attributes?.find((a: any) => a.trait_type === key)?.value || '';
      return {
        nombre:       attr('Estudiante'),
        curso:        attr('Curso') || data.name || '',
        institucion:  attr('Institución'),
        fecha:        attr('Fecha'),
        calificacion: attr('Calificación'),
        imagen:       data.image || ''
      };
    } catch {
      return { nombre: '', curso: '', institucion: '', fecha: '', calificacion: '', imagen: '' };
    }
  }

  ipfsAHttp(uri: string): string {
    if (uri.startsWith('ipfs://')) return uri.replace('ipfs://', 'https://ipfs.io/ipfs/');
    if (uri.startsWith('bafk') || uri.startsWith('Qm')) return 'https://ipfs.io/ipfs/' + uri;
    return uri;
  }

  abrirMetadatos(uri: string) {
    window.open(this.ipfsAHttp(uri), '_blank', 'noopener,noreferrer');
  }
}
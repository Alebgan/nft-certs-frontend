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
 
      @if (web3.account() && !web3.esOwner()) {
        <div class="mi-perfil">
          <h2> Mi Perfil</h2>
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
                {{ copiado() ? '✅ Copiado' : ' Copiar wallet' }}
              </button>
              <p class="subtitulo"></p>
              <small> Para ver tus Nfts en wallet necesitaras importarlo con el ID y el contrato</small>
              <small> Contrato: 0xC1197b5162202E183EaA50B6651E7f043485465b</small> 
            </div>
          </div>
        </div>
      }
 
      <h2> Buscar Certificados</h2>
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
           {{ certificados().length }} certificado(s) encontrado(s) para <strong>{{ walletMostrada() }}</strong>
        </div>
        <div class="galeria">
          @for (cert of certificados(); track cert.tokenId) {
            <div class="cert-card">
              <div class="cert-imagen">
                @if (cert.imagen) {
                  <img [src]="ipfsAHttp(cert.imagen)" alt="certificado" class="cert-img"/>
                } @else {
                  <div class="cert-imagen-placeholder">🎓</div>
                }
                <div class="cert-badge">NFT # {{ cert.tokenId }}</div>
              </div>
 
              <div class="cert-contenido">
                <div class="cert-header">
                  <h3 class="cert-curso">{{ cert.curso }}</h3>
                  <span class="cert-institucion">{{ cert.institucion }}</span>
                </div>
 
                <div class="cert-estudiante">
                  <strong>{{ cert.nombre }}</strong>
                </div>
 
                <div class="cert-detalles">
                  <div class="detalle">
                    <span class="detalle-label"> Emisión</span>
                    <span class="detalle-valor">{{ cert.fecha }}</span>
                  </div>
                  @if (cert.calificacion) {
                    <div class="detalle">
                      <span class="detalle-label"> Calificación</span>
                      <span class="detalle-valor">{{ cert.calificacion }}</span>
                    </div>
                  }
                </div>
 
                <button class="btn-metadata" (click)="abrirMetadatos(cert.tokenURI)">
                  Ver certificado completo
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
    h2 { margin: 0 0 4px; font-size: 1.3rem; color: #fff; }
    .subtitulo { color: #8fa3c0; font-size: 0.85rem; margin: 0 0 16px; }
    
    .mi-perfil { background: linear-gradient(135deg, #16202e 0%, #1a2537 100%); border: 1px solid #2d3e52; border-radius: 12px; padding: 24px; margin-bottom: 28px; }
    .qr-seccion { display: flex; gap: 24px; align-items: center; flex-wrap: wrap; }
    .qr-box { background: #fff; padding: 12px; border-radius: 10px; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    .qr-box img { width: 140px; height: 140px; display: block; }
    .qr-info { flex: 1; }
    .qr-label { font-size: 11px; color: #8fa3c0; margin: 0 0 6px; text-transform: uppercase; letter-spacing: 0.5px; }
    .qr-wallet { font-size: 13px; font-family: monospace; color: #4a90e2; word-break: break-all; margin: 0 0 8px; background: rgba(74, 144, 226, 0.05); padding: 8px; border-radius: 6px; border-left: 3px solid #4a90e2; }
    .qr-info small { font-size: 12px; color: #637080; display: block; margin-bottom: 14px; }
    .btn-copiar { padding: 10px 18px; background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%); border: none; color: #fff; border-radius: 8px; cursor: pointer; font-size: 0.85rem; font-weight: 500; transition: all 0.3s; }
    .btn-copiar:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3); }
    
    .buscador { display: flex; gap: 10px; margin-bottom: 16px; }
    .buscador input { flex: 1; background: #16202e; border: 1px solid #2d3e52; border-radius: 8px; padding: 11px 14px; color: #fff; font-size: 0.9rem; }
    .buscador input:focus { outline: none; border-color: #4a90e2; background: #1a2537; }
    .buscador button { padding: 11px 22px; background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%); color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; white-space: nowrap; font-weight: 500; transition: all 0.3s; }
    .buscador button:hover { transform: translateY(-2px); }
    .buscador button:disabled { background: #4a5568; cursor: not-allowed; transform: none; }
    .btn-mio { width: 100%; padding: 11px; background: transparent; border: 1px dashed #4a90e2; color: #4a90e2; border-radius: 8px; cursor: pointer; font-size: 0.9rem; margin-bottom: 20px; transition: all 0.3s; }
    .btn-mio:hover { background: rgba(74, 144, 226, 0.05); }
    
    .info-wallet { font-size: 0.9rem; color: #8fa3c0; margin-bottom: 20px; text-align: center; }
    
    .galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
    .cert-card { background: linear-gradient(135deg, #16202e 0%, #1a2537 100%); border: 1px solid #2d3e52; border-radius: 12px; overflow: hidden; transition: all 0.3s ease; display: flex; flex-direction: column; }
    .cert-card:hover { border-color: #4a90e2; box-shadow: 0 8px 24px rgba(74, 144, 226, 0.15); transform: translateY(-4px); }
    
    .cert-imagen { position: relative; height: 180px; background: #0d1117; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .cert-imagen img { width: 100%; height: 100%; object-fit: cover; }
    .cert-imagen-placeholder { font-size: 3.5rem; opacity: 0.3; }
    .cert-badge { position: absolute; top: 12px; right: 12px; background: rgba(74, 144, 226, 0.9); color: #fff; padding: 6px 12px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; }
    
    .cert-contenido { padding: 20px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
    .cert-header { margin-bottom: 8px; }
    .cert-curso { font-size: 1.05rem; color: #fff; font-weight: 600; margin: 0 0 6px 0; line-height: 1.3; }
    .cert-institucion { font-size: 0.8rem; color: #8fa3c0; display: block; }
    .cert-estudiante { font-size: 0.9rem; color: #4a90e2; padding: 8px; background: rgba(74, 144, 226, 0.05); border-radius: 6px; border-left: 3px solid #4a90e2; }
    .cert-detalles { display: flex; gap: 12px; font-size: 0.85rem; margin-top: 4px; }
    .detalle { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center;  }
    .detalle-label { color: #637080; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; }
    .detalle-valor { color: #e0e0e0; font-weight: 500; margin-top: 2px; }
    .btn-metadata { width: 100%; padding: 10px; background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%); color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; font-weight: 500; transition: all 0.3s; margin-top: auto; }
    .btn-metadata:hover { background: linear-gradient(135deg, #357abd 0%, #2a5a9a 100%); transform: translateY(-2px); }
    
    .vacio { text-align: center; padding: 60px 20px; color: #637080; }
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
      const walletUrl = `https://nft-certs-frontend.vercel.app?wallet=${this.web3.account()}`;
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
        if (dueno.toLowerCase() !== this.walletBuscar.toLowerCase()) continue;

        const uri = await this.web3.obtenerMetadatos(i);

        // ✅ Saltar NFTs de compra de curso — no son certificados reales
        if (!uri || uri.startsWith('ipfs://curso')) continue;

        const meta = await this.fetchMetadatos(uri);
        certs.push({ tokenId: i, tokenURI: uri, ...meta });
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
    console.log('Fetching metadatos desde:', url); // ← ver qué URL se usa
    const res = await fetch(url);
    const data = await res.json();
    console.log('Metadatos recibidos:', data); // ← ver qué devuelve
    const attr = (key: string) => data.attributes?.find((a: any) => a.trait_type === key)?.value || '';
    return {
      nombre:       attr('Estudiante'),
      curso:        attr('Curso') || data.name || '',
      institucion:  attr('Institución'),
      fecha:        attr('Fecha Emisión'),
      calificacion: attr('Calificación'),
      imagen:       data.image || ''
    };
  } catch (e) {
    console.error('Error fetchMetadatos:', e); // ← ver el error exacto
    return { nombre: '', curso: '', institucion: '', fecha: '', calificacion: '', imagen: '' };
  }
}
 
  ipfsAHttp(uri: string): string {
  // En localhost usar ipfs.io, en producción usar Pinata
  const gateway = window.location.hostname === 'localhost' 
    ? 'https://ipfs.io/ipfs/' 
    : 'https://gateway.pinata.cloud/ipfs/';
    
  if (uri.startsWith('ipfs://')) return uri.replace('ipfs://', gateway);
  if (uri.startsWith('bafk') || uri.startsWith('Qm')) return gateway + uri;
  return uri;
  }
 
  abrirMetadatos(uri: string) {
    window.open(this.ipfsAHttp(uri), '_blank', 'noopener,noreferrer');
  }
}
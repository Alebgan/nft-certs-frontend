// src/app/components/verificacion-publica/verificacion-publica.ts
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ethers } from 'ethers';
 
interface CertificadoPublico {
  tokenId: number;
  nombre: string;
  curso: string;
  institucion: string;
  fecha: string;
  calificacion: string;
  imagen: string;
  estado: 'valido' | 'revocado' | 'expirado';
  emisor: string;
}
 
@Component({
  selector: 'app-verificacion-publica',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="contenedor-publico">
      
      <!-- HEADER PUBLICO -->
      <div class="header-publico">
        <div class="logo-publico">
          <span></span>
          <h1>Verificador</h1>
        </div>
        <p class="subtitulo-publico">Verifica certificados NFT académicos de forma pública</p>
      </div>
 
      <!-- CONTENIDO -->
      @if (cargando()) {
        <div class="cargando">
          <div class="spinner"></div>
          <p>Buscando certificados...</p>
        </div>
      }
 
      @if (!cargando() && walletMostrada()) {
        <div class="info-publica">
          <h2>Certificados de <strong>{{ walletMostrada() }}</strong></h2>
          @if (certificados().length > 0) {
            <p class="contador">{{ certificados().length }} certificado(s) encontrado(s)</p>
          }
        </div>
 
        @if (certificados().length === 0) {
          <div class="sin-certificados">
            <p>❌ Esta wallet no tiene certificados registrados</p>
          </div>
        }
 
        @if (certificados().length > 0) {
          <div class="galeria-publica">
            @for (cert of certificados(); track cert.tokenId) {
              <div class="cert-card-publico" [class]="'estado-' + cert.estado">
                
                <!-- IMAGEN Y ESTADO -->
                <div class="cert-header-publico">
                  <div class="cert-imagen-publica">
                    @if (cert.imagen) {
                      <img [src]="ipfsAHttp(cert.imagen)" alt="certificado"/>
                    } @else {
                      <div class="placeholder">🎓</div>
                    }
                  </div>
 
                  <div class="cert-estado">
                    @if (cert.estado === 'valido') {
                      <span class="badge-valido"> VÁLIDO</span>
                    }
                    @if (cert.estado === 'revocado') {
                      <span class="badge-revocado">⚠️ REVOCADO</span>
                    }
                    @if (cert.estado === 'expirado') {
                      <span class="badge-expirado">⏰ EXPIRADO</span>
                    }
                  </div>
                </div>
 
                <!-- INFO -->
                <div class="cert-info-publica">
                  <div class="cert-titulo">
                    <h3>{{ cert.curso }}</h3>
                    <span class="institucion">{{ cert.institucion }}</span>
                  </div>
 
                  <div class="cert-estudiante-pub">
                    <strong>{{ cert.nombre }}</strong>
                  </div>
 
                  <div class="cert-detalles-pub">
                    <div class="detalle-pub">
                      <span class="label">Estudiante</span>
                      <span class="valor">{{ cert.nombre }}</span>
                    </div>
                    <div class="detalle-pub">
                      <span class="label">Emisión</span>
                      <span class="valor">{{ cert.fecha }}</span>
                    </div>
                    @if (cert.calificacion) {
                      <div class="detalle-pub">
                        <span class="label">Calificación</span>
                        <span class="valor">{{ cert.calificacion }}</span>
                      </div>
                    }
                  </div>
 
                  <div class="cert-id">
                    Token ID: <strong>#{{ cert.tokenId }}</strong>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }
 
      @if (!cargando() && !walletMostrada()) {
        <div class="sin-wallet">
          <p>⚠️ No se encontró parámetro de wallet en la URL</p>
          <small>Usa: ?wallet=0x...</small>
        </div>
      }
    </div>
  `,
  styles: [`
    * { margin: 0; padding: 0; box-sizing: border-box; }
 
    .contenedor-publico {
      background: #0d1117;
      min-height: 100vh;
      padding: 40px 20px;
      color: #e0e0e0;
    }
 
    /* HEADER PUBLICO */
    .header-publico {
      max-width: 1000px;
      margin: 0 auto 40px;
      text-align: center;
      padding: 40px 20px;
      background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
      border-radius: 12px;
      border: 1px solid #2d3e52;
    }
 
    .logo-publico {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin-bottom: 16px;
    }
 
    .logo-publico span { font-size: 2.5rem; }
 
    .logo-publico h1 {
      font-size: 2rem;
      color: #fff;
      margin: 0;
    }
 
    .subtitulo-publico {
      color: #8fa3c0;
      font-size: 1rem;
      margin: 0;
    }
 
    /* INFO PUBLICA */
    .info-publica {
      max-width: 1000px;
      margin: 0 auto 30px;
      text-align: center;
    }
 
    .info-publica h2 {
      font-size: 1.5rem;
      color: #fff;
      margin-bottom: 8px;
    }
 
    .contador {
      color: #8fa3c0;
      font-size: 0.95rem;
    }
 
    /* CARGANDO */
    .cargando {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      gap: 20px;
    }
 
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #2d3e52;
      border-top: 4px solid #4a90e2;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
 
    @keyframes spin { to { transform: rotate(360deg); } }
 
    .cargando p { color: #8fa3c0; font-size: 1.1rem; }
 
    /* SIN CERTIFICADOS / SIN WALLET */
    .sin-certificados, .sin-wallet {
      max-width: 1000px;
      margin: 0 auto;
      text-align: center;
      padding: 60px 40px;
      background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
      border-radius: 12px;
      border: 1px solid #2d3e52;
      color: #8fa3c0;
    }
 
    .sin-certificados p, .sin-wallet p { font-size: 1.2rem; margin-bottom: 12px; }
 
    .sin-wallet small { color: #637080; display: block; }
 
    /* GALERIA PUBLICA */
    .galeria-publica {
      max-width: 1000px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }
 
    .cert-card-publico {
      background: linear-gradient(135deg, #16202e 0%, #1a2537 100%);
      border: 2px solid #2d3e52;
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
    }
 
    .cert-card-publico.estado-valido {
      border-color: #27ae60;
      box-shadow: 0 0 20px rgba(39, 174, 96, 0.2);
    }
 
    .cert-card-publico.estado-revocado {
      border-color: #e74c3c;
      box-shadow: 0 0 20px rgba(231, 76, 60, 0.2);
    }
 
    .cert-card-publico.estado-expirado {
      border-color: #f39c12;
      box-shadow: 0 0 20px rgba(243, 156, 18, 0.2);
    }
 
    .cert-card-publico:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 32px rgba(74, 144, 226, 0.2);
    }
 
    /* HEADER TARJETA */
    .cert-header-publico {
      position: relative;
      height: 200px;
      background: #0d1117;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
 
    .cert-imagen-publica {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
 
    .cert-imagen-publica img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
 
    .placeholder { font-size: 4rem; opacity: 0.2; }
 
    .cert-estado {
      position: absolute;
      top: 12px;
      right: 12px;
    }
 
    .badge-valido, .badge-revocado, .badge-expirado {
      padding: 8px 14px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.8rem;
      display: inline-block;
    }
 
    .badge-valido { background: rgba(39, 174, 96, 0.9); color: #fff; }
 
    .badge-revocado { background: rgba(231, 76, 60, 0.9); color: #fff; }
 
    .badge-expirado { background: rgba(243, 156, 18, 0.9); color: #fff; }
 
    /* INFO TARJETA */
    .cert-info-publica {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1;
    }
 
    .cert-titulo h3 {
      font-size: 1.1rem;
      color: #fff;
      margin: 0 0 6px;
      line-height: 1.3;
    }
 
    .institucion {
      font-size: 0.85rem;
      color: #8fa3c0;
    }
 
    .cert-estudiante-pub {
      padding: 10px;
      background: rgba(74, 144, 226, 0.05);
      border-radius: 6px;
      border-left: 3px solid #4a90e2;
      color: #4a90e2;
      font-size: 0.95rem;
    }
 
    .cert-detalles-pub {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 0.9rem;
    }
 
    .detalle-pub {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid rgba(74, 144, 226, 0.1);
    }
 
    .detalle-pub:last-child { border-bottom: none; }
 
    .detalle-pub .label { color: #637080; font-size: 0.8rem; text-transform: uppercase; }
 
    .detalle-pub .valor { color: #e0e0e0; font-weight: 500; }
 
    .cert-id {
      font-size: 0.85rem;
      color: #637080;
      text-align: center;
      padding-top: 8px;
      border-top: 1px solid rgba(74, 144, 226, 0.1);
    }
 
    .cert-id strong { color: #4a90e2; }
  `]
})
export class VerificacionPublicaComponent implements OnInit {
  private route = inject(ActivatedRoute);
 
  certificados = signal<CertificadoPublico[]>([]);
  cargando = signal<boolean>(false);
  walletMostrada = signal<string>('');
 
  private readonly DIRECCION_CONTRATO = '0x21872663ad753f6047593b37Aeadf7E8C0d3C61f';
  private readonly INFURA_RPC = 'https://sepolia.infura.io/v3/28bd9283bf33407da95094627e62f5bb';
  private readonly ABI = [
    'function ownerOf(uint256 tokenId) public view returns (address)',
    'function balanceOf(address owner) public view returns (uint256)',
    'function tokenURI(uint256 tokenId) public view returns (string)',
    'function totalEmitidos() public view returns (uint256)',
    'function esCertificadoValido(uint256 tokenId) public view returns (bool)',
    'function obtenerInfoCertificado(uint256 tokenId) public view returns (bool, bool, uint256, address)'
  ];
 
  async ngOnInit() {
    // Leer parámetro ?wallet= de la URL
    this.route.queryParams.subscribe(params => {
      const wallet = params['wallet'];
      if (wallet) {
        this.buscarCertificados(wallet);
      }
    });
  }
 
  async buscarCertificados(wallet: string) {
    this.cargando.set(true);
    this.walletMostrada.set(wallet.slice(0, 6) + '...' + wallet.slice(-4));
 
    try {
      // Conectar a Infura sin MetaMask
      const provider = new ethers.JsonRpcProvider(this.INFURA_RPC);
      const contract = new ethers.Contract(this.DIRECCION_CONTRATO, this.ABI, provider);
 
      const certs: CertificadoPublico[] = [];
      const totalEmitidos = await (contract as any).totalEmitidos();
 
      // Buscar todos los certificados de esta wallet
      for (let i = 1; i <= totalEmitidos; i++) {
        try {
          const dueno = await (contract as any).ownerOf(i);
          if (dueno.toLowerCase() === wallet.toLowerCase()) {
            const uri = await (contract as any).tokenURI(i);
            const metadatos = await this.fetchMetadatos(uri);
            
            // Obtener info del certificado (válido, revocado, expiración)
            const [valido, revocado, fechaExpiracion, emisor] = await (contract as any).obtenerInfoCertificado(i);
            
            // Determinar estado
            let estado: 'valido' | 'revocado' | 'expirado' = 'valido';
            if (revocado) {
              estado = 'revocado';
            } else if (fechaExpiracion > 0 && Math.floor(Date.now() / 1000) > fechaExpiracion) {
              estado = 'expirado';
            }
 
            certs.push({
              tokenId: i,
              estado,
              emisor,
              ...metadatos
            });
          }
        } catch { continue; }
      }
 
      this.certificados.set(certs);
    } catch (err) {
      console.error('Error buscando certificados:', err);
      this.certificados.set([]);
    } finally {
      this.cargando.set(false);
    }
  }
 
  async fetchMetadatos(uri: string): Promise<Omit<CertificadoPublico, 'tokenId' | 'estado' | 'emisor'>> {
    try {
      const url = this.ipfsAHttp(uri);
      const res = await fetch(url);
      const data = await res.json();
      const attr = (key: string) => data.attributes?.find((a: any) => a.trait_type === key)?.value || '';
      
      return {
        nombre: attr('Estudiante'),
        curso: attr('Curso') || data.name || '',
        institucion: attr('Institución'),
        fecha: attr('Fecha Emisión'),
        calificacion: attr('Calificación'),
        imagen: data.image || ''
      };
    } catch {
      return { nombre: '', curso: '', institucion: '', fecha: '', calificacion: '', imagen: '' };
    }
  }
 
  ipfsAHttp(uri: string): string {
    if (uri.startsWith('ipfs://')) return uri.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/');
    if (uri.startsWith('bafk') || uri.startsWith('Qm')) return 'https://gateway.pinata.cloud/ipfs/' + uri;
    return uri;
  }
}

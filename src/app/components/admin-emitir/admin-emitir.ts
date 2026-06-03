// src/app/components/admin-emitir/admin-emitir.ts
// Panel de administración para que el profe emita certificados NFT
import { Component, inject, signal, OnInit} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../../services/web3.service';
import { PinataService } from '../../services/pinata';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-emitir',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="card">
      <h2> Panel de Institución</h2>
      <p class="subtitulo">Emite un certificado NFT — los datos se suben a IPFS automáticamente</p>

      <!-- Datos del estudiante -->
      <div class="seccion">
        <div class="seccion-title">Datos del estudiante</div>
        <div class="grid">
          <div>
            <label>Nombre completo</label>
            <input type="text" [(ngModel)]="form.nombre" placeholder="Juan Pérez García"/>
          </div>
          <div>
            <label>Matrícula</label>
            <input type="text" [(ngModel)]="form.matricula" placeholder="21030045"/>
          </div>
          <div>
            <label>Wallet del estudiante</label>
            <input type="text" [(ngModel)]="form.wallet" placeholder="0x..."/>
          </div>
          <div>
            <label>Correo (opcional)</label>
            <input type="text" [(ngModel)]="form.correo" placeholder="estudiante@example.com"/>
          </div>
        </div>
      </div>

      <!-- Datos del certificado -->
      <div class="seccion">
        <div class="seccion-title">Datos del certificado</div>
        <div class="grid">
          <div>
            <label>Curso / Certificación</label>
            <input type="text" [(ngModel)]="form.curso" placeholder="CCNA: Redes Empresariales"/>
          </div>
          <div>
            <label>Fecha de expiración (opcional)</label>
            <input type="date" [(ngModel)]="form.fechaExpiracion" 
            placeholder="Deja vacío si nunca expira"/>
            <small>Si dejas vacío, el certificado nunca expirará</small>
          </div>
          <div>
            <label>Institución emisora</label>
            <input type="text" [(ngModel)]="form.institucion" placeholder="Cisco Networking Academy"/>
          </div>
          <div>
            <label>Fecha de emisión</label>
            <input type="date" [(ngModel)]="form.fecha"/>
          </div>
          <div>
            <label>Calificación</label>
            <input type="text" [(ngModel)]="form.calificacion" placeholder="92/100"/>
          </div>
        </div>
      </div>

      <!-- Imagen del certificado -->
      <div class="seccion">
        <div class="seccion-title">Imagen del certificado</div>
        <div class="upload-area" (click)="fileInput.click()">
          @if (imagenPreview()) {
            <img [src]="imagenPreview()" alt="preview"/>
          } @else {
            <div class="upload-placeholder">
              <span>📎</span>
              <p>Clic para seleccionar imagen (JPG, PNG)</p>
            </div>
          }
        </div>
        <input #fileInput type="file" accept="image/*" style="display:none"
          (change)="onImagenSeleccionada($event)"/>
      </div>

      <!-- Botón emitir -->
      <button (click)="emitir()" [disabled]="cargando() || !formularioValido()">
        @if (cargando()) {
          ⏳ {{ pasoActual() }}
        } @else {
           Emitir Certificado NFT
        }
      </button>

      <!-- Resultado -->
      @if (tokenIdEmitido() !== null) {
        <div class="resultado-ok">
          ✅ Certificado emitido exitosamente
          <br>Token ID: <strong>#{{ tokenIdEmitido() }}</strong>
          <br>Wallet del estudiante: <strong>{{ form.wallet }}</strong>
          <br><a [href]="'https://sepolia.etherscan.io/tx/' + txHash()" target="_blank">Ver transacción en Etherscan →</a>
        </div>
      }

      @if (error()) {
        <div class="resultado-error">❌ {{ error() }}</div>
      }
    </div>
  `,
  styles: [`
    .card { background: #11192b; border: 1px solid #16213e; border-radius: 12px; padding: 24px; max-width: 680px; margin: 0 auto; color: #e0e0e0; }
    h2 { margin: 0 0 4px; font-size: 1.3rem; }
    .subtitulo { color: #888; font-size: 0.85rem; margin: 0 0 20px; }
    .seccion { margin-bottom: 20px; }
    .seccion-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #666; margin-bottom: 10px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    label { display: block; font-size: 0.82rem; color: #aaa; margin-bottom: 4px; }
    input { width: 100%; box-sizing: border-box; background: #0f3460; border: 1px solid #1a4a7a; border-radius: 8px; padding: 9px 12px; color: #fff; font-size: 0.88rem; }
    .upload-area { border: 2px dashed #333; border-radius: 10px; padding: 20px; text-align: center; cursor: pointer; min-height: 120px; display: flex; align-items: center; justify-content: center; }
    .upload-area img { max-height: 150px; border-radius: 8px; }
    .upload-placeholder span { font-size: 2rem; display: block; margin-bottom: 8px; }
    .upload-placeholder p { color: #666; font-size: 0.85rem; margin: 0; }
    button { width: 100%; margin-top: 20px; padding: 14px; background: #e94560; color: #fff; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; font-weight: 500; }
    button:disabled { background: #555; cursor: not-allowed; }
    .resultado-ok { margin-top: 16px; padding: 14px; background: #0d3b1e; border: 1px solid #2ecc71; border-radius: 8px; color: #2ecc71; font-size: 0.9rem; line-height: 1.8; }
    .resultado-ok a { color: #aaffcc; }
    .resultado-error { margin-top: 16px; padding: 14px; background: #3b0d0d; border: 1px solid #e74c3c; border-radius: 8px; color: #e74c3c; font-size: 0.9rem; }
  `]
})
export class AdminEmitirComponent implements OnInit{
  private web3   = inject(Web3Service);
  private pinata = inject(PinataService);
  private route = inject(ActivatedRoute);

  form = {
    nombre: '', matricula: '', wallet: '', correo: '',
    curso: '', institucion: '', fecha: '', calificacion: '', fechaExpiracion: ''
  };

  imagenArchivo  = signal<File | null>(null);
  imagenPreview  = signal<string>('');
  cargando       = signal<boolean>(false);
  pasoActual     = signal<string>('');
  tokenIdEmitido = signal<number | null>(null);
  txHash         = signal<string>('');
  error          = signal<string>('');

  formularioValido(): boolean {
    return !!(this.form.nombre && this.form.matricula && this.form.wallet &&
              this.form.curso && this.form.institucion && this.form.fecha &&
              this.imagenArchivo());
  }

  ngOnInit() {
  this.route.queryParams.subscribe(params => {
    if (params['wallet']) {
      this.form.wallet = params['wallet'];
    }
  });
}

  onImagenSeleccionada(event: any) {
    const archivo = event.target.files[0];
    if (!archivo) return;
    this.imagenArchivo.set(archivo);
    const reader = new FileReader();
    reader.onload = (e) => this.imagenPreview.set(e.target?.result as string);
    reader.readAsDataURL(archivo);
  }

  async emitir() {
    this.cargando.set(true);
    this.error.set('');
    this.tokenIdEmitido.set(null);

    try {
      // Paso 1: subir imagen a IPFS
      this.pasoActual.set('Subiendo imagen a IPFS...');
      const imagenURI = await this.pinata.subirImagen(this.imagenArchivo()!);

      // Paso 2: subir metadatos a IPFS
      this.pasoActual.set('Subiendo metadatos a IPFS...');
      const metadatos = {
        name: `Certificado ${this.form.curso} - ${this.form.nombre}`,
        description: `Certificado emitido por ${this.form.institucion}`,
        image: imagenURI,
        attributes: [
          { trait_type: 'Estudiante',   value: this.form.nombre },
          { trait_type: 'Matrícula',    value: this.form.matricula },
          { trait_type: 'Curso',        value: this.form.curso },
          { trait_type: 'Institución',  value: this.form.institucion },
          { trait_type: 'Fecha Emisión',        value: this.form.fecha },
          { trait_type: 'Fecha Expiración', value: this.form.fechaExpiracion || 'Nunca' },
          { trait_type: 'Calificación', value: this.form.calificacion || 'Aprobado' }
        ]
      };
      const tokenURI = await this.pinata.subirMetadatos(metadatos);

      // Paso 3: mintear el NFT
      this.pasoActual.set('Esperando confirmación en MetaMask...');
      let timestamp = 0;
      if (this.form.fechaExpiracion) {
        timestamp = Math.floor(new Date(this.form.fechaExpiracion).getTime() / 1000);
      }
      
      console.log('=== DEPURACIÓN DE FECHAS ===');
      console.log('Fecha de emisión (form.fecha):', this.form.fecha);
      console.log('Fecha de expiración (form.fechaExpiracion):', this.form.fechaExpiracion);
      console.log('Timestamp de expiración enviado al contrato:', timestamp);
      console.log('Timestamp actual (ahora):', Math.floor(Date.now() / 1000));
      console.log('========================');
      
      const tokenId = await this.web3.mintCertificate(this.form.wallet, tokenURI, timestamp);
      this.tokenIdEmitido.set(tokenId);

      // Limpiar formulario
      this.form = { nombre: '', matricula: '', wallet: '', correo: '', curso: '', institucion: '', fecha: '', calificacion: '', fechaExpiracion: '' };
      this.imagenArchivo.set(null);
      this.imagenPreview.set('');

    } catch (err: any) {
      this.error.set(err.message || 'Error al emitir el certificado');
    } finally {
      this.cargando.set(false);
    }
  }
}
// src/app/services/pinata.service.ts
// Sube imágenes y JSONs a IPFS via Pinata automáticamente
import { Injectable } from '@angular/core';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class PinataService {

  private jwt = environment.pinataJWT;
  private baseUrl = 'https://api.pinata.cloud';

  // ─────────────────────────────────────────────
  // Sube una imagen a IPFS y retorna su CID
  // ─────────────────────────────────────────────
  async subirImagen(archivo: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', archivo);

    const response = await fetch(`${this.baseUrl}/pinning/pinFileToIPFS`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.jwt}` },
      body: formData
    });

    const data = await response.json();
    if (!data.IpfsHash) throw new Error('Error al subir imagen a IPFS');
    return `ipfs://${data.IpfsHash}`;
  }

  // ─────────────────────────────────────────────
  // Sube el JSON de metadatos a IPFS y retorna su CID
  // ─────────────────────────────────────────────
  async subirMetadatos(metadatos: object): Promise<string> {
    const response = await fetch(`${this.baseUrl}/pinning/pinJSONToIPFS`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.jwt}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(metadatos)
    });

    const data = await response.json();
    if (!data.IpfsHash) throw new Error('Error al subir metadatos a IPFS');
    return `ipfs://${data.IpfsHash}`;
  }
}
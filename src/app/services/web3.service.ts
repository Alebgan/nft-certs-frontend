// src/app/services/web3.service.ts
// ─────────────────────────────────────────────────────────────
// BASADO EN LA PLANTILLA DEL PROFESOR — extendido para NFT ERC-721
// ─────────────────────────────────────────────────────────────
import { Injectable, signal } from '@angular/core';
import { ethers } from 'ethers';
 
// ── ABI: solo las funciones que usa esta DApp ──────────────────
// Copia aquí el ABI completo que genera Hardhat en:
// artifacts/contracts/CertificadoNFT.sol/CertificadoNFT.json
const CERTIFICADO_ABI = [
  // Mint: emitir un NFT a un egresado
  "function mintCertificate(address to, string memory tokenURI) public returns (uint256)",
  // Consultar propietario de un token
  "function ownerOf(uint256 tokenId) public view returns (address)",
  // Consultar cuántos NFTs tiene una wallet
  "function balanceOf(address owner) public view returns (uint256)",
  // Consultar el URI de metadatos de un token
  "function tokenURI(uint256 tokenId) public view returns (string)",

  "function totalEmitidos() public view returns (uint256)",  // ← agregar
  // Evento que emite el contrato al mintear (para escuchar)
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];
 
// ── Dirección del contrato desplegado en Sepolia ───────────────
// Después de correr: npx hardhat run scripts/deploy.ts --network sepolia
// pega aquí la dirección que aparece en la consola
const DIRECCION_CONTRATO = "0x9e47fABEd8c025451BffBa9D40f45dc733415355"; // ← CAMBIAR
 
@Injectable({
  providedIn: 'root'
})
export class Web3Service {
 
  // ── Signals (igual que la plantilla del profesor) ────────────
  public account   = signal<string | null>(null);
  public esOwner = signal<boolean>(false);
  private readonly OWNER_ADDRESS = '0xf972460A1076D90D40B9541C75a6D2bD18F49CCB';
  public cargando  = signal<boolean>(false);
  public error     = signal<string | null>(null);
 
  private provider: any;
  private signer:   any;
  private contract: any;
 
  // ─────────────────────────────────────────────────────────────
  // 1. CONECTAR WALLET  (igual que la plantilla del profesor)
  // ─────────────────────────────────────────────────────────────
  async connectWallet() {
    if (!window.ethereum) {
      alert("Por favor instalar MetaMask!");
      return;
    }
    try {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await this.provider.send("eth_requestAccounts", []);
      this.account.set(accounts[0]);
      this.esOwner.set(accounts[0].toLowerCase() === this.OWNER_ADDRESS.toLowerCase());
      // Conectar al contrato una vez que hay wallet
      await this.connectToContract(DIRECCION_CONTRATO, CERTIFICADO_ABI);
    } catch (error) {
      console.error("El usuario rechazó la conexión", error);
    }
  }
 
  // ─────────────────────────────────────────────────────────────
  // 2. CONECTAR AL CONTRATO  (igual que la plantilla del profesor)
  // ─────────────────────────────────────────────────────────────
  async connectToContract(address: string, abi: any[]) {
    this.signer   = await this.provider.getSigner();
    this.contract = new ethers.Contract(address, abi, this.signer);
    return this.contract;
  }
 
  // ─────────────────────────────────────────────────────────────
  // 3. EMITIR (MINT) UN CERTIFICADO NFT  ← NUEVO para el proyecto
  // Parámetros:
  //   walletEgresado: dirección de la wallet del egresado
  //   tokenURI: URL de IPFS con los metadatos (ej. ipfs://QmHash...)
  // Retorna: el Token ID asignado
  // ─────────────────────────────────────────────────────────────
  async mintCertificate(walletEgresado: string, tokenURI: string): Promise<number> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      // Llama la función del smart contract — MetaMask pedirá confirmación
      const tx = await this.contract.mintCertificate(walletEgresado, tokenURI);
      // Esperar a que la transacción sea minada en Sepolia
      const receipt = await tx.wait();
      // El evento Transfer contiene el tokenId asignado
      const evento = receipt.logs[0];
      const tokenId = Number(evento.topics[3]);
      return tokenId;
    } catch (err: any) {
      this.error.set(err.reason || "Error al emitir el certificado");
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }
 
  // ─────────────────────────────────────────────────────────────
  // 4. VERIFICAR si una wallet posee un NFT específico  ← NUEVO
  // Parámetros:
  //   tokenId: número del NFT (ej. 1, 2, 3...)
  //   walletAVerificar: dirección que dice tener el NFT
  // Retorna: true si es el dueño, false si no
  // ─────────────────────────────────────────────────────────────
  async verificarNFT(tokenId: number, walletAVerificar: string): Promise<boolean> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      // ownerOf es lectura — no cuesta gas, no necesita MetaMask firmando
      const dueno = await this.contract.ownerOf(tokenId);
      // Comparar en minúsculas para evitar diferencias de capitalización
      return dueno.toLowerCase() === walletAVerificar.toLowerCase();
    } catch (err: any) {
      // Si el tokenId no existe el contrato lanza un error
      this.error.set("Token ID no encontrado o error de red");
      return false;
    } finally {
      this.cargando.set(false);
    }
  }
 
  // ─────────────────────────────────────────────────────────────
  // 5. OBTENER METADATOS de un NFT  ← NUEVO
  // Retorna el tokenURI (link a IPFS con nombre, institución, etc.)
  // ─────────────────────────────────────────────────────────────
  async obtenerMetadatos(tokenId: number): Promise<string> {
    try {
      return await this.contract.tokenURI(tokenId);
    } catch {
      return "";
    }
  }
 
  // ─────────────────────────────────────────────────────────────
  // 6. CUÁNTOS NFTs tiene una wallet  ← NUEVO
  // ─────────────────────────────────────────────────────────────
  async totalNFTs(wallet: string): Promise<number> {
    try {
      const balance = await this.contract.balanceOf(wallet);
      return Number(balance);
    } catch {
      return 0;
    }
  }
  async totalEmitidos(): Promise<number> {
    try {
      return await this.contract.totalEmitidos();
    } catch {
      return 0;
    }
  }

  // Consultar propietario de un token específico
  async ownerOf(tokenId: number): Promise<string> {
    try {
      return await this.contract.ownerOf(tokenId);
    } catch {
      return '';
    }
  }
}
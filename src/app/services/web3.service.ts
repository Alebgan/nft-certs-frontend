// src/app/services/web3.service.ts
import { Injectable, signal } from '@angular/core';
import { ethers } from 'ethers';

const CERTIFICADO_ABI = [
  "function mintCertificate(address to, string memory tokenURI, uint256 fechaExpiracion) public returns (uint256)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function balanceOf(address owner) public view returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string)",
  "function totalEmitidos() public view returns (uint256)",
  "function esCertificadoValido(uint256 tokenId) public view returns (bool)",
  "function obtenerInfoCertificado(uint256 tokenId) public view returns (bool, bool, uint256, address)",
  "function revocarCertificado(uint256 tokenId, string memory razon) public",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "function crearCurso(string nombre, string descripcion, uint256 precioETH, uint256 precioTAK, string salaEdificio, string duracion, string fechaCurso, string impartidoPor) returns (uint256)",
  "function comprarCursoETH(uint256 cursoId) payable returns (uint256)",
  "function comprarCursoTAK(uint256 cursoId) returns (uint256)",
  "function obtenerCurso(uint256 cursoId) view returns (tuple(uint256 id, string nombre, string descripcion, uint256 precioETH, uint256 precioTAK, string salaEdificio, string duracion, string fechaCurso, string impartidoPor, uint256 estudiantesInscritos, bool activo))",
  "function estoyInscrito(address estudiante, uint256 cursoId) view returns (bool)",
  "function obtengerMisCursos(address estudiante) view returns (uint256[])",
  "function totalCursos() view returns (uint256)",
  "function desactivarCurso(uint256 cursoId) public",
  "function retirarGananciasETH(uint256 cantidad) public",
  "function retirarGananciasTAK(uint256 cantidad) public",
  "function gananciasETH() view returns (uint256)",
  "function gananciasTAK() view returns (uint256)"
];

const TOKEN_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function comprarTokens() payable",
  "function calcularTokens(uint256 ethEnWei) view returns (uint256)",
  "function precioPorToken() view returns (uint256)",
  "function totalVendidos() view returns (uint256)",
  "function enviarRecompensa(address estudiante, uint256 cantidad) public",
  "function retirarETH() public",
  "function verBalanceETH() view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)"
];

const DIRECCION_CONTRATO = "0x85EF7f2E4021DE9A9912a0dA18388C67cCfB1e3B";
const DIRECCION_TOKEN    = "0x2d89281E9f3F3Eb094e4d21AFC89E4d346396aE6";

@Injectable({ providedIn: 'root' })
export class Web3Service {

  public account  = signal<string | null>(null);
  public esOwner  = signal<boolean>(false);
  public cargando = signal<boolean>(false);
  public error    = signal<string | null>(null);

  private readonly OWNER_ADDRESS = '0xf972460A1076D90D40B9541C75a6D2bD18F49CCB';
  private provider: any;
  private signer:   any;
  private contract: any;
  private tokenContract: any;

  // ─────────────────────────────────────────────────────────────
  // CONECTAR WALLET
  // ─────────────────────────────────────────────────────────────
  async connectWallet() {
    if (!window.ethereum) { alert("Por favor instalar MetaMask!"); return; }
    try {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await this.provider.send("eth_requestAccounts", []);
      this.account.set(accounts[0]);
      this.esOwner.set(accounts[0].toLowerCase() === this.OWNER_ADDRESS.toLowerCase());
      this.signer = await this.provider.getSigner();
      this.contract = new ethers.Contract(DIRECCION_CONTRATO, CERTIFICADO_ABI, this.signer);
      this.tokenContract = new ethers.Contract(DIRECCION_TOKEN, TOKEN_ABI, this.signer);
    } catch (error) {
      console.error("El usuario rechazó la conexión", error);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // CERTIFICADOS
  // ─────────────────────────────────────────────────────────────
  async mintCertificate(walletEgresado: string, tokenURI: string, fechaExpiracion: number = 0): Promise<number> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const tx = await this.contract.mintCertificate(walletEgresado, tokenURI, fechaExpiracion);
      const receipt = await tx.wait();
      const evento = receipt.logs[0];
      return Number(evento.topics[3]);
    } catch (err: any) {
      this.error.set(err.reason || "Error al emitir el certificado");
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async verificarNFT(tokenId: number, walletAVerificar: string): Promise<boolean> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const dueno = await this.contract.ownerOf(tokenId);
      return dueno.toLowerCase() === walletAVerificar.toLowerCase();
    } catch (err: any) {
      this.error.set("Token ID no encontrado o error de red");
      return false;
    } finally {
      this.cargando.set(false);
    }
  }

  async obtenerMetadatos(tokenId: number): Promise<string> {
    try { return await this.contract.tokenURI(tokenId); }
    catch { return ""; }
  }

  async totalNFTs(wallet: string): Promise<number> {
    try { return Number(await this.contract.balanceOf(wallet)); }
    catch { return 0; }
  }

  async totalEmitidos(): Promise<number> {
    try { return Number(await this.contract.totalEmitidos()); }
    catch { return 0; }
  }

  async ownerOf(tokenId: number): Promise<string> {
    try { return await this.contract.ownerOf(tokenId); }
    catch { return ''; }
  }

  async esCertificadoValido(tokenId: number): Promise<boolean> {
    try { return await this.contract.esCertificadoValido(tokenId); }
    catch { return false; }
  }

  async obtenerInfoCertificado(tokenId: number): Promise<{
    valido: boolean; revocado: boolean; fechaExpiracion: number; emisor: string;
  }> {
    try {
      const info = await this.contract.obtenerInfoCertificado(tokenId);
      return { valido: info[0], revocado: info[1], fechaExpiracion: Number(info[2]), emisor: info[3] };
    } catch {
      return { valido: false, revocado: false, fechaExpiracion: 0, emisor: '' };
    }
  }

  async revocarCertificado(tokenId: number, razon: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const tx = await this.contract.revocarCertificado(tokenId, razon);
      await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || "Error al revocar");
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // CURSOS
  // ─────────────────────────────────────────────────────────────
  async crearCurso(
    nombre: string, descripcion: string,
    precioETH: string, precioTAK: string,
    salaEdificio: string, duracion: string,
    fechaCurso: string, impartidoPor: string
  ) {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const precioETHWei = precioETH ? ethers.parseEther(precioETH.toString()) : 0n;
      const precioTAKWei = precioTAK ? ethers.parseUnits(precioTAK.toString(), 18) : 0n;
      const tx = await this.contract.crearCurso(
        nombre, descripcion, precioETHWei, precioTAKWei,
        salaEdificio, duracion, fechaCurso, impartidoPor
      );
      return await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async comprarCursoETH(cursoId: number) {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const curso = await this.contract.obtenerCurso(cursoId);
      const tx = await this.contract.comprarCursoETH(cursoId, { value: curso.precioETH });
      return await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async comprarCursoTAK(cursoId: number) {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const curso = await this.contract.obtenerCurso(cursoId);
      const precio = curso.precioTAK;

      // Aprobar al contrato gastar TAK
      const approveTx = await this.tokenContract.approve(DIRECCION_CONTRATO, precio);
      await approveTx.wait();

      // Comprar curso
      const tx = await this.contract.comprarCursoTAK(cursoId);
      return await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async obtenerCursos() {
    try {
      const total = Number(await this.contract.totalCursos());
      const cursos = [];
      for (let i = 1; i <= total; i++) {
        try {
          const curso = await this.contract.obtenerCurso(i);
          if (curso.activo) {
            cursos.push({
              id: Number(curso.id),
              nombre: curso.nombre,
              descripcion: curso.descripcion,
              precioETH: curso.precioETH,
              precioETHStr: ethers.formatEther(curso.precioETH),
              precioTAK: curso.precioTAK,
              precioTAKStr: ethers.formatUnits(curso.precioTAK, 18),
              salaEdificio: curso.salaEdificio,
              duracion: curso.duracion,
              fechaCurso: curso.fechaCurso,
              impartidoPor: curso.impartidoPor,
              estudiantesInscritos: Number(curso.estudiantesInscritos),
              activo: curso.activo
            });
          }
        } catch { continue; }
      }
      return cursos;
    } catch { return []; }
  }

  async estoyInscrito(cursoId: number): Promise<boolean> {
    try { return await this.contract.estoyInscrito(this.account(), cursoId); }
    catch { return false; }
  }

  async misCursos(): Promise<number[]> {
    try {
      const ids = await this.contract.obtengerMisCursos(this.account());
      return ids.map((id: any) => Number(id));
    } catch { return []; }
  }

  // ─────────────────────────────────────────────────────────────
  // TOKEN TAK
  // ─────────────────────────────────────────────────────────────
  async balanceTAK(wallet?: string): Promise<string> {
    try {
      const addr = wallet || this.account();
      const balance = await this.tokenContract.balanceOf(addr);
      return ethers.formatUnits(balance, 18);
    } catch { return "0"; }
  }

  async comprarTAK(ethAmount: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const tx = await this.tokenContract.comprarTokens({
        value: ethers.parseEther(ethAmount.toString())
      });
      await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async calcularTAK(ethAmount: string): Promise<string> {
    try {
      const wei = ethers.parseEther(ethAmount.toString());
      const tokens = await this.tokenContract.calcularTokens(wei);
      return ethers.formatUnits(tokens, 18);
    } catch { return "0"; }
  }

  async precioPorTAK(): Promise<string> {
    try {
      const precio = await this.tokenContract.precioPorToken();
      return ethers.formatEther(precio);
    } catch { return "0"; }
  }

  // ─────────────────────────────────────────────────────────────
  // GANANCIAS
  // ─────────────────────────────────────────────────────────────
  async verGananciasETH(): Promise<string> {
    try { return ethers.formatEther(await this.contract.gananciasETH()); }
    catch { return "0"; }
  }

  async verGananciasTAK(): Promise<string> {
    try { return ethers.formatUnits(await this.contract.gananciasTAK(), 18); }
    catch { return "0"; }
  }

  async retirarGananciasETH(cantidad: string): Promise<void> {
    this.cargando.set(true);
    try {
      const tx = await this.contract.retirarGananciasETH(ethers.parseEther(cantidad.toString()));
      await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  async retirarGananciasTAK(cantidad: string): Promise<void> {
    this.cargando.set(true);
    try {
      const tx = await this.contract.retirarGananciasTAK(ethers.parseUnits(cantidad.toString(), 18));
      await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  // Retirar ETH acumulado en el contrato del token TAK
  async retirarETHDelToken(): Promise<void> {
    this.cargando.set(true);
    try {
      const tx = await this.tokenContract.retirarETH();
      await tx.wait();
    } catch (err: any) {
      this.error.set(err.reason || err.message);
      throw err;
    } finally {
      this.cargando.set(false);
    }
  }

  // Mantener compatibilidad con panel de ganancias existente
  async verGanancias(): Promise<string> {
    return this.verGananciasETH();
  }

  async retirarGanancias(cantidad: string): Promise<void> {
    return this.retirarGananciasETH(cantidad);
  }
}
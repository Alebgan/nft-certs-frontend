# DApp de Certificados Académicos NFT + Tienda de Cursos

Una aplicación descentralizada (DApp) que permite a instituciones educativas emitir certificados digitales como NFTs en la blockchain de Ethereum, con tienda de cursos integrada y sistema de tokens académicos (TAK).

- **Repositorio:** github.com/Alebgan/nft-certs-frontend
- **Demo en Vivo:** nft-certs-frontend.vercel.app

---

## Características Principales

### Para Instituciones (Admin)
- **Emitir Certificados NFT** — Crea certificados digitales únicos e irrepetibles con imagen
- **Crear Cursos** — Publica cursos con precio en ETH y/o TAK
- **Gestión de Ganancias** — Retira ETH y TAK acumulados por ventas de cursos
- **Revocar Certificados** — Invalida certificados en caso de fraude
- **Fechas de Expiración** — Configura cuándo expira cada certificado
- **Metadata en IPFS** — Datos descentralizados y permanentes via Pinata

### Para Estudiantes
- **Tienda de Cursos** — Compra cursos pagando con ETH o tokens TAK
- **Comprar TAK** — Adquiere tokens académicos TAK con ETH directamente desde la app
- **Ver Mis Certificados** — Galería de todos los certificados recibidos
- **Código QR Personal** — Comparte tu wallet con un QR único para recibir certificados
- **Verificación Instantánea** — Verifica certificados sin conectar wallet

### Para Terceros / Reclutadores
- **Verificación Pública** — Escanea QR para ver certificados al instante
- **Sin Wallet Requerida** — Verifica directamente desde el navegador
- **Estado Claro** — Ve si el certificado es válido, revocado o expirado

---

## Stack Tecnológico

### Frontend
| Tecnología | Uso |
|---|---|
| Angular 20 | Framework web con Signals |
| TypeScript | Tipado fuerte |
| ethers.js v6 | Interacción con blockchain |
| qrcode | Generación de códigos QR |
| Vercel | Hosting y CI/CD |

### Smart Contracts
| Tecnología | Uso |
|---|---|
| Solidity ^0.8.20 | Lenguaje de contratos |
| OpenZeppelin | Estándares ERC-721 y ERC-20 |
| Hardhat 3 | Herramientas de desarrollo |

### Blockchain & Servicios
| Servicio | Uso |
|---|---|
| Ethereum Sepolia Testnet | Red de prueba |
| Infura | Nodo RPC |
| Pinata / IPFS | Almacenamiento descentralizado |
| MetaMask | Wallet Ethereum |

---

## Contratos Desplegados en Sepolia

### CertificadoNFT.sol
- **Dirección:** `0x85EF7f2E4021DE9A9912a0dA18388C67cCfB1e3B`
- **Estándar:** ERC-721 Soulbound (no transferible)

Funciones principales:
```solidity
// Emitir certificado (solo owner)
function mintCertificate(address to, string memory tokenURI, uint256 fechaExpiracion) returns (uint256)

// Comprar curso con ETH
function comprarCursoETH(uint256 cursoId) payable returns (uint256)

// Comprar curso con TAK
function comprarCursoTAK(uint256 cursoId) returns (uint256)

// Verificar validez
function esCertificadoValido(uint256 tokenId) returns (bool)

// Revocar certificado (solo owner)
function revocarCertificado(uint256 tokenId, string memory razon)
```

### TokenAcademico.sol (TAK)
- **Dirección:** `0x2d89281E9f3F3Eb094e4d21AFC89E4d346396aE6`
- **Estándar:** ERC-20
- **Precio inicial:** 0.001 ETH = 1 TAK

Funciones principales:
```solidity
// Comprar TAK con ETH
function comprarTokens() payable

// Calcular cuántos TAK obtienes por X ETH
function calcularTokens(uint256 ethEnWei) view returns (uint256)

// Enviar TAK como recompensa (solo owner)
function enviarRecompensa(address estudiante, uint256 cantidad)
```

---

## Instalación

### 1. Clonar Repositorio
```bash
git clone https://github.com/Alebgan/nft-certs-frontend.git
cd nft-certs-frontend
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
Crea el archivo `src/environments/environment.ts`:
```typescript
export const environment = {
  pinataJWT: 'YOUR_PINATA_JWT_HERE'
};
```

Para obtener el JWT de Pinata:
1. Inicia sesión en [pinata.cloud](https://pinata.cloud)
2. Ve a **API Keys**
3. Copia tu JWT y reemplázalo en `environment.ts`

### 4. Ejecutar en Desarrollo
```bash
ng serve
```

---

## Cómo Usar

### Instituciones (Admin)

**Emitir un certificado:**
1. Conecta MetaMask con la wallet del owner en Sepolia Testnet
2. Ve a **Emitir Certificado**
3. Completa el formulario: nombre, matrícula, curso, institución, fecha, calificación
4. Sube la imagen del certificado
5. Click **Emitir** → confirma en MetaMask (~30 segundos)

**Crear un curso:**
1. Ve a **Tienda de Cursos**
2. Completa el formulario con nombre, descripción, precios en ETH y/o TAK, sala, duración, fecha e instructor
3. Click **Crear Curso** → confirma en MetaMask

**Retirar ganancias:**
1. Ve a **Ganancias** (al fondo del sidebar)
2. Ve el ETH y TAK acumulados
3. Ingresa la cantidad y retira a tu wallet

### Estudiantes

**Comprar un curso:**
1. Conecta MetaMask en Sepolia Testnet
2. Ve a **Tienda de Cursos**
3. Opcionalmente compra TAK con ETH desde el botón **+ Comprar TAK**
4. Elige pagar con **ETH** o **TAK** en el curso deseado
5. Confirma en MetaMask

**Ver tus certificados:**
1. Ve a **Perfil Estudiante**
2. Click **Ver mis propios certificados**
3. O busca cualquier wallet en el buscador

### Reclutadores / Terceros

1. El estudiante comparte su QR o URL con `?wallet=0x...`
2. Abre la URL — **no necesitas MetaMask**
3. La app muestra automáticamente todos los certificados con su estado

---

## Flujos del Sistema

### Emisión de Certificados
```
Admin llena formulario
  → Imagen sube a Pinata IPFS
  → Metadatos JSON suben a Pinata IPFS
  → mintCertificate(wallet, ipfsHash, fechaExpiracion)
  → MetaMask firma la transacción
  → Blockchain crea NFT único (Soulbound)
  → Estudiante recibe NFT en su wallet
```

### Compra de Curso con TAK
```
Estudiante compra TAK con ETH
  → TokenAcademico.comprarTokens() { value: ETH }
  → Recibe TAK en su wallet
  → Aprueba al contrato gastar TAK (approve)
  → CertificadoNFT.comprarCursoTAK(cursoId)
  → TAK se transfiere al contrato
  → Estudiante queda inscrito
```

### Verificación Pública
```
Reclutador escanea QR → URL con ?wallet=0xABC
  → App detecta parámetro automáticamente
  → Consulta blockchain via Infura (sin MetaMask)
  → Filtra solo certificados reales (ignora NFTs de inscripción)
  → Descarga metadatos desde IPFS
  → Muestra galería con estado: Válido / Revocado / Expirado
```

---

## Estructura del Proyecto

```
nft-certs-frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── admin-emitir/              # Panel para emitir certificados
│   │   │   ├── tienda-cursos/             # Tienda de cursos (ETH + TAK)
│   │   │   ├── perfil-estudiante/         # Galería de certificados
│   │   │   ├── verificar-nft/             # Verificar certificados
│   │   │   └── verificacion-publica/      # Verificación sin MetaMask
│   │   ├── services/
│   │   │   ├── web3.service.ts            # Blockchain: NFT + cursos + TAK
│   │   │   └── pinata.service.ts          # Almacenamiento en IPFS
│   │   └── app.ts                         # Componente raíz + navegación
│   └── environments/
│       └── environment.ts                 # JWT de Pinata
│
└── nft-certs-hardhat/
    ├── contracts/
    │   ├── CertificadoNFT.sol             # NFT + tienda de cursos
    │   └── TokenAcademico.sol             # Token ERC-20 TAK
    ├── scripts/
    │   └── deploy.ts                      # Deploy ambos contratos
    └── hardhat.config.ts
```

---

## Seguridad

| Mecanismo | Descripción |
|---|---|
| **Soulbound Tokens** | Los certificados no se pueden transferir ni vender |
| **Solo Owner Emite** | Únicamente la institución puede crear certificados |
| **Revocación** | Admin puede invalidar certificados al instante |
| **Expiración Automática** | El contrato verifica fechas automáticamente |
| **IPFS Descentralizado** | Los metadatos no dependen de ningún servidor central |
| **Separación de flujos** | Los NFTs de inscripción de cursos no aparecen como certificados |

---

## Troubleshooting

**MetaMask no se conecta**
- Asegúrate de estar en **Sepolia Testnet**
- Recarga la página

**Error al subir a IPFS**
- Verifica que el JWT de Pinata sea válido
- La imagen debe ser menor a 10MB

**Certificado no aparece en perfil**
- Espera confirmación en blockchain (~30 segundos)
- Solo aparecen certificados emitidos por el admin, no NFTs de inscripción de cursos

**Error al comprar TAK / curso**
- Verifica tener suficiente Sepolia ETH para gas
- Para pagar con TAK necesitas primero comprar TAK y luego aprobar el gasto

**CORS en localhost con IPFS**
- En desarrollo se usa `ipfs.io` como gateway
- En producción (Vercel) se usa `gateway.pinata.cloud` automáticamente

---

## Licencia

MIT License — Libre para usar con atribución.


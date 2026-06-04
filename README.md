#  DApp de Certificados Académicos NFT

Una aplicación descentralizada (DApp) que permite a instituciones educativas emitir certificados digitales como NFTs en la blockchain de Ethereum, verificables de forma pública.

Repositorio: [github.com/Alebgan/nft-certs-frontend](https://github.com/Alebgan/nft-certs-frontend)  
Demo en Vivo: [nft-certs-frontend.vercel.app](https://nft-certs-frontend.vercel.app)

---

##  Características Principales

###  Para Instituciones (Admin)
-  **Emitir Certificados NFT** - Crea certificados digitales únicos e irrepetibles
-  **Panel de Control** - Interfaz intuitiva para gestionar certificados
-  **Fechas de Expiración** - Configura cuándo expira cada certificado
-  **Revocar Certificados** - Invalida certificados en caso de fraude o devolución
-  **Metadata en IPFS** - Datos descentralizados y permanentes

###  Para Estudiantes
-  **Ver Mis Certificados** - Galería de todos los certificados recibidos
-  **Código QR Personal** - Comparte tu wallet con un QR único
-  **Verificación Instant** - Verifica certificados sin conectar wallet

###  Para Terceros
-  **Verificación Pública** - Escanea QR para ver certificados al instante
-  **Sin Wallet Requerida** - Verifica directamente desde navegador
-  **Estado Claro** - Ve si es válido, revocado o expirado

---

##  Stack Tecnológico

### Frontend
- **Angular 20** - Framework web moderno con Signals
- **TypeScript** - Tipado fuerte
- **ethers.js v6** - Librería para interactuar con blockchain
- **qrcode** - Generación de códigos QR
- **Vercel** - Hosting y CI/CD

### Smart Contracts
- **Solidity ^0.8.20** - Lenguaje de contratos inteligentes
- **OpenZeppelin** - Estándares ERC-721 y utilidades
- **Hardhat 3** - Herramientas de desarrollo

### Blockchain & Servicios
- **Ethereum Sepolia Testnet** - Red de prueba
- **Infura** - Nodo RPC para leer/escribir blockchain
- **Pinata/IPFS** - Almacenamiento descentralizado
- **MetaMask** - Wallet Ethereum

---


##  Instalación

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

Crea archivo `src/environments/environment.ts`:

```typescript
export const environment = {
  pinataJWT: 'YOUR_PINATA_JWT_HERE'
};
```

Obtener JWT de Pinata:
1. Inicia sesión en [pinata.cloud](https://pinata.cloud)
2. Ve a API Keys
3. Copia tu JWT
4. Reemplaza en `environment.ts`

### 4. Ejecutar Servidor de Desarrollo
```bash
ng serve
```


##  Cómo Usar

### Para Instituciones (Admin)

1. **Conectar MetaMask**
   - Click "Conectar MetaMask"
   - Selecciona la wallet del owner
   - Asegúrate estar en Sepolia Testnet

2. **Ir a "Emitir Certificado"**
   - Completa formulario:
     - Nombre estudiante
     - Matrícula
     - Curso
     - Institución
     - Fecha de emisión
     - Fecha de expiración
     - Calificación
   - Sube imagen del certificado

3. **Emitir**
   - Click "Emitir Certificado"
   - Confirma en MetaMask
   - Espera confirmación (~30 segundos)
   - ¡Certificado NFT creado!

### Para Estudiantes

1. **Ver "Perfil Estudiante"**
   - Ves tu código QR personal
   - Puedes copiar tu wallet
   - Comparte QR con institución

2. **Buscar Certificados**
   - Pega wallet en buscador
   - Click "Buscar"
   - Ve tu galería de certificados
   - Cada uno muestra: estado, fecha, institución

### Para Reclutadores

1. **Escanear QR**
   - Estudiante comparte su QR
   - Abre la URL (automáticamente con ?wallet=)
   - **SIN necesidad de MetaMask**

2. **Ver Certificados**
   - Automáticamente busca todos sus certificados
   - Muestra estado:  Válido /  Revocado /  Expirado
   - Descarga datos de IPFS

---

##  Estructura del Proyecto

```
nft-certs-frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── admin-emitir/              # Panel para emitir certificados
│   │   │   │   └── admin-emitir.ts
│   │   │   ├── verificar-nft/             # Verificar certificados
│   │   │   │   └── verificar-nft.ts
│   │   │   ├── perfil-estudiante/         # Galería de certificados
│   │   │   │   └── perfil-estudiante.ts
│   │   │   └── verificacion-publica/      # Verificación sin MetaMask
│   │   │       └── verificacion-publica.ts
│   │   ├── services/
│   │   │   ├── web3.service.ts            # Interacción con blockchain
│   │   │   └── pinata.service.ts          # Almacenamiento en IPFS
│   │   ├── app.ts                         # Componente raíz
│   │   └── global.d.ts                    # Tipos TypeScript
│   ├── environments/
│   │   └── environment.ts                 # Variables de entorno
│   ├── styles.css                         # Estilos globales
│   └── main.ts                            # Punto de entrada
├── nft-certs-hardhat/
│   ├── contracts/
│   │   └── CertificadoNFT.sol            # Contrato principal
│   ├── scripts/
│   │   └── deploy.ts                      # Script de deployment
│   └── hardhat.config.ts
├── angular.json                           # Configuración Angular
├── package.json                           # Dependencias
└── README.md                              # Este archivo
```

---

##  Contratos Inteligentes

### CertificadoNFT.sol

**Red:** Ethereum Sepolia  
**Dirección:** `0x21872663ad753f6047593b37Aeadf7E8C0d3C61f`  
**Estándar:** ERC-721 (NFT)

#### Funciones Principales

```solidity
// Emitir un nuevo certificado (solo owner)
function mintCertificate(
  address to,
  string memory tokenURI,
  uint256 fechaExpiracion
) returns (uint256 tokenId)

// Verificar si un certificado es válido
function esCertificadoValido(uint256 tokenId) returns (bool)

// Obtener información del certificado
function obtenerInfoCertificado(uint256 tokenId) 
  returns (bool revocado, bool valido, uint256 fechaExpiracion, address emisor)

// Revocar un certificado (solo owner)
function revocarCertificado(uint256 tokenId, string memory razon)

// Ver metadatos en IPFS
function tokenURI(uint256 tokenId) returns (string)
```

**Características:**
- ERC-721 Standard (NFT único)
- Soulbound (no transferible)
- Sistema de expiración
- Metadata en IPFS

---

##  Flujo de Emisión

```
1. Admin emite certificado
   ↓
2. Imagen → Pinata IPFS
   ↓
3. Metadata JSON → Pinata IPFS
   ↓
4. Web3Service → mintCertificate(wallet, ipfsHash, fecha)
   ↓
5. MetaMask → Firma transacción
   ↓
6. Infura → Envía a Blockchain
   ↓
7. Smart Contract → Crea NFT único
   ↓
8. Blockchain → Almacena Token ID + URI + Estado
```

---

##  Flujo de Verificación

```
RECLUTADOR (Sin MetaMask)
↓
Escanea QR → URL con ?wallet=0xABC...
↓
App detecta parámetro
↓
Usa Infura (sin MetaMask)
↓
Busca certificados en blockchain
↓
Obtiene metadata desde Pinata IPFS
↓
Muestra galería:  Válido /  Revocado /  Expirado
```

---

##  Seguridad

### Protecciones Implementadas

1. **Soulbound Tokens**
   - Los certificados NO se pueden transferir
   - Solo el propietario puede ver sus certificados

2. **Solo Owner Puede Emitir**
   - Únicamente la institución (owner) puede crear certificados
   - Evita certificados falsos

3. **Revocación Inmediata**
   - Admin puede revocar cualquier certificado
   - Se refleja al instante en verificación

4. **Expiración Automática**
   - Los certificados pueden expirar en fecha configurada
   - Sistema verifica automáticamente

5. **Descentralización**
   - Metadata en IPFS (no controlado por nadie)

---


##  Testing

### Verificar Que Todo Funciona

1. **Conectar wallet**
   ```
    Debe mostrar dirección acortada
   ```

2. **Emitir certificado** (como admin)
   ```
    Debe confirmar en MetaMask
    Debe mostrar Token ID
   ```

3. **Buscar certificado**
   ```
    Debe encontrar el certificado emitido
    Debe mostrar todos los datos
   ```

4. **Verificación pública**
   ```
    Abrir: ?wallet=0x...
    Debe mostrar sin MetaMask conectado
    Debe mostrar estado correcto
   ```

---


##  Troubleshooting

### "MetaMask no se conecta"
- Asegúrate de estar en Sepolia Testnet
- Actualiza MetaMask
- Recarga la página

### "Error al subir a IPFS"
- Verifica JWT de Pinata sea válido
- Comprueba que la imagen sea < 10MB
- Revisa console del navegador (F12)

### "Transacción pendiente"
- Puede tardar 30 segundos
- Verifica en [Etherscan Sepolia](https://sepolia.etherscan.io/)
- No cierres el navegador

### "Certificado no aparece"
- Espera a que se confirme en blockchain
- Refresca la página (F5)
- Verifica que la wallet sea correcta

---


##  Licencia

MIT License - Libre para usar con atribución

---


// src/app/global.d.ts
// ─────────────────────────────────────────────────────────────
// IGUAL QUE LA PLANTILLA DEL PROFESOR
// Le dice a TypeScript que window.ethereum existe (lo inyecta MetaMask)
// ─────────────────────────────────────────────────────────────
export {};
 
declare global {
  interface Window {
    ethereum?: any;
  }
}
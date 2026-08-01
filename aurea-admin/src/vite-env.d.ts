/// <reference types="vite/client" />

// La demo no necesita variables de entorno: los datos y las credenciales de
// atrezo estan en el codigo.
interface ImportMetaEnv {}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
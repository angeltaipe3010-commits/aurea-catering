/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WHATSAPP_NUMERO?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
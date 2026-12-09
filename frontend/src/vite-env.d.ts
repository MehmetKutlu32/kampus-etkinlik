/// <reference types="vite/client" />

// .env'deki değişkenlerin tipi: yalnızca VITE_ ile başlayanlar tarayıcıya gelir.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

# Posyandu Terintegrasi — Frontend (`posyandu-frontend`)

Aplikasi *Single Page Application* (SPA) berbasis **Vue 3**, **Vite**, **Tailwind CSS v4**, **Pinia**, **Vue Router**, **Chart.js**, dan **Lucide Vue Next**, mengikuti sistem desain pada `docs/design.md` dan terintegrasi penuh dengan `posyandu-backend` melalui API Gateway (`http://localhost:8000`).

## Menjalankan Development Server
```powershell
cd "e:\code code\Final-Project-SiDis\frontend"
cp .env.example .env
npm install
npm run dev
```

Akses aplikasi di `http://localhost:5173`.

## Build Produksi
```powershell
npm run build
```

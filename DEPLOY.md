# Deploy Werewolf (gratis, tanpa kartu kredit)

Game ini jalan di **satu server**: backend menyajikan `frontend/dist`, Socket.IO, `/health`, dan `/api/ice-servers` dari port yang sama. Tidak perlu Vercel dan tidak perlu split repo.

Render sekarang meminta kartu untuk verifikasi, jadi panduan ini diprioritaskan ke host yang tidak meminta kartu.

## Opsi 1: Back4App Containers (disarankan, tanpa kartu)

Back4App Containers punya free tier, deploy langsung dari GitHub, dan build memakai Dockerfile yang sudah disiapkan.

### File yang dipakai
| File | Fungsi |
| --- | --- |
| `Dockerfile` | Build frontend lalu jalankan backend yang menyajikan hasil build |
| `.dockerignore` | Supaya `node_modules` Windows dan file besar tidak ikut terkirim |
| `render.yaml` | Konfigurasi cadangan kalau nanti pakai Render |

### Langkah deploy
1. Push file baru ke GitHub:
   ```bash
   git add Dockerfile .dockerignore DEPLOY.md
   git commit -m "chore: add Docker deploy config"
   git push origin main
   ```
2. Buka [back4app.com](https://www.back4app.com), daftar dengan GitHub atau Google. Free tier tidak meminta kartu.
3. Masuk menu **Containers**, hubungkan akun GitHub, lalu pilih repo `kenkensigma/werewolf-game`.
4. Isi form deploy:
   - App name: `werewolf-game`
   - Branch: `main`
   - Root directory: kosongkan
   - Dockerfile path: `Dockerfile`
   - Port: biarkan default, aplikasi membaca `PORT` dari platform
5. Klik **Create App** dan tunggu build selesai (sekitar 1 sampai 3 menit).
6. Buka URL yang diberikan, bentuknya seperti `https://werewolf-game-xxxx.b4a.app`.
7. Cek `https://domain-kamu/health` harus menampilkan `{"status":"ok"}`.

### Catatan free tier Back4App
- RAM kecil (sekitar 256 MB) dan CPU dibatasi. Cukup untuk beberapa room, jangan puluhan room sekaligus.
- Container bisa berhenti saat idle. Buka pertama kali setelah lama tidak dipakai bisa lambat.
- Room disimpan di memori, jadi restart menghapus room.
- Kalau saat daftar tetap diminta kartu, lanjut ke Opsi 2.

## Opsi 2: alwaysdata free (tanpa kartu, 1 GB disk)

alwaysdata punya free plan permanen: 1 GB disk, 256 MB RAM, 1/4 CPU, tanpa iklan, dan tanpa kartu. Node.js didukung. Situs berhenti setelah 30 menit idle (bisa diatur).

Ini pilihan cadangan yang lebih manual, cocok kalau Back4App menolak.

Garis besar:
1. Daftar di [alwaysdata.com](https://www.alwaysdata.com).
2. **Sites** > **Add a site** > pilih **Node.js**.
3. Isi perintah start: `node /home/<akun>/werewolf-game/backend/src/index.js`.
4. Masuk lewat SSH, clone repo, lalu:
   ```bash
   npm --prefix backend ci --omit=dev
   npm --prefix frontend ci && npm --prefix frontend run build
   ```
5. Restart site dari panel.

Kalau RAM 256 MB terasa sesak saat build Vite, build frontend di laptop lalu upload folder `frontend/dist` lewat SFTP.

## Opsi 3: tetap Render, pakai kartu debit atau kartu virtual

Kalau punya rekening bank digital (Jago, Blu, SeaBank, Jenius, dan sejenisnya), biasanya bisa membuat kartu virtual Visa/Mastercard. Render hanya memakai kartu untuk verifikasi, bukan langsung menagih.

Kalau nanti sudah punya kartu, setup Render yang sudah dibuat tinggal dipakai:
- Blueprint: **New +** > **Blueprint** > pilih repo, Render membaca `render.yaml`.
- Manual: Build Command `npm run build`, Start Command `npm start`, Health Check `/health`, plan Free.

## Troubleshooting

| Gejala | Solusi |
| --- | --- |
| Build Docker gagal di `npm ci` | Pastikan `backend/package-lock.json` dan `frontend/package-lock.json` ikut ter-commit. |
| Halaman 404 setelah deploy | Cek log build, pastikan tahap `npm run build` menghasilkan `frontend/dist`. |
| Halaman putih | Buka DevTools Console, biasanya asset 404 karena build frontend gagal. |
| Socket tidak connect | Pastikan memakai `https://`, bukan `http://`. |
| Voice chat tidak jalan | Cek `https://domain-kamu/api/ice-servers` harus 200. |
| Container tidur | Free tier memang bisa berhenti saat idle. Buka lagi dan tunggu 30 sampai 60 detik. |

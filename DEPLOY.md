# Deploy Werewolf ke Render (1 Service, Free)

Game ini sudah dibuat supaya backend dan frontend jalan di **satu server**:

- `backend/src/index.js` menyajikan `frontend/dist` (hasil build React)
- Socket.IO, `/health`, dan `/api/ice-servers` ada di port yang sama
- Frontend memakai `window.location.origin`, jadi tidak perlu `VITE_BACKEND_URL`

Artinya cukup satu Web Service di Render, tanpa Vercel dan tanpa split repo.

## File yang sudah disiapkan

| File | Fungsi |
| --- | --- |
| `render.yaml` | Blueprint Render: build, start, health check, region Singapore, plan free |
| `.node-version` | Pin Node 24.21.0 (Vite 8 butuh Node >= 22.12) |
| `package.json` (root) | Script `build` dan `start` yang dipakai Render |

Perintah yang dijalankan Render:

```bash
# Build
npm run build        # install backend + frontend, lalu vite build

# Start
npm start            # node backend/src/index.js, PORT dari Render
```

## Cara deploy (Blueprint, disarankan)

1. Commit dan push file baru ke GitHub:
   ```bash
   git add render.yaml .node-version package.json
   git commit -m "chore: add Render single-service deploy config"
   git push origin main
   ```
2. Buka [dashboard.render.com](https://dashboard.render.com) lalu **New +** > **Blueprint**.
3. Pilih repo `kenkensigma/werewolf-game`. Render akan membaca `render.yaml`.
4. Klik **Apply** / **Create Resources**. Build pertama sekitar 2 sampai 4 menit.
5. Setelah status **Live**, buka:
   - `https://<nama-service>.onrender.com/health` harus menampilkan `{"status":"ok"}`
   - `https://<nama-service>.onrender.com/` harus menampilkan halaman utama game

Kalau nama `werewolf-game` sudah dipakai workspace lain, Render akan menambah akhiran acak. Bisa juga ganti `name:` di `render.yaml` sebelum push.

## Cara manual (tanpa Blueprint)

Kalau lebih suka klik satu per satu di dashboard:

1. **New +** > **Web Service** > pilih repo.
2. Isi:
   - Runtime: **Node**
   - Region: **Singapore** (paling dekat ke Indonesia)
   - Branch: **main**
   - Build Command: `npm run build`
   - Start Command: `npm start`
   - Instance Type: **Free**
   - Health Check Path: `/health`
3. **Create Web Service**.

## Supaya tidak tidur (opsional, biar terasa 24/7)

Render free menidurkan service setelah sekitar 15 menit tanpa traffic. Saat tidur, buka pertama kali butuh 30 sampai 60 detik untuk bangun.

Kalau ingin selalu siap dipakai:

1. Daftar di [cron-job.org](https://cron-job.org) (gratis) atau [UptimeRobot](https://uptimerobot.com).
2. Buat monitor HTTP GET ke `https://<nama-service>.onrender.com/health`.
3. Atur interval tiap 10 menit.

Kuota free Render 750 jam per bulan, sedangkan satu service yang hidup terus memakai sekitar 730 jam per bulan. Masih cukup, tapi jangan pasang keep-alive di lebih dari satu service free.

Tanpa keep-alive pun biasanya aman saat sedang main, karena Socket.IO mengirim ping tiap sekitar 25 detik sehingga ada traffic terus selama room aktif.

## Batasan free tier yang perlu diketahui

- **Room hilang saat restart**: semua state room disimpan di memori (`roomService`), jadi restart, deploy baru, atau service tidur akan menghapus room. Cocok untuk main bareng, bukan turnamen panjang.
- **RAM 512 MB**: cukup untuk beberapa room, jangan buka puluhan room sekaligus.
- **Filesystem sementara**: jangan simpan file penting di server.
- **Kredensial TURN publik**: username dan credential Metered.ca ada di `backend/src/index.js` dan repo ini publik. Kalau kuota TURN mulai habis karena dipakai orang lain, pindahkan ke environment variable di Render.
- **Build pertama lambat**: npm install backend + frontend butuh waktu. Build berikutnya lebih cepat karena cache.

## Troubleshooting

| Gejala | Penyebab dan solusi |
| --- | --- |
| Build gagal `Unsupported engine` | `.node-version` dan `engines` belum ikut ter-commit. Push ulang keduanya. |
| Build sukses tapi halaman 404 | Build Command salah. Pastikan `npm run build` dan cek log ada `dist/index.html`. |
| Halaman putih | Buka DevTools Console. Biasanya asset 404 karena build tidak jalan. |
| `502 Bad Gateway` saat dibuka | Service masih bangun dari tidur. Tunggu 30 sampai 60 detik lalu refresh. |
| Socket tidak connect | Pastikan dibuka lewat `https://`, bukan `http://`, dan tidak ada `VITE_BACKEND_URL` yang mengarah ke localhost. |
| Voice chat tidak jalan | `/api/ice-servers` harus 200. Cek `https://<domain>/api/ice-servers`. |

## Alternatif: Koyeb free

Kalau mau coba Koyeb, setel:

- Build Command: `npm run build`
- Run Command: `npm start`
- Port service: `3000` (atau set env `PORT=3000` lalu expose port tersebut)
- Instance: free

Render tetap lebih sederhana karena `render.yaml` sudah siap dan tidak perlu atur port manual.

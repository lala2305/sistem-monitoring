# sistem-monitoring (SobatSiklus)

Sistem untuk memonitoring haid perempuan berbasis **Semantic Web**. Frontend
(HTML/CSS/JS) terhubung ke **RDF triple store (Apache Jena Fuseki)** melalui
lapisan API PHP yang menjalankan query/update **SPARQL**.

## Struktur

```
app/
├── *.html, *.js, css/     # Frontend (login, dashboard, kalender, artikel, profil, setting)
├── api.js                 # Klien fetch + helper sesi untuk memanggil API PHP
├── ontology/monitoring.ttl# Ontologi (skema RDF/OWL)
└── php/                   # API backend
    ├── config.php         # Endpoint Fuseki
    ├── fuseki.php         # Kelas Fuseki (query/update SPARQL via cURL)
    ├── lib.php            # Bootstrap bersama (CORS, JSON, helper SPARQL)
    ├── auth.php           # Register & login (mon:user)
    ├── cycles.php         # Riwayat siklus (mon:menstruation)
    ├── diary.php          # Catatan harian & gejala (mon:dailynote, mon:symtom)
    ├── settings.php       # Pengaturan pengguna (mon:setting)
    ├── articles.php       # Artikel edukasi (mon:article)
    └── profile.php        # Profil & ganti password
```

## Menjalankan secara lokal

Butuh **Java 17+**, **PHP 8+** (dengan ekstensi cURL).

1. **Jalankan Fuseki** dengan dataset `/monitoring` (query/update aktif):

   ```bash
   # unduh Apache Jena Fuseki, lalu:
   java -jar fuseki-server.jar --update --loc=./fuseki-data /monitoring
   ```

   Endpoint yang dipakai (lihat `app/php/config.php`):
   - Query : `http://localhost:3030/monitoring/query`
   - Update: `http://localhost:3030/monitoring/update`
   - Data  : `http://localhost:3030/monitoring/data`

2. **Muat ontologi** (opsional, sebagai skema) ke named graph:

   ```bash
   curl -X POST -H "Content-Type: application/rdf+xml" \
     --data-binary @app/ontology/monitoring.ttl \
     "http://localhost:3030/monitoring/data?graph=http://www.semanticweb.org/lenovo/ontologies/2026/6/SistemMonitoringHaid"
   ```

3. **Jalankan frontend + API** dengan server bawaan PHP dari folder `app/`:

   ```bash
   cd app && php -S 127.0.0.1:8000
   ```

4. Buka `http://127.0.0.1:8000/index.html`, daftar akun, lalu login.

## Model data (ringkas)

Individu instance disimpan di default graph memakai namespace ontologi
(`mon: <…/SistemMonitoringHaid#>`) dan namespace data
(`data: <http://sobatsiklus.org/data/>`):

- `data:user/<id> a mon:user` — `mon:userID/username/nama/email/passwordHash/tanggalLahir`
- `data:menstruation/<id> a mon:menstruation` — `mon:belongsToUser`, `mon:tanggalMulai`, `mon:panjangSiklus`, `mon:lamaHaid`, `mon:istihadho`
- `data:dailynote/<user>/<tgl> a mon:dailynote` — `mon:isiCatatan`, `mon:suasanaHati`, `mon:jumlahAir`, `mon:kualitasTidur`, `mon:hasSymtom → mon:symtom`
- `data:setting/<user> a mon:setting` — satu triple per field pengaturan
- `data:article/<id> a mon:article` — `mon:judul/genre/kategori/penulis/deskripsi/formatTanggal`

> Beberapa properti data (`username`, `userID`, `tanggalMulai`, `istihadho`,
> `suasanaHati`, `jumlahAir`, `tingkatGejala`) belum ada di ontologi bawaan dan
> ditambahkan pada namespace yang sama saat menulis instance.

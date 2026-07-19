<?php
// =====================================================
// articles.php
// Educational articles served from the RDF store.
//   GET  -> list of articles (auto-seeds defaults if empty)
//   POST { judul, genre, kategori, penulis, tanggal, durasi, thumbnail, ringkasan }
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

define("DURASI_PRED", "<" . DATA_NS . "durasi>");
define("THUMB_PRED", "<" . DATA_NS . "thumbnail>");

$DEFAULT_ARTICLES = [
    ["judul" => "Memahami Siklus Menstruasi", "genre" => "Edukasi", "kategori" => "Menstruasi", "penulis" => "Admin", "tanggal" => "27 Juni 2026", "durasi" => "5 Menit", "thumbnail" => "assets/artikel/artikel1.jpg", "ringkasan" => "Menstruasi merupakan proses alami yang dialami wanita setiap bulan. Artikel ini menjelaskan siklus menstruasi secara lengkap."],
    ["judul" => "Makanan Sehat Saat Haid", "genre" => "Nutrisi", "kategori" => "Kesehatan", "penulis" => "Admin", "tanggal" => "28 Juni 2026", "durasi" => "4 Menit", "thumbnail" => "assets/artikel/artikel2.jpg", "ringkasan" => "Ketahui makanan yang baik dikonsumsi selama menstruasi agar tubuh tetap sehat."],
    ["judul" => "Cara Mengurangi Nyeri Haid", "genre" => "Tips", "kategori" => "Menstruasi", "penulis" => "Admin", "tanggal" => "30 Juni 2026", "durasi" => "6 Menit", "thumbnail" => "assets/artikel/artikel3.jpg", "ringkasan" => "Beberapa cara sederhana untuk membantu mengurangi nyeri menstruasi."],
    ["judul" => "Kehamilan dan Perubahan Tubuh", "genre" => "Edukasi", "kategori" => "Kehamilan", "penulis" => "Admin", "tanggal" => "01 Juli 2026", "durasi" => "7 Menit", "thumbnail" => "assets/artikel/artikel4.jpg", "ringkasan" => "Pelajari perubahan fisik dan emosional yang terjadi selama kehamilan."],
    ["judul" => "Tips Meningkatkan Kesuburan", "genre" => "Tips", "kategori" => "Kesuburan", "penulis" => "Admin", "tanggal" => "02 Juli 2026", "durasi" => "5 Menit", "thumbnail" => "assets/artikel/artikel5.jpg", "ringkasan" => "Beberapa cara alami untuk meningkatkan tingkat kesuburan Anda."],
];

function insertArticle(Fuseki $fuseki, array $a): string
{
    $id = generateArticleID();
    $iri = "<" . DATA_NS . "article/" . rawurlencode($id) . ">";
    $triples = $iri . " a mon:article ;
        mon:articleID " . sparqlString($id) . " ;
        mon:judul " . sparqlString($a["judul"] ?? "") . " ;
        mon:genre " . sparqlString($a["genre"] ?? "") . " ;
        mon:kategori " . sparqlString($a["kategori"] ?? "") . " ;
        mon:penulis " . sparqlString($a["penulis"] ?? "") . " ;
        mon:formatTanggal " . sparqlString($a["tanggal"] ?? "") . " ;
        mon:deskripsi " . sparqlString($a["ringkasan"] ?? "") . " ;
        " . DURASI_PRED . " " . sparqlString($a["durasi"] ?? "") . " ;
        " . THUMB_PRED . " " . sparqlString($a["thumbnail"] ?? "") . " .";
    $fuseki->update(sparqlPrefixed("INSERT DATA { $triples }"));
    return $id;
}

if ($method === "GET") {
    $countRows = selectRows($fuseki->query(sparqlPrefixed(
        "SELECT (COUNT(?a) AS ?c) WHERE { ?a a mon:article }"
    )));
    $count = (int) ($countRows[0]["c"] ?? 0);

    if ($count === 0) {
        foreach ($DEFAULT_ARTICLES as $a) {
            insertArticle($fuseki, $a);
        }
    }

    $query = sparqlPrefixed("
        SELECT ?id ?judul ?genre ?kategori ?penulis ?tanggal ?durasi ?thumbnail ?ringkasan WHERE {
            ?a a mon:article ;
               mon:articleID ?id .
            OPTIONAL { ?a mon:judul ?judul }
            OPTIONAL { ?a mon:genre ?genre }
            OPTIONAL { ?a mon:kategori ?kategori }
            OPTIONAL { ?a mon:penulis ?penulis }
            OPTIONAL { ?a mon:formatTanggal ?tanggal }
            OPTIONAL { ?a " . DURASI_PRED . " ?durasi }
            OPTIONAL { ?a " . THUMB_PRED . " ?thumbnail }
            OPTIONAL { ?a mon:deskripsi ?ringkasan }
        } ORDER BY ASC(?id)
    ");
    $rows = selectRows($fuseki->query($query));

    $articles = [];
    foreach ($rows as $row) {
        $articles[] = [
            "id" => $row["id"],
            "judul" => $row["judul"] ?? "",
            "genre" => $row["genre"] ?? "",
            "kategori" => $row["kategori"] ?? "",
            "penulis" => $row["penulis"] ?? "",
            "tanggal" => $row["tanggal"] ?? "",
            "durasi" => $row["durasi"] ?? "",
            "thumbnail" => $row["thumbnail"] ?? "",
            "ringkasan" => $row["ringkasan"] ?? "",
        ];
    }

    jsonResponse(["success" => true, "articles" => $articles]);
}

if ($method === "POST") {
    $body = readJsonBody();
    if (trim($body["judul"] ?? "") === "") {
        jsonError("judul wajib diisi.");
    }
    $id = insertArticle($fuseki, $body);
    jsonResponse(["success" => true, "articleID" => $id]);
}

jsonError("Method not allowed.", 405);

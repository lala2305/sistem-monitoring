<?php
// =====================================================
// diary.php
// Daily notes (catatan harian) + symptoms for a user.
//   GET    ?user=<userID>            -> { date: {mood,water,sleep,note,symptoms[],savedAt} }
//   POST   { userID, date, mood, water, sleep, note, symptoms:[{name,level}] }
//   DELETE ?user=<userID>&date=<YYYY-MM-DD>
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

function noteIri(string $userID, string $date): string
{
    return "<" . DATA_NS . "dailynote/" . rawurlencode($userID) . "/" . rawurlencode($date) . ">";
}

// Remove an existing note (and its symptoms) so writes are idempotent.
function deleteNote(Fuseki $fuseki, string $userID, string $date): void
{
    $note = noteIri($userID, $date);
    $fuseki->update(sparqlPrefixed("
        DELETE { ?sym ?sp ?so . }
        WHERE { $note mon:hasSymtom ?sym . ?sym ?sp ?so . }
    "));
    $fuseki->update(sparqlPrefixed("
        DELETE WHERE { $note ?p ?o . }
    "));
}

if ($method === "GET") {
    $userID = trim($_GET["user"] ?? "");
    if ($userID === "") {
        jsonError("Parameter user wajib diisi.");
    }

    $query = sparqlPrefixed("
        SELECT ?date ?mood ?water ?sleep ?note ?savedAt WHERE {
            ?n a mon:dailynote ;
               mon:belongsToUser " . userIri($userID) . " ;
               mon:tanggal ?date .
            OPTIONAL { ?n mon:suasanaHati ?mood }
            OPTIONAL { ?n mon:jumlahAir ?water }
            OPTIONAL { ?n mon:kualitasTidur ?sleep }
            OPTIONAL { ?n mon:isiCatatan ?note }
            OPTIONAL { ?n mon:savedAt ?savedAt }
        }
    ");
    $rows = selectRows($fuseki->query($query));

    $diary = [];
    foreach ($rows as $row) {
        $date = $row["date"];
        $symQuery = sparqlPrefixed("
            SELECT ?name ?level WHERE {
                " . noteIri($userID, $date) . " mon:hasSymtom ?s .
                ?s mon:namaGejala ?name .
                OPTIONAL { ?s mon:tingkatGejala ?level }
            }
        ");
        $symptoms = array_map(
            fn($r) => ["name" => $r["name"], "level" => (int) ($r["level"] ?? 0)],
            selectRows($fuseki->query($symQuery))
        );

        $diary[$date] = [
            "mood" => $row["mood"] ?? "",
            "water" => $row["water"] ?? "",
            "sleep" => $row["sleep"] ?? "",
            "note" => $row["note"] ?? "",
            "symptoms" => $symptoms,
            "savedAt" => $row["savedAt"] ?? "",
        ];
    }

    jsonResponse(["success" => true, "diary" => $diary]);
}

if ($method === "POST") {
    $body = readJsonBody();
    $userID = trim($body["userID"] ?? "");
    $date = trim($body["date"] ?? "");
    if ($userID === "" || $date === "") {
        jsonError("userID dan date wajib diisi.");
    }

    deleteNote($fuseki, $userID, $date);

    $note = noteIri($userID, $date);
    $savedAt = date("c");
    $triples = $note . " a mon:dailynote ;
        mon:belongsToUser " . userIri($userID) . " ;
        mon:tanggal " . sparqlString($date) . " ;
        mon:suasanaHati " . sparqlString($body["mood"] ?? "") . " ;
        mon:jumlahAir " . sparqlString((string) ($body["water"] ?? "")) . " ;
        mon:kualitasTidur " . sparqlString((string) ($body["sleep"] ?? "")) . " ;
        mon:isiCatatan " . sparqlString($body["note"] ?? "") . " ;
        mon:savedAt " . sparqlString($savedAt) . " .";

    $symptoms = is_array($body["symptoms"] ?? null) ? $body["symptoms"] : [];
    $i = 0;
    foreach ($symptoms as $symptom) {
        $name = $symptom["name"] ?? "";
        if ($name === "") {
            continue;
        }
        $level = (int) ($symptom["level"] ?? 0);
        $symIri = "<" . DATA_NS . "dailynote/" . rawurlencode($userID) . "/" .
            rawurlencode($date) . "/sym/" . $i . ">";
        $triples .= "\n" . $note . " mon:hasSymtom " . $symIri . " .";
        $triples .= "\n" . $symIri . " a mon:symtom ; mon:namaGejala " .
            sparqlString($name) . " ; mon:tingkatGejala " .
            sparqlString((string) $level) . " .";
        $i++;
    }

    $fuseki->update(sparqlPrefixed("INSERT DATA { $triples }"));
    jsonResponse(["success" => true, "date" => $date, "savedAt" => $savedAt]);
}

if ($method === "DELETE") {
    $userID = trim($_GET["user"] ?? "");
    $date = trim($_GET["date"] ?? "");
    if ($userID === "" || $date === "") {
        jsonError("user dan date wajib diisi.");
    }
    deleteNote($fuseki, $userID, $date);
    jsonResponse(["success" => true, "date" => $date]);
}

jsonError("Method not allowed.", 405);

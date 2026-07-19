<?php
// =====================================================
// cycles.php
// Menstruation cycle history for a user.
//   GET  ?user=<userID>              -> list of cycles
//   POST { action:"start", userID, date }   -> begin a haid period
//   POST { action:"end",   userID, date }   -> end the ongoing haid period
//   POST { userID, start, length, period, istihadho[] } -> insert full cycle
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

// Number of calendar days from $from to $to, inclusive of both ends.
function daysInclusive(string $from, string $to): int
{
    $a = new DateTime($from);
    $b = new DateTime($to);
    return (int) $a->diff($b)->days + 1;
}

// Latest cycle (highest tanggalMulai) for a user, or null.
function latestCycle(Fuseki $fuseki, string $userID): ?array
{
    $rows = selectRows($fuseki->query(sparqlPrefixed("
        SELECT ?m ?start WHERE {
            ?m a mon:menstruation ;
               mon:belongsToUser " . userIri($userID) . " ;
               mon:tanggalMulai ?start .
        } ORDER BY DESC(?start) LIMIT 1
    ")));
    return $rows[0] ?? null;
}

// Latest cycle that has started but has no end date yet, or null.
function ongoingCycle(Fuseki $fuseki, string $userID): ?array
{
    $rows = selectRows($fuseki->query(sparqlPrefixed("
        SELECT ?m ?start WHERE {
            ?m a mon:menstruation ;
               mon:belongsToUser " . userIri($userID) . " ;
               mon:tanggalMulai ?start .
            FILTER NOT EXISTS { ?m mon:tanggalSelesai ?end }
        } ORDER BY DESC(?start) LIMIT 1
    ")));
    return $rows[0] ?? null;
}

if ($method === "GET") {
    $userID = trim($_GET["user"] ?? "");
    if ($userID === "") {
        jsonError("Parameter user wajib diisi.");
    }

    $query = sparqlPrefixed("
        SELECT ?m ?start ?length ?period ?end WHERE {
            ?m a mon:menstruation ;
               mon:belongsToUser " . userIri($userID) . " ;
               mon:tanggalMulai ?start .
            OPTIONAL { ?m mon:panjangSiklus ?length }
            OPTIONAL { ?m mon:lamaHaid ?period }
            OPTIONAL { ?m mon:tanggalSelesai ?end }
        } ORDER BY ASC(?start)
    ");
    $rows = selectRows($fuseki->query($query));

    $cycles = [];
    foreach ($rows as $row) {
        $iri = $row["m"];
        // Fetch istihadho days for this cycle.
        $istiQuery = sparqlPrefixed("
            SELECT ?d WHERE { <" . $iri . "> mon:istihadho ?d } ORDER BY ASC(?d)
        ");
        $istihadho = array_map(
            fn($r) => $r["d"],
            selectRows($fuseki->query($istiQuery))
        );

        $cycle = [
            "start" => $row["start"],
            "length" => isset($row["length"]) ? (int) $row["length"] : 28,
            "period" => isset($row["period"]) ? (int) $row["period"] : 5,
        ];
        if (isset($row["end"])) {
            $cycle["end"] = $row["end"];
        }
        if (!empty($istihadho)) {
            $cycle["istihadho"] = $istihadho;
        }
        $cycles[] = $cycle;
    }

    jsonResponse(["success" => true, "cycles" => $cycles]);
}

if ($method === "POST") {
    $body = readJsonBody();
    $action = $body["action"] ?? "";

    // --- Begin a new haid period (calendar "Ya, hari pertama haid"). ---
    if ($action === "start") {
        $userID = trim($body["userID"] ?? "");
        $date = trim($body["date"] ?? "");
        if ($userID === "" || $date === "") {
            jsonError("userID dan date wajib diisi.");
        }
        if (ongoingCycle($fuseki, $userID) !== null) {
            jsonError("Masih ada haid yang belum diakhiri. Klik 'Tidak' untuk mengakhiri.", 409);
        }

        // Set the previous cycle's length (gap between the two starts).
        $prev = latestCycle($fuseki, $userID);
        if ($prev !== null && $prev["start"] < $date) {
            $gap = daysInclusive($prev["start"], $date) - 1;
            $fuseki->update(sparqlPrefixed("
                DELETE { <" . $prev["m"] . "> mon:panjangSiklus ?l }
                INSERT { <" . $prev["m"] . "> mon:panjangSiklus " . sparqlString((string) $gap) . " }
                WHERE  { OPTIONAL { <" . $prev["m"] . "> mon:panjangSiklus ?l } }
            "));
        }

        $id = generatePeriodID();
        $iri = "<" . DATA_NS . "menstruation/" . rawurlencode($id) . ">";
        $fuseki->update(sparqlPrefixed("INSERT DATA {
            $iri a mon:menstruation ;
                mon:menstruationID " . sparqlString($id) . " ;
                mon:belongsToUser " . userIri($userID) . " ;
                mon:tanggalMulai " . sparqlString($date) . " .
        }"));
        jsonResponse(["success" => true, "menstruationID" => $id, "start" => $date]);
    }

    // --- End the ongoing haid period (calendar "Tidak, haid selesai"). ---
    if ($action === "end") {
        $userID = trim($body["userID"] ?? "");
        $date = trim($body["date"] ?? "");
        if ($userID === "" || $date === "") {
            jsonError("userID dan date wajib diisi.");
        }
        $ongoing = ongoingCycle($fuseki, $userID);
        if ($ongoing === null) {
            jsonError("Tidak ada haid yang sedang berlangsung.", 409);
        }
        if ($date < $ongoing["start"]) {
            jsonError("Tanggal selesai tidak boleh sebelum tanggal mulai.");
        }

        $lama = daysInclusive($ongoing["start"], $date);
        $fuseki->update(sparqlPrefixed("
            DELETE { <" . $ongoing["m"] . "> mon:lamaHaid ?p }
            WHERE  { OPTIONAL { <" . $ongoing["m"] . "> mon:lamaHaid ?p } }
        "));
        $fuseki->update(sparqlPrefixed("INSERT DATA {
            <" . $ongoing["m"] . "> mon:tanggalSelesai " . sparqlString($date) . " ;
                mon:lamaHaid " . sparqlString((string) $lama) . " .
        }"));
        jsonResponse(["success" => true, "end" => $date, "period" => $lama]);
    }

    $userID = trim($body["userID"] ?? "");
    $start = trim($body["start"] ?? "");
    $length = (int) ($body["length"] ?? 28);
    $period = (int) ($body["period"] ?? 5);
    $istihadho = is_array($body["istihadho"] ?? null) ? $body["istihadho"] : [];

    if ($userID === "" || $start === "") {
        jsonError("userID dan start wajib diisi.");
    }

    $id = generatePeriodID();
    $iri = "<" . DATA_NS . "menstruation/" . rawurlencode($id) . ">";

    $triples = $iri . " a mon:menstruation ;
        mon:menstruationID " . sparqlString($id) . " ;
        mon:belongsToUser " . userIri($userID) . " ;
        mon:tanggalMulai " . sparqlString($start) . " ;
        mon:panjangSiklus " . sparqlString((string) $length) . " ;
        mon:lamaHaid " . sparqlString((string) $period) . " .";

    foreach ($istihadho as $day) {
        $triples .= "\n" . $iri . " mon:istihadho " . sparqlString($day) . " .";
    }

    $fuseki->update(sparqlPrefixed("INSERT DATA { $triples }"));
    jsonResponse(["success" => true, "menstruationID" => $id]);
}

jsonError("Method not allowed.", 405);

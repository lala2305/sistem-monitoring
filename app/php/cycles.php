<?php
// =====================================================
// cycles.php
// Menstruation cycle history for a user.
//   GET  ?user=<userID>              -> list of cycles
//   POST { userID, start, length, period, istihadho[] }
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

if ($method === "GET") {
    $userID = trim($_GET["user"] ?? "");
    if ($userID === "") {
        jsonError("Parameter user wajib diisi.");
    }

    $query = sparqlPrefixed("
        SELECT ?m ?start ?length ?period WHERE {
            ?m a mon:menstruation ;
               mon:belongsToUser " . userIri($userID) . " ;
               mon:tanggalMulai ?start .
            OPTIONAL { ?m mon:panjangSiklus ?length }
            OPTIONAL { ?m mon:lamaHaid ?period }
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
        if (!empty($istihadho)) {
            $cycle["istihadho"] = $istihadho;
        }
        $cycles[] = $cycle;
    }

    jsonResponse(["success" => true, "cycles" => $cycles]);
}

if ($method === "POST") {
    $body = readJsonBody();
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

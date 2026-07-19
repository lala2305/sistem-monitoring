<?php
// =====================================================
// settings.php
// Per-user application settings.
//   GET  ?user=<userID>  -> setting object (or null)
//   POST { userID, ...settingFields }
// Each setting field is stored as its own RDF triple.
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

define("SETTING_NS", DATA_NS . "setting#");

// field => type ("string" | "bool")
$SETTING_FIELDS = [
    "nama" => "string",
    "email" => "string",
    "phone" => "string",
    "cycleLength" => "string",
    "periodLength" => "string",
    "predictionMethod" => "string",
    "reminderDay" => "string",
    "notifHaid" => "bool",
    "notifOvulasi" => "bool",
    "notifSubur" => "bool",
    "notifIstihadho" => "bool",
    "notifCatatan" => "bool",
    "notifAir" => "bool",
    "notifArtikel" => "bool",
    "fertilePrediction" => "bool",
    "ovulationPrediction" => "bool",
    "syncRDF" => "bool",
    "owlReasoning" => "bool",
    "sparqlAnalysis" => "bool",
];

function settingIri(string $userID): string
{
    return "<" . DATA_NS . "setting/" . rawurlencode($userID) . ">";
}

if ($method === "GET") {
    $userID = trim($_GET["user"] ?? "");
    if ($userID === "") {
        jsonError("Parameter user wajib diisi.");
    }

    $query = sparqlPrefixed("
        SELECT ?p ?o WHERE { " . settingIri($userID) . " ?p ?o }
    ");
    $rows = selectRows($fuseki->query($query));
    if (empty($rows)) {
        jsonResponse(["success" => true, "setting" => null]);
    }

    $setting = [];
    foreach ($rows as $row) {
        $p = $row["p"];
        if (strpos($p, SETTING_NS) !== 0) {
            continue;
        }
        $key = substr($p, strlen(SETTING_NS));
        if (!isset($SETTING_FIELDS[$key])) {
            continue;
        }
        $setting[$key] = $SETTING_FIELDS[$key] === "bool"
            ? ($row["o"] === "true" || $row["o"] === "1")
            : $row["o"];
    }

    jsonResponse(["success" => true, "setting" => $setting]);
}

if ($method === "POST") {
    $body = readJsonBody();
    $userID = trim($body["userID"] ?? "");
    if ($userID === "") {
        jsonError("userID wajib diisi.");
    }

    $iri = settingIri($userID);
    $fuseki->update(sparqlPrefixed("DELETE WHERE { $iri ?p ?o . }"));

    $triples = $iri . " a mon:setting ; mon:belongsToUser " . userIri($userID) . " .";
    foreach ($SETTING_FIELDS as $key => $type) {
        if (!array_key_exists($key, $body)) {
            continue;
        }
        $value = $type === "bool"
            ? ($body[$key] ? "true" : "false")
            : (string) $body[$key];
        $pred = "<" . SETTING_NS . $key . ">";
        $triples .= "\n$iri $pred " . sparqlString($value) . " .";
    }

    $fuseki->update(sparqlPrefixed("INSERT DATA { $triples }"));
    jsonResponse(["success" => true]);
}

jsonError("Method not allowed.", 405);

<?php
// =====================================================
// lib.php
// Shared bootstrap for the SobatSiklus REST/JSON API.
// Every endpoint talks to the Apache Jena Fuseki RDF
// store through the Fuseki class (SPARQL query/update).
// =====================================================

require_once __DIR__ . "/config.php";
require_once __DIR__ . "/fuseki.php";
require_once __DIR__ . "/helper.php";

// Ontology / data namespace used across the application.
define("ONT", "http://www.semanticweb.org/lenovo/ontologies/2026/6/SistemMonitoringHaid#");
define("DATA_NS", "http://sobatsiklus.org/data/");

// SPARQL prefixes prepended to every query/update.
define("SPARQL_PREFIXES", "
PREFIX mon: <" . ONT . ">
PREFIX data: <" . DATA_NS . ">
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
");

// -----------------------------------------------------
// HTTP helpers
// -----------------------------------------------------

function sendCors()
{
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");
    if (($_SERVER["REQUEST_METHOD"] ?? "") === "OPTIONS") {
        http_response_code(204);
        exit;
    }
}

function jsonResponse($data, int $status = 200)
{
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function jsonError(string $message, int $status = 400)
{
    jsonResponse(["success" => false, "error" => $message], $status);
}

function readJsonBody(): array
{
    $raw = file_get_contents("php://input");
    if ($raw === "" || $raw === false) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// -----------------------------------------------------
// SPARQL helpers
// -----------------------------------------------------

function sparqlString($value): string
{
    $value = (string) $value;
    $value = str_replace(
        ["\\", "\"", "\n", "\r", "\t"],
        ["\\\\", "\\\"", "\\n", "\\r", "\\t"],
        $value
    );
    return "\"" . $value . "\"";
}

function sparqlPrefixed(string $sparql): string
{
    return SPARQL_PREFIXES . "\n" . $sparql;
}

// Return the plain values of a SELECT result as an array of associative
// rows: [["var" => "value", ...], ...].
function selectRows(array $result): array
{
    $rows = [];
    $bindings = $result["results"]["bindings"] ?? [];
    foreach ($bindings as $binding) {
        $row = [];
        foreach ($binding as $var => $cell) {
            $row[$var] = $cell["value"] ?? null;
        }
        $rows[] = $row;
    }
    return $rows;
}

function userIri(string $userID): string
{
    return "<" . DATA_NS . "user/" . rawurlencode($userID) . ">";
}

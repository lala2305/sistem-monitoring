<?php
// =====================================================
// auth.php
// User registration and login backed by the RDF store.
// POST JSON { "action": "register" | "login", ... }
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    jsonError("Method not allowed.", 405);
}

$body = readJsonBody();
$action = $body["action"] ?? "";
$fuseki = new Fuseki();

// Find a user by username; returns the binding row or null.
function findUserByUsername(Fuseki $fuseki, string $username): ?array
{
    $query = sparqlPrefixed("
        SELECT ?u ?userID ?nama ?email ?username ?passwordHash ?peran WHERE {
            ?u a mon:user ;
               mon:username ?username .
            OPTIONAL { ?u mon:userID ?userID }
            OPTIONAL { ?u mon:nama ?nama }
            OPTIONAL { ?u mon:email ?email }
            OPTIONAL { ?u mon:passwordHash ?passwordHash }
            OPTIONAL { ?u mon:peran ?peran }
            FILTER(LCASE(?username) = LCASE(" . sparqlString($username) . "))
        } LIMIT 1
    ");
    $rows = selectRows($fuseki->query($query));
    return $rows[0] ?? null;
}

function userCount(Fuseki $fuseki): int
{
    $result = $fuseki->query(sparqlPrefixed("
        SELECT (COUNT(?u) AS ?c) WHERE { ?u a mon:user }
    "));
    $rows = selectRows($result);
    return (int) ($rows[0]["c"] ?? 0);
}

function emailExists(Fuseki $fuseki, string $email): bool
{
    $query = sparqlPrefixed("
        ASK { ?u a mon:user ; mon:email ?e .
              FILTER(LCASE(?e) = LCASE(" . sparqlString($email) . ")) }
    ");
    $result = $fuseki->query($query);
    return !empty($result["boolean"]);
}

if ($action === "register") {
    $nama = trim($body["nama"] ?? "");
    $email = trim($body["email"] ?? "");
    $username = trim($body["username"] ?? "");
    $password = (string) ($body["password"] ?? "");
    $tanggalLahir = trim($body["tanggalLahir"] ?? "");

    if ($nama === "" || $email === "" || $username === "" || $password === "") {
        jsonError("Semua kolom wajib diisi.");
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError("Format email tidak valid.");
    }
    if (strlen($password) < 8) {
        jsonError("Password minimal 8 karakter.");
    }
    if (findUserByUsername($fuseki, $username) !== null) {
        jsonError("Username sudah terdaftar.", 409);
    }
    if (emailExists($fuseki, $email)) {
        jsonError("Email sudah terdaftar.", 409);
    }

    $userID = generateUserID();
    $hash = password_hash($password, PASSWORD_DEFAULT);
    // First registered user becomes the admin; everyone else is a regular user.
    $role = userCount($fuseki) === 0 ? "ADMIN" : "USER";

    $update = sparqlPrefixed("
        INSERT DATA {
            " . userIri($userID) . " a mon:user ;
                mon:userID " . sparqlString($userID) . " ;
                mon:nama " . sparqlString($nama) . " ;
                mon:email " . sparqlString($email) . " ;
                mon:username " . sparqlString($username) . " ;
                mon:passwordHash " . sparqlString($hash) . " ;
                mon:peran " . sparqlString($role) . " ;
                mon:tanggalLahir " . sparqlString($tanggalLahir) . " .
        }
    ");
    $fuseki->update($update);

    jsonResponse([
        "success" => true,
        "user" => [
            "userID" => $userID,
            "nama" => $nama,
            "username" => $username,
            "email" => $email,
            "role" => $role,
        ],
    ]);
}

if ($action === "login") {
    $username = trim($body["username"] ?? "");
    $password = (string) ($body["password"] ?? "");

    if ($username === "" || $password === "") {
        jsonError("Username dan Password tidak boleh kosong.");
    }

    $user = findUserByUsername($fuseki, $username);
    if ($user === null || !password_verify($password, $user["passwordHash"] ?? "")) {
        jsonError("Username atau password salah.", 401);
    }

    jsonResponse([
        "success" => true,
        "user" => [
            "userID" => $user["userID"] ?? "",
            "nama" => $user["nama"] ?? "",
            "username" => $user["username"] ?? "",
            "email" => $user["email"] ?? "",
            "role" => $user["peran"] ?? "USER",
        ],
    ]);
}

jsonError("Aksi tidak dikenal.", 400);

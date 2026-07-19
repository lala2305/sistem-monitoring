<?php
// =====================================================
// profile.php
// Read / update a user profile and change password.
//   GET  ?user=<userID>
//   POST { action: "updateProfile", userID, nama, username, email, phone }
//   POST { action: "changePassword", userID, oldPassword, newPassword }
// =====================================================

require_once __DIR__ . "/lib.php";

sendCors();

$fuseki = new Fuseki();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

// Replace (or insert) a single datatype property on the user.
function setUserProp(Fuseki $fuseki, string $userID, string $prop, string $value): void
{
    $u = userIri($userID);
    $fuseki->update(sparqlPrefixed("DELETE WHERE { $u mon:$prop ?o . }"));
    $fuseki->update(sparqlPrefixed(
        "INSERT DATA { $u mon:$prop " . sparqlString($value) . " . }"
    ));
}

if ($method === "GET") {
    $userID = trim($_GET["user"] ?? "");
    if ($userID === "") {
        jsonError("Parameter user wajib diisi.");
    }
    $u = userIri($userID);
    $query = sparqlPrefixed("
        SELECT ?nama ?username ?email ?phone ?alamat WHERE {
            $u a mon:user .
            OPTIONAL { $u mon:nama ?nama }
            OPTIONAL { $u mon:username ?username }
            OPTIONAL { $u mon:email ?email }
            OPTIONAL { $u mon:nomorTelpon ?phone }
            OPTIONAL { $u mon:alamat ?alamat }
        } LIMIT 1
    ");
    $rows = selectRows($fuseki->query($query));
    if (empty($rows)) {
        jsonError("Pengguna tidak ditemukan.", 404);
    }
    $row = $rows[0];
    jsonResponse([
        "success" => true,
        "profile" => [
            "userID" => $userID,
            "nama" => $row["nama"] ?? "",
            "username" => $row["username"] ?? "",
            "email" => $row["email"] ?? "",
            "phone" => $row["phone"] ?? "",
            "alamat" => $row["alamat"] ?? "",
        ],
    ]);
}

if ($method === "POST") {
    $body = readJsonBody();
    $action = $body["action"] ?? "updateProfile";
    $userID = trim($body["userID"] ?? "");
    if ($userID === "") {
        jsonError("userID wajib diisi.");
    }

    if ($action === "updateProfile") {
        $nama = trim($body["nama"] ?? "");
        $username = trim($body["username"] ?? "");
        $email = trim($body["email"] ?? "");
        $phone = trim($body["phone"] ?? "");
        if ($nama === "" || $username === "") {
            jsonError("Nama dan username wajib diisi.");
        }
        if ($email !== "" && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonError("Format email tidak valid.");
        }
        setUserProp($fuseki, $userID, "nama", $nama);
        setUserProp($fuseki, $userID, "username", $username);
        setUserProp($fuseki, $userID, "email", $email);
        setUserProp($fuseki, $userID, "nomorTelpon", $phone);
        jsonResponse(["success" => true]);
    }

    if ($action === "changePassword") {
        $oldPassword = (string) ($body["oldPassword"] ?? "");
        $newPassword = (string) ($body["newPassword"] ?? "");
        if (strlen($newPassword) < 8) {
            jsonError("Password baru minimal 8 karakter.");
        }
        $u = userIri($userID);
        $rows = selectRows($fuseki->query(sparqlPrefixed(
            "SELECT ?h WHERE { $u mon:passwordHash ?h } LIMIT 1"
        )));
        $hash = $rows[0]["h"] ?? "";
        if (!password_verify($oldPassword, $hash)) {
            jsonError("Password lama salah.", 401);
        }
        setUserProp($fuseki, $userID, "passwordHash", password_hash($newPassword, PASSWORD_DEFAULT));
        jsonResponse(["success" => true]);
    }

    jsonError("Aksi tidak dikenal.", 400);
}

jsonError("Method not allowed.", 405);

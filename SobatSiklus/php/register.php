<?php

require_once "../fuseki.php";

$data=json_decode(file_get_contents("php://input"),true);

$nama=$data['nama'];
$email=$data['email'];
$password=password_hash($data['password'],PASSWORD_DEFAULT);

$id=uniqid("User");

$fuseki=new Fuseki();
<?php

function generateUserID(){

return "USR".time().rand(100,999);

}

function generatePeriodID(){

return "PER".time().rand(100,999);

}

function generateArticleID(){

return "ART".time().rand(100,999);

}

function generateSymptomID(){

return "SYM".time().rand(100,999);

}

function generateSettingID(){

return "SET".time().rand(100,999);

}

/*
 * Escape a value for safe use inside a SPARQL string literal ("...").
 * Prevents SPARQL injection when user input is embedded in a query/update.
 * Always wrap the returned value in double quotes, e.g. '"' . escapeSparqlLiteral($v) . '"'.
 */
function escapeSparqlLiteral($value){

    $replacements = [
        "\\" => "\\\\",
        "\"" => "\\\"",
        "'"  => "\\'",
        "\n" => "\\n",
        "\r" => "\\r",
        "\t" => "\\t",
        "\x08" => "\\b",
        "\x0C" => "\\f",
    ];

    return strtr((string) $value, $replacements);

}

?>
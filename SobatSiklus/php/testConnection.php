<?php

require_once "fuseki.php";

$fuseki = new Fuseki();

$query = "
SELECT ?s ?p ?o
WHERE{
    ?s ?p ?o
}
LIMIT 5
";

$result = $fuseki->query($query);

echo "<pre>";
print_r($result);
echo "</pre>";

?>
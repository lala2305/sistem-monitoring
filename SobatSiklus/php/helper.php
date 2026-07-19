<?php

function generateID($prefix){

return $prefix.time().rand(100,999);

}

function generateUserID(){

return generateID("USR");

}

function generatePeriodID(){

return generateID("PER");

}

function generateArticleID(){

return generateID("ART");

}

function generateSymptomID(){

return generateID("SYM");

}

function generateSettingID(){

return generateID("SET");

}

?>

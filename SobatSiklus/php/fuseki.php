<?php

require_once "config.php";

class Fuseki{

    public function query($sparql){

        $ch=curl_init();

        curl_setopt($ch,CURLOPT_URL,QUERY_ENDPOINT);

        curl_setopt($ch,CURLOPT_POST,true);

        curl_setopt($ch,CURLOPT_POSTFIELDS,http_build_query([
            "query"=>$sparql
        ]));

        curl_setopt($ch,CURLOPT_HTTPHEADER,[
            "Accept: application/sparql-results+json"
        ]);

        curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);

        $result=curl_exec($ch);

        if(curl_errno($ch)){
            throw new Exception(curl_error($ch));
        }

        curl_close($ch);

        return json_decode($result,true);

    }

    public function update($sparql){

        $ch=curl_init();

        curl_setopt($ch,CURLOPT_URL,UPDATE_ENDPOINT);

        curl_setopt($ch,CURLOPT_POST,true);

        curl_setopt($ch,CURLOPT_POSTFIELDS,http_build_query([
            "update"=>$sparql
        ]));

        curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);

        $result=curl_exec($ch);

        if(curl_errno($ch)){
            throw new Exception(curl_error($ch));
        }

        curl_close($ch);

        return $result;
    }
}
?>
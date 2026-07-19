<?php

require_once "config.php";

class Fuseki{

    private function request($url,$fields,$headers=[]){

        $ch=curl_init();

        curl_setopt($ch,CURLOPT_URL,$url);

        curl_setopt($ch,CURLOPT_POST,true);

        curl_setopt($ch,CURLOPT_POSTFIELDS,http_build_query($fields));

        if(!empty($headers)){
            curl_setopt($ch,CURLOPT_HTTPHEADER,$headers);
        }

        curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);

        $result=curl_exec($ch);

        if(curl_errno($ch)){
            throw new Exception(curl_error($ch));
        }

        curl_close($ch);

        return $result;
    }

    public function query($sparql){

        $result=$this->request(QUERY_ENDPOINT,["query"=>$sparql],[
            "Accept: application/sparql-results+json"
        ]);

        return json_decode($result,true);

    }

    public function update($sparql){

        return $this->request(UPDATE_ENDPOINT,["update"=>$sparql]);
    }
}
?>

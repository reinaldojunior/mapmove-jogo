# rig.sh nome : esqueleto do Meshy (5 créditos), 1,75 m. Não repete se já houver tarefa
D=/tmp/claude-0/s/750093162572/scratchpad/exoticos; n=$1; grep -qs result $D/$n/rig.txt && { echo "$n já enviado"; exit; }
python3 -I - $D/$n <<'PY'
import base64,json,sys
d=sys.argv[1]; json.dump({'model_url':'data:application/octet-stream;base64,'+base64.b64encode(open(d+'/m2.glb','rb').read()).decode(),'height_meters':1.75},open(d+'/rig.json','w'))
PY
curl -sS -m 90 -X POST https://api.meshy.ai/openapi/v1/rigging -H 'Content-Type: application/json' --data-binary @$D/$n/rig.json > $D/$n/rig.txt; echo "$n $(cut -c1-200 $D/$n/rig.txt)"

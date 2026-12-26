# veste.sh nome saida "itens@Clipe:t:giro:alvo:dist,..." colunas : encaixe dos itens (corpos.json -> acc.json) e foto
E=/tmp/claude-0/s/750093162572/scratchpad/exoticos; n=$1; D=$E/$n; cd $E/gt; I=/home/user/mapmove-jogo/public/modelos/acessorios/padrao; mkdir -p $D/it; cp $I/{oculos,bone,viseira,bandana}.glb $D/it/; cp $D/itens/*.glb $D/it/
node encaixe.mjs /home/user/mapmove-jogo/public/modelos/corredor.glb $D/$n.glb "$(python3 -c "import json;print(json.dumps(json.load(open('$E/corpos.json'))['$n']['cabeca']))")" > $D/cab.json; python3 - $D/ <<'PY'
import json,sys
S=sys.argv[1]; c=json.load(open(S+'cab.json')); z=lambda o:[{'osso':o,'pos':[0,0,0],'rot':[0,0,0],'tam':1}]; [c.setdefault(k,z('Head')) for k in ('bone','viseira','bandana')]; c["relogio"]=z('LeftForeArm'); c['pochete']=z('Hips'); c['tenis-carbono']=c['tenis-dourado']=[json.loads(l) for l in open(S+'e6.log') if l.startswith('{')]; json.dump(c,open(S+'acc.json','w'),indent=1)
PY
export CORPO_FR=$([ -f $D/corpo.txt ] && cat $D/corpo.txt || echo 1)
NOVOS=bone,viseira,bandana,oculos,relogio,pochete ITENS=$D/it timeout 100 node provador.mjs $D/$n.glb $D/$2.png $D/acc.json "$3" $4 | cut -c1-200

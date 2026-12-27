# crua.sh arquivo.glb saida.jpg nomes… : frente, lado e costas do arquivo de cada um, sem animação
E=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $E/gt; q=$1; o=$2; shift 2; i=0
for n in "$@"; do (W=${W:-360} H=${H:-640} timeout 80 node provador-cru.mjs ../$n/$q ../$n/cru-a.png ../nada.json "${CLIPES:-@-:0:0:.9:4.2,@-:0:90:.9:4.2,@-:0:180:.9:4.2}" 3 2>&1 | cut -c1-160) & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
cd $E; python3 - $o "$@" <<'PY'
import sys; from PIL import Image
[__import__("os").path.exists(n+"/cru-a.png") for n in sys.argv[2:]]; L=[Image.open(n+'/cru-a.png').convert('RGB') for n in sys.argv[2:]]; w,h=L[0].size; c=2 if len(L)>1 else 1; o=Image.new('RGB',(w*c,h*(-(-len(L)//c)))); [o.paste(i,((k%c)*w,(k//c)*h)) for k,i in enumerate(L)]; o.save(sys.argv[1],quality=88); print(o.size)
PY

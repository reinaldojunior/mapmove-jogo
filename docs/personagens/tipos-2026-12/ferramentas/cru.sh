# cru.sh saida nomes… : m1 (antes) e m2 (depois) de frente, lado e costas
S=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $S/gt; o=$1; shift; i=0
for n in "$@"; do for q in m1 m2; do (W=300 H=520 timeout 60 node provador-cru.mjs ../$n/$q.glb ../$n/cru-$q.png ../nada.json "@-:0:0:.9:4.2,@-:0:90:.9:4.2,@-:0:180:.9:4.2" 3 2>&1 | cut -c1-160) & i=$((i+1)); [ $((i%3)) = 0 ] && wait 2>/dev/null; done; done; wait 2>/dev/null
python3 - $o "$@" <<'PY'
import sys; from PIL import Image
S='/tmp/claude-0/s/750093162572/scratchpad/exoticos/'; L=[Image.open(f'{S}{n}/cru-{q}.png').convert('RGB') for n in sys.argv[2:] for q in('m1','m2')]; w,h=L[0].size; o=Image.new('RGB',(w*2,h*(len(L)//2))); [o.paste(i,((k%2)*w,(k//2)*h)) for k,i in enumerate(L)]; o.save(S+sys.argv[1],quality=88)
PY

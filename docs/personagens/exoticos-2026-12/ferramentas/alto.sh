# alto.sh saida arquivo(final|t6) nomes… : comemoração com os braços no alto, ombro de perto
S=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $S/gt; o=$1; a=$2; shift 2; i=0
for n in "$@"; do f=../$n/$a.glb; [ $a = final ] && f=../$n/$n.glb; (W=330 H=330 timeout 90 node provador.mjs $f ../$n/alto.png ../nada.json "@Cheer_with_Both_Hands_Up:2:0:1.42:1.7,@Cheer_with_Both_Hands_Up:2:55:1.42:1.7,@Cheer_with_Both_Hands_Up:2:180:1.42:1.7,@jumping_jacks:1:0:1.3:2.2,@Run_Jump_and_Roll:.9:60:1.2:2.6" 5 >/dev/null) & i=$((i+1)); [ $((i%3)) = 0 ] && wait 2>/dev/null; done; wait 2>/dev/null
python3 - $o "$@" <<'PY'
import sys; from PIL import Image
S='/tmp/claude-0/s/750093162572/scratchpad/exoticos/'; ims=[Image.open(S+n+'/alto.png').convert('RGB') for n in sys.argv[2:]]; w,h=ims[0].size; o=Image.new('RGB',(w,h*len(ims))); [o.paste(i,(0,k*h)) for k,i in enumerate(ims)]; o.save(S+sys.argv[1],quality=88)
PY

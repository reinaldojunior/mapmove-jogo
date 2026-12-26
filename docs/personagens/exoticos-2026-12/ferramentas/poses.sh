# poses.sh arquivo nomes… : folha de poses, uma linha por personagem
S=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $S/gt; echo '{}' > /tmp/claude-0/s/750093162572/scratchpad/exoticos/nada.json; a=$1; shift; i=0
for n in "$@"; do (W=200 H=330 timeout 90 node provador.mjs ../$n/$a.glb ../$n/poses.png ../nada.json "@Parado:0:0:.88:4.6,@Walking:.3:90:.88:4.6,@Run_02:.1:90:.88:4.6,@Run_02:.28:90:.88:4.6,@Run_02:.1:20:.88:4.6,@Run_02:.28:180:.88:4.6,@jumping_jacks:.5:0:1:5,@Cheer_with_Both_Hands_Up:1.2:0:1:5,@Cheer_with_Both_Hands_Up:1.2:140:1:5" 9 | cut -c1-150) & i=$((i+1)); [ $((i%3)) = 0 ] && wait 2>/dev/null; done; wait 2>/dev/null
python3 - "$@" <<'PY'
import sys; from PIL import Image
S='/tmp/claude-0/s/750093162572/scratchpad/exoticos/'; ims=[Image.open(S+n+'/poses.png').convert('RGB') for n in sys.argv[1:]]; w,h=ims[0].size; o=Image.new('RGB',(w,h*len(ims))); [o.paste(i,(0,k*h)) for k,i in enumerate(ims)]; o.save(S+'poses.jpg',quality=88)
PY

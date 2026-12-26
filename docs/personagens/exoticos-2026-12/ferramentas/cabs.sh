# cabs.sh saida nomes… : cabeça com cada item
E=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $E; o=$1; shift; i=0
for n in "$@"; do (W=280 H=280 bash veste.sh $n vcab "bone@Parado:0:0:1.64:1,bone@Parado:0:90:1.64:1,bone@Parado:0:180:1.64:1,viseira@Parado:0:40:1.64:1,bandana@Parado:0:0:1.64:1,bandana@Parado:0:110:1.64:1,oculos@Parado:0:0:1.62:1,oculos@Parado:0:75:1.62:1" 8 >/dev/null) & i=$((i+1)); [ $((i%3)) = 0 ] && wait 2>/dev/null; done; wait 2>/dev/null
python3 - $o "$@" <<'PY'
import sys; from PIL import Image
S='/tmp/claude-0/s/750093162572/scratchpad/exoticos/'; ims=[Image.open(S+n+'/vcab.png').convert('RGB') for n in sys.argv[2:]]; w,h=ims[0].size; o=Image.new('RGB',(w,h*len(ims))); [o.paste(i,(0,k*h)) for k,i in enumerate(ims)]; o.save(S+sys.argv[1],quality=88)
PY

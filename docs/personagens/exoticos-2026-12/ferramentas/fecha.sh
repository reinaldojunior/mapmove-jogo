# fecha.sh nome : textura limpa -> coxa (só pele humana) -> tênis e meia -> ombro -> arquivo final
set -e; S=/tmp/claude-0/s/750093162572/scratchpad; n=$1; D=$S/exoticos/$n; cd $S/exoticos/gt; v() { python3 -c "import json; print(json.load(open('$S/exoticos/corpos.json'))['$n'].get('$1','$2'))"; }
node axila.mjs $D/e4.glb $D/e4x.glb $(v axila 0.2) $(v voltas 6); node textura.mjs $D/e4x.glb $D/cor.png $D/e5.glb; if [ "$(v coxa 0)" = 1 ]; then node coxa.mjs $D/e5.glb $D/e5b.glb | cut -c1-120; else cp $D/e5.glb $D/e5b.glb; fi
MEIA=$(v meia 222) node tenis.mjs $D/e5b.glb $D/e6.glb $(v corte 0.115) > $D/e6.log; node ombro.mjs $D/e6.glb $D/t6.glb | grep Cheer | tr '\n' ' '
node final.mjs $D/t6.glb $D/$n.glb 1024 Parado,Walking,Run_02,jumping_jacks,Cheer_with_Both_Hands_Up,Run_Jump_and_Roll | tail -1 | cut -c1-220; grep "Left\|Right\|meia\|alt" $D/e6.log | cut -c1-170

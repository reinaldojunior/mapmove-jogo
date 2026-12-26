# anima.sh nome : esqueleto certo -> animações -> parado -> pés no chão  (sai e4.glb)
set -e; S=/tmp/claude-0/s/750093162572/scratchpad; M=/home/user/mapmove-jogo/public/modelos; n=$1; D=$S/exoticos/$n; cd $S/exoticos/gt
v() { python3 -c "import json,sys; print(json.dumps(json.load(open('$S/exoticos/corpos.json'))['$n'].get('$1',{})))"; }
node esqueleto.mjs $D/r1.glb $D/e1.glb "$(v pernas)" "$(v tronco)" | tail -1
node passa.mjs $D/e1.glb $D/e2.glb "$D/r1-walking.glb|*|Walking" "$M/maratonista-corrida.glb|*|Run_02" "$M/corredora.glb|jumping_jacks|jumping_jacks" "$M/corredora.glb|Cheer_with_Both_Hands_Up|Cheer_with_Both_Hands_Up" "$M/corredora.glb|Run_Jump_and_Roll|Run_Jump_and_Roll" | tail -1
(cd /home/user/mapmove-jogo && node $S/exoticos/gt/parado.mjs $D/e2.glb $D/e3.glb | tail -1)
node chao.mjs $D/e3.glb $D/e4.glb | tr '\n' ' '; echo "$n pronto"

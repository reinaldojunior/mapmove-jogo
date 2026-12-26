# itens.sh nome : relógio e pochete sobre o corpo; nos bichos também boné, viseira e bandana sobre a cabeça
E=/tmp/claude-0/s/750093162572/scratchpad/exoticos; cd $E; n=$1; export CORPO=$E/$n/itens PYTHONPATH=itens; q() { python3 -c "import json; v=json.load(open('corpos.json'))['$n'].get('$1',''); print(json.dumps(v) if isinstance(v,dict) else v)"; }
export CZ=$(q cintura_z); timeout 100 ../blender/v/bin/python itens/corpo-exotico.py 2>&1 | grep -v "^$" | tail -3 | cut -c1-200
C=$(q cab); [ -n "$C" ] && CABECA="$C" timeout 100 ../blender/v/bin/python itens/cabeca-bicho.py 2>&1 | grep -v "^$" | tail -3 | cut -c1-200

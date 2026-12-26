# python3 gera-encaixe.py pasta_dos_personagens raiz_do_repo : junta o acc.json de cada corpo (saída do veste.sh) em src/itensExoticos.js e encaixe.json
import json,sys
E,R=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; N=('androide','et','capivara','onca','neon','viking'); out={}
for n in N:
    a=json.load(open(E+n+'/acc.json')); q={k:a[k] for k in ('bone','viseira','bandana','oculos') if k=='oculos' or n not in ('capivara','onca')}; q['tenis-carbono']=q['tenis-dourado']=a['tenis-carbono']; out[n]=q
open(R+'docs/personagens/exoticos-2026-12/encaixe.json','w').write('{\n'+',\n'.join(f' {json.dumps(n)}: '+json.dumps(q) for n,q in out.items())+'\n}\n')
def f(v):
    s=json.dumps(v).replace('"',"'")
    for k in ('osso','pos','rot','tam','esc'): s=s.replace(f"'{k}'",k)
    return s
L=["// Encaixe dos itens da loja nos seis personagens exóticos (12/2026, docs/personagens/exoticos-2026-12/, gerado por ferramentas/gera-encaixe.py).","// Boné, viseira e bandana da Capivara e da Onça foram feitos sobre a cabeça delas (orelhas para fora); nos outros, são os do Corredor em outra posição.","// Relógio e pochete têm arquivo próprio em cada corpo.","export const EXOTICOS = {"]
for n in N:
    L.append(f"  {n}: {{"); L+=[f"    {k}: {f(v)}," for k,v in out[n].items() if not k.startswith('tenis')]; L.append(f"    pes: {f(out[n]['tenis-carbono'])}"); L.append("  },")
L[-1]="  }"; open(R+'src/itensExoticos.js','w').write('\n'.join(L+["};"])+'\n')

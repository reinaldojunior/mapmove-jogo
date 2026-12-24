// leito da prova como o jogo desenha (mundoReal.js: relevo alisado com desvio de 20 m + média entre as pernas a <30 m), com e sem chaoSemPredios
import fs from 'fs';
const R=process.cwd()+'/', slug=process.argv[2];
const { chaoSemPredios } = await import(R+'src/cidade/relevo.js');
const D=JSON.parse(fs.readFileSync(`${R}public/mundo/${slug}/dados.json`)), b=fs.readFileSync(`${R}public/mundo/${slug}/relevo.bin`);
const REL=Float32Array.from(new Int16Array(b.buffer,b.byteOffset,b.length/2),v=>v/10), {w,h,passo}=D.relevo, A=D.area, P=D.percursos['5K'];
const pts=[];let ac=0;for(let i=1;i<P.length;i++){const[a,c,e]=P[i-1],[d,f,g]=P[i],L=Math.hypot(d-a,f-c),n=Math.max(1,Math.round(L/5));for(let k=0;k<n;k++)pts.push([a+(d-a)*k/n,c+(f-c)*k/n,e+(g-e)*k/n,ac+L*k/n]);ac+=L;}
const em=(g,X,Z)=>{const j=(X-A.x0)/passo-.5,i=(Z-A.z0)/passo-.5,a=j|0,c=i|0,u=j-a,v=i-c,k=c*w+a;return(g[k]*(1-u)+g[k+1]*u)*(1-v)+(g[k+w]*(1-u)+g[k+w+1]*u)*v;};
const N=pts.length;
function leito(g,passadas){const br=pts.map(p=>em(g,p[0],p[1])),J=10,o=[];for(let i=0;i<N;i++){let s=0,t=0;for(let k=-J;k<=J;k++){const q=Math.min(N-1,Math.max(0,i+k)),e=Math.exp(-(k*k)/32);s+=br[q]*e;t+=e;}o.push(s/t);}
 let r=o;for(let p=0;p<passadas;p++){const r0=r.slice(),ac=r0.map((_,i)=>{let m=30,bj=-1;for(let j=0;j<N;j++){if(Math.abs(pts[j][3]-pts[i][3])<=40)continue;const d=Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]);if(d<m){m=d;bj=j;}}if(bj<0)return 0;const x=Math.min(1,Math.max(0,(m-16)/14)),W=1-x*x*(3-2*x);return(r0[i]+W*r0[bj])/(1+W)-r0[i];});const K=[1,4,6,4,1];r=r0.map((v,i)=>v+K.reduce((s,k,q)=>s+k*ac[Math.min(N-1,Math.max(0,i+q-2))],0)/16);}
 return r;}
const med=(n,r)=>{const inc=[];for(let i=2;i<N-2;i++)inc.push(100*(r[i+2]-r[i-2])/(pts[i+2][3]-pts[i-2][3]));const a=inc.map(Math.abs),up=r.reduce((s,v,i)=>s+(i&&v>r[i-1]?v-r[i-1]:0),0);const df=pts.map((p,i)=>r[i]-p[2]),m=df.reduce((s,v)=>s+v,0)/N;
 let mx=0,ms=0;for(let i=0;i<N;i++)for(let j=i+20;j<N;j++){if(Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1])<30){const d=Math.abs(r[i]-r[j]);if(d>mx){mx=d;ms=pts[i][3];}}}
 console.log(n.padEnd(34),`rampa >3%: ${(100*a.filter(v=>v>3).length/a.length).toFixed(1)}%  >5%: ${(100*a.filter(v=>v>5).length/a.length).toFixed(1)}%  máx ${Math.max(...a).toFixed(1)}% | sobe ${up.toFixed(0)} m | erro contra o GPS: máx ${Math.max(...df.map(v=>Math.abs(v-m))).toFixed(1)} m | pernas a <30 m: dif máx ${mx.toFixed(2)} m no ${ms.toFixed(0)}`);};
med('GPS (altimetria oficial)',pts.map(p=>p[2]));
med('relevo atual, passadasNivel 1',leito(REL,1)); med('relevo atual, passadasNivel 6',leito(REL,6));
const G=chaoSemPredios({chao:REL,w,h,passo,x0:A.x0,z0:A.z0,percurso:P});med('com chaoSemPredios, passadas 6',leito(G,6));
// tabuleiros com o relevo corrigido
for(const[n,p,q,s]of[['Viaduto Ayrton Senna',[-322,-413],[-529,-524],[1065,2359]],['Av. Antônio Diederichsen',[-329,-759],[-461,-680],[1319,2131]]]){for(const[t,g]of[['atual',REL],['corrigido',G]]){const L=leito(g,6);console.log(n,t,'pontas',em(g,...p).toFixed(1),em(g,...q).toFixed(1),s.map(v=>{const i=pts.findIndex(u=>u[3]>=v);return`prova no ${v}: ${L[i].toFixed(1)} → vão ${((em(g,...p)+em(g,...q))/2-L[i]).toFixed(1)} m`}).join(' | '));}}

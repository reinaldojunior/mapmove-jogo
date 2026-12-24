// casas x pista com a MESMA regra do jogo (construcoesUrbanas.js: 4 pontos a < 8 m = sai; lote a < 7,4 m = afasta até 6 m ou sai)
import fs from 'fs';
const R=process.cwd()+'/', slug=process.argv[2];
const { PistaReal } = await import(R+'src/pista.js');
const D=JSON.parse(fs.readFileSync(`${R}public/mundo/${slug}/dados.json`)), U=JSON.parse(fs.readFileSync(`${R}public/urbano/${slug}/percurso.json`));
const E=JSON.parse(fs.readFileSync(R+'scripts/urbano/eixos/ribeirao-5k.json')).eixo.map(e=>[e[0],e[1]]);
const perto=(x,z)=>{let m=1e9,b=0,s=0,ac=0,X,Z;for(let i=0;i<E.length-1;i++){const[a,c]=E[i],[d,f]=E[i+1],dx=d-a,dz=f-c,l=Math.hypot(dx,dz)||1,t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/l/l)),q=Math.hypot(x-a-dx*t,z-c-dz*t);if(q<m){m=q;b=i;s=ac+l*t;X=a+dx*t;Z=c+dz*t;}ac+=l;}return{d:m,s,x:X,z:Z};};
let saiu4=[],afast=[],rem=[],n=0;
for(const c of U.casas){let[cl,X,Z,g,larg,f0,and,sem,livre]=c;const fundo=f0+(livre??0),fx=Math.sin(g),fz=Math.cos(g),ux=Math.cos(g),uz=-Math.sin(g);let x=X+fx*(livre??0)/2,z=Z+fz*(livre??0)/2;
 if(perto(x,z).d>80)continue;const nm=[U.classes[cl],larg,f0,livre];
 if([[-1,1],[1,1],[0,1],[0,0]].some(([a,b])=>perto(x+ux*a*larg/2+fx*b*fundo/2,z+uz*a*larg/2+fz*b*fundo/2).d<8)){saiu4.push([Math.round(perto(x,z).s),...nm]);continue;}
 const folga=()=>{let m=1e9;for(const a of[-1,0,1])for(const b of[-1,-.5,0,.5,1])m=Math.min(m,perto(x+ux*a*larg/2+fx*b*fundo/2,z+uz*a*larg/2+fz*b*fundo/2).d);return m;};
 if(folga()<7.4){const o=perto(x,z),dx=x-o.x,dz=z-o.z,L=Math.hypot(dx,dz);let k=0;for(;k<6&&folga()<7.4;k+=.5){x+=dx/L*.5;z+=dz/L*.5;}if(folga()<7.4){rem.push([Math.round(o.s),...nm]);continue;}afast.push([Math.round(o.s),...nm]);}
 n++;}
console.log('casas a <80 m que ficam:',n,'| saem (frente a <8 m):',saiu4.length,JSON.stringify(saiu4),'| saem (não cabe):',rem.length,JSON.stringify(rem),'| afastadas:',afast.length,JSON.stringify(afast));

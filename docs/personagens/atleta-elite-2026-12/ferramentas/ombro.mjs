// node ombro.mjs entrada.glb saida.glb [livre=16] [resto=0.12] : a clavícula sobe só o natural; o que passa de `livre` graus fica com 12%, e o braço
// mantém a direção no espaço (sem isso, na comemoração a gola fecha no pescoço e a pele rasga)
import { THREE, io, nome } from './comum.mjs'; const [, , e, s, livre = '16', resto = '0.12'] = process.argv, d = await io.read(e), G = 180 / Math.PI;
for (const a of d.getRoot().listAnimations()) for (const lado of ['Left', 'Right']) {
  const canal = (n) => a.listChannels().find((c) => nome(c.getTargetNode()) === lado + n && c.getTargetPath() === 'rotation'), cs = canal('Shoulder'), cb = canal('Arm'); if (!cs || !cb) { console.log(a.getName(), lado, 'sem canal'); continue; }
  const so = cs.getSampler(), sb = cb.getSampler(), ts = so.getInput(), tb = sb.getInput(), O = so.getOutput(), A = sb.getOutput(), rep = new THREE.Quaternion(...cs.getTargetNode().getRotation());
  if (ts.getCount() !== tb.getCount()) throw new Error('quadros diferentes ' + a.getName()); let mais = 0; const Os = O.clone(), As = A.clone();
  for (let i = 0; i < O.getCount(); i++) { const q = new THREE.Quaternion(...O.getElement(i, [])).normalize(), g = rep.angleTo(q) * G; if (g <= +livre) continue; const n = rep.clone().slerp(q, (+livre + (g - livre) * resto) / g); mais = Math.max(mais, g - rep.angleTo(n) * G); Os.setElement(i, n.toArray()); As.setElement(i, n.clone().invert().multiply(q).multiply(new THREE.Quaternion(...A.getElement(i, []))).normalize().toArray()); }
  so.setOutput(Os); sb.setOutput(As); console.log(a.getName(), lado, 'tirou até', mais.toFixed(0) + '°');
}
await io.write(s, d);

import { mkdirSync, copyFileSync, readFileSync } from 'node:fs';
const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
mkdirSync('dist/licenses',{recursive:true});
copyFileSync('LICENSE','dist/licenses/project-MIT.txt');
copyFileSync('src/assets/DM-Sans-LICENSE.txt','dist/licenses/DM-Sans-OFL.txt');
for(const name of ['react','react-dom','scheduler']){
  const dir='node_modules/'+name;
  const pkg=JSON.parse(readFileSync(dir+'/package.json','utf8'));
  if(pkg.version!==lock.packages[dir].version||pkg.license!=='MIT') throw Error('Revise licença: '+name);
  copyFileSync(dir+'/LICENSE','dist/licenses/'+name+'-'+pkg.version+'.txt');
}

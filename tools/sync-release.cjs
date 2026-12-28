// Optional maintenance helper; gameplay does not require Node or a build step.
// Edit release.js, then run node tools/sync-release.cjs before packaging.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'release.js'),'utf8');
const field=name=>{let m=src.match(new RegExp(name+":'([^']+)'"));if(!m)throw Error('Missing release '+name);return m[1]};
const v=field('version'),stage=field('stage'),name=field('name');
if(!/^\d+\.\d+$/.test(v)||!/^\w+$/.test(stage)||!/^[\w &-]+$/.test(name))throw Error('Invalid release metadata');
function update(file,patterns){
 const p=path.join(root,file),old=fs.readFileSync(p,'utf8');let next=old;
 for(let [re,val] of patterns){if(!re.test(next))throw Error('Missing version marker in '+file);next=next.replace(re,val)}
 if(process.argv.includes('--check')){if(old!==next)throw Error('Version out of sync: '+file)}else if(old!==next)fs.writeFileSync(p,next);
}
let label='V'+v+' '+stage.toUpperCase()+' · '+name.toUpperCase();
update('index.html',[[/<small id="gameVersion">[^<]*<\/small>/,'<small id="gameVersion">'+label+'</small>'],[/<title>[^<]*<\/title>/,'<title>GTB — Grand Theft Bawal v'+v+' '+stage+'</title>']]);
update('README.md',[[/alt="v\d+\.\d+ \w+ \| Browser game/,'alt="v'+v+' '+stage+' | Browser game']]);
update('assets/readme-badges.svg',[[/aria-label="v\d+\.\d+ \w+, browser game/,'aria-label="v'+v+' '+stage+', browser game'],[/v\d+\.\d+ [A-Z]+<\/text>/,'v'+v+' '+stage.toUpperCase()+'</text>']]);
console.log(label+' — labels synchronized');

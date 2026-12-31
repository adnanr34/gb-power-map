// Every release check in one go: builds the map, runs the tests three at a time and prints only what went wrong.
//   node src/tests/run_all.js                 everything (about 12 to 15 minutes, so run it in the background)
//   node src/tests/run_all.js joins camera    only the checks whose names contain these words
//   node src/tests/run_all.js --list          the names
// Full output is in src/tests/out/log/<name>.log. It ends with exit code 0 only if every check passed.
const fs=require('fs'),path=require('path'),http=require('http'),{spawn,execFileSync}=require('child_process');
const HERE=__dirname,ROOT=path.join(HERE,'../..'),OUT=path.join(HERE,'out'),LOG=path.join(OUT,'log'),PORT=8765,AT_ONCE=3,LIVE=path.join(OUT,'live.json');
const D='1280 800 d',M='390 844 m',S='320 640 s',L='844 390 l';
// name: limit in seconds, then the command (LIVE stands for the saved live figures). The slow ones come first, so none is left running alone.
const JOBS={
 perf_moves:[420,'perf_moves.js'],camera_m:[400,`camera.js ${M}`],visit:[300,`visit.js ${M.replace(' m',' adult')} LIVE`],
 pace_1:[300,`pace.js ${M} LIVE 0-3`],pace_2:[300,`pace.js ${M} LIVE 4-6`],pace_3:[300,`pace.js ${M} LIVE 7-9`],
 camera_a:[300,`camera.js ${D} a`],camera_b:[300,`camera.js ${D} b`],camera_c:[300,`camera.js ${D} c`],
 journey_a11y_d:[300,`journey_a11y.js ${D}`],journey_a11y_m:[300,`journey_a11y.js ${M}`],motion:[300,'motion.js 390 780 m'],
 perf_d:[300,'perf.js 0,2 1280'],perf_m:[300,'perf.js 0,2 390'],lite_d:[300,`lite_map.js ${D}`],lite_m:[300,`lite_map.js ${M}`],
 widths:[300,'widths.js LIVE'],menu_d:[300,`menu_return.js ${D}`],menu_m:[300,`menu_return.js ${M}`],layout:[300,'layout.js'],
 smoke_d:[300,`smoke.js ${D}`],smoke_m:[300,`smoke.js ${M}`],screens_d:[300,`screens_a11y.js ${D} LIVE`],screens_m:[300,`screens_a11y.js ${M} LIVE`],
 replay:[300,`replay_text.js ${D}`],settings_d:[300,`settings_a11y.js ${D}`],settings_m:[300,`settings_a11y.js ${M}`],longest:[300,'longest.js LIVE'],roomy:[120,'roomy.js LIVE'],fits_a:[150,'fits.js 320x640 360x640 375x667 360x740 384x726 360x800 384x726:lite 844x390:24'],fits_b:[150,'fits.js 375x812 390x844 412x785 412x915 844x390 915x412 390x844:lite 390x844:24'],slider:[150,'slider.js'],
 frames_looks:[200,'frames.js looks'],frames_looks_l:[200,'frames.js side looks'],frames_use:[200,'frames.js use'],frames_use_l:[200,'frames.js side use'],frames_all:[120,'frames.js all'],
 cards:[120,'cards.js LIVE'],orders:[120,'orders.js'],stale:[150,'stale.js'],figures_a:[200,'figures.js 1/2'],figures_b:[200,'figures.js 2/2'],snapshot:[60,'snapshot.js'],loading:[240,'loading.js LIVE'],
 ...Object.fromEntries([...'abcde'].map(x=>['beats_'+x,[300,`beats.js ${D} LIVE ${x}`]])),
 journey_d:[300,`journey.js ${D} 0-9 LIVE`],journey_m:[300,`journey.js ${M} 0-9 LIVE`],journey_s23:[300,`journey.js 384 824 z 0-9 LIVE`],journey_s:[300,`journey.js ${S} 0-9 LIVE`],journey_l:[300,`journey.js ${L} 0-9 LIVE`],journey_lite:[300,`journey.js ${M} 0-9 LIVE lite`],
 closer:[300,`closer.js ${M} LIVE`],closer_s:[300,`closer.js ${S} LIVE lite`],colours:[300,`colours.js ${M} LIVE`],colours_lite:[300,`colours.js ${M} LIVE lite`],cases:[300,`cases.js ${D} LIVE`],
 ...Object.fromEntries(['adult','student','savvy','keyboard','oldphone','colour'].map(x=>['visitor_'+x,[200,`visitors.js LIVE ${x}`]])),
 joins:[120,'joins.js'],sizes_d:[120,`sizes.js ${D}`],sizes_m:[120,`sizes.js ${M}`],pembroke:[120,'pembroke.js'],staythorpe:[120,'pembroke.js Staythorpe'],marchwood:[120,'pembroke.js Marchwood'],
 shoreham:[120,'pembroke.js Shoreham'],yarmouth:[120,'pembroke.js Yarmouth'],coryton:[120,'pembroke.js Coryton'],langage:[120,'pembroke.js Langage'],
 seabank:[120,'pembroke.js Seabank'],didcot:[120,'pembroke.js Didcot'],saltend:[120,'pembroke.js Saltend'],barford:[120,'pembroke.js Barford'],
 peterhead:[120,'pembroke.js Peterhead'],grain:[120,'pembroke.js Grain'],connah:[120,'pembroke.js Connah'],severn:[120,'pembroke.js Severn'],
 keadby:[120,'pembroke.js Keadby'],humber:[120,'pembroke.js Humber'],westburton:[120,'pembroke.js Burton'],spalding:[120,'pembroke.js Spalding'],damhead:[120,'pembroke.js Damhead'],
 ryehouse:[120,'pembroke.js Rye'],rocksavage:[120,'pembroke.js Rocksavage'],wires:[120,'wires.js'],zoom_swap:[120,'zoom.js swap'],zoom_budget:[120,'zoom.js budget'],zoom_budget_gas:[200,'zoom.js budget Damhead Keadby Humber Burton Rye Rocksavage Spalding'],
 smooth_work:[200,'smooth.js work'],smooth_same:[250,'smooth.js same'],smooth_styles:[300,'smooth.js same styles'],smooth_glide:[120,'smooth.js glide'],
 outline_works:[300,'outline.js works'],outline_cost:[260,'outline.js cost'],
 pins_works:[200,'pins.js works LIVE'],pins_speed:[150,'pins.js speed'],
 zoom_pause:[150,'zoom.js pause'],zoom_pause_slow:[200,'zoom.js pause 4']};
// these time the page, so they run alone, after the rest
const ALONE=/^(zoom_pause|pins_speed|outline_cost)/;

// What went wrong in one test's output. Several scripts finish with exit code 0 after finding a fault, so the words are read too.
function judge(name,code,text){
 const bad=[],lines=text.split('\n'),add=(why,re)=>{const l=lines.filter(x=>re.test(x));if(l.length)bad.push(...l.slice(0,4).map(x=>why+x.trim().slice(0,260)),...(l.length>4?[`(and ${l.length-4} more like it)`]:[]))};
 if(code==='time')bad.push('ran out of time');else if(code!==0)bad.push('stopped with exit code '+code);
 add('',/\bFAIL|^\w*Error\b|^\S+: .*(NaN|Timeout)/);
 add('',/\b(failures|problems),? [1-9]/);
 add('page error: ',/\berrors,? ?\[ *[^\]\s]|errors,? ?\[$|^(\w+ \{.*)?\} \[ *[^\]\s]|^\} \[$/);
 add('accessibility: ',/\[\s*"[a-z-]+:( |\d)|^\s*"[a-z-]+:\d+(:|")/);
 add('settings not put back: ',/^restore (?!same)/);
 add('did not reach the end: ',/ended false/);
 // each script's closing words: without them it stopped half-way, whatever its exit code says
 if(!bad.length&&!/errors|failures|problems|passed|\d+x\d+ ok|page code per frame|k tris|\] *\[\]|\} \[\]/.test(text))bad.push('printed no result');
 let m;if(name==='visitor_adult'&&(m=text.match(/(\d+) words, errors/))&&+m[1]>800)bad.push(`the adult visitor reads ${m[1]} words (limit 800)`);
 // the speed budget in ROADMAP.md: 2.0 million triangles, and no more than about a third over
 if((m=text.match(/"normal":\["(\d+)k tris/))&&+m[1]>2670)bad.push(`the normal view draws ${m[1]}k triangles (budget 2,670k)`);
 return bad}

function serve(){const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',webp:'image/webp'};
 return new Promise((ok,no)=>{const s=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])));if(!f.startsWith(path.resolve(ROOT))){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(e?'':b)})}).on('error',no).listen(PORT,'127.0.0.1',()=>ok(s))})}

function run(name){const[limit,cmd]=JOBS[name],t0=Date.now(),file=path.join(LOG,name+'.log'),fd=fs.openSync(file,'w');
 return new Promise(ok=>{let late=false;const c=spawn('node',cmd.replace('LIVE',LIVE).split(' '),{cwd:HERE,stdio:['ignore',fd,fd]});going.add(c);
  // a polite stop first, so that the test closes its own browser
  const t=setTimeout(()=>{late=true;c.kill('SIGTERM');setTimeout(()=>c.kill('SIGKILL'),8000).unref()},limit*1e3);
  c.on('close',code=>{clearTimeout(t);going.delete(c);fs.closeSync(fd);ok({name,cmd,secs:Math.round((Date.now()-t0)/1e3),bad:judge(name,late?'time':code,fs.readFileSync(file,'utf8'))})})})}
const going=new Set();

async function main(){
 const args=process.argv.slice(2);if(args.includes('--list'))return console.log(Object.keys(JOBS).join(' '));
 const names=Object.keys(JOBS).filter(n=>!args.length||args.some(a=>n.includes(a)));if(!names.length)throw Error('No check has that name. See --list.');
 fs.rmSync(LOG,{recursive:true,force:true});fs.mkdirSync(LOG,{recursive:true});
 if(!fs.existsSync(path.join(HERE,'node_modules/three')))execFileSync('npm',['install','--no-audit','--no-fund'],{cwd:HERE,stdio:'ignore'});
 const s=await serve().catch(e=>{throw Error(e.code==='EADDRINUSE'?`Port ${PORT} is in use: another test run or server is going. Stop it if it's yours, then try again.`:e.message)});
 execFileSync('sh',[path.join(HERE,'build_audit.sh')],{stdio:['ignore','ignore','inherit']});
 // the latest saved figures; the last copy will do if they can't be fetched
 try{const b=execFileSync('curl',['-sfL','--max-time','30','https://raw.githubusercontent.com/adnanr34/gb-power-map/data/live.json']);JSON.parse(b);fs.writeFileSync(LIVE,b)}catch{if(!fs.existsSync(LIVE))throw Error('Could not fetch the saved live figures, and there is no earlier copy.');console.log('Using the last copy of the live figures.')}
 const stop=()=>{for(const c of going)c.kill('SIGTERM');console.log('Stopped before the end.');setTimeout(()=>process.exit(130),3000)};process.on('SIGINT',stop);process.on('SIGTERM',stop);
 const t0=Date.now(),todo=names.filter(n=>!ALONE.test(n)),done=[];await Promise.all(Array.from({length:AT_ONCE},async()=>{while(todo.length)done.push(await run(todo.shift()))}));for(const n of names)if(ALONE.test(n))done.push(await run(n));s.close();
 const bad=done.filter(r=>r.bad.length);for(const r of bad)console.log(`\nFAILED ${r.name} (${r.secs} s)  node ${r.cmd.replace('LIVE','out/live.json')}\n  ${r.bad.join('\n  ')}`);
 console.log(`\n${done.length-bad.length} of ${names.length} checks passed in ${Math.round((Date.now()-t0)/6e4)} min.${bad.length?' Logs: src/tests/out/log/':''}`);process.exitCode=bad.length?1:0}
module.exports={judge};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exit(2)});

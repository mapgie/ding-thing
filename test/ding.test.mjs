import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// The first script in the page is pure, so it can run here as it is.
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const {voice,mix,ticks,toLink,fromLink,clean,toText,fromText,KINDS,RATE,SONGS,WHOLE,SCALES,JOBS,USUAL,chain,chord,starter,refit,shift,keysOf,MADE,PLAYED,parts,soundsText,settle,spread,last,runs,trueKeys,stepAll,inScale,transpose,ownKeys,keyed,nearest,nextLine,lineUp,START,COLORS,tie,untie,prune,tied}=new Function(page.match(/<script>([\s\S]*?)<\/script>/)[1]+';return{voice,mix,ticks,toLink,fromLink,clean,toText,fromText,KINDS,RATE,SONGS,WHOLE,SCALES,JOBS,USUAL,chain,chord,starter,refit,shift,keysOf,MADE,PLAYED,parts,soundsText,settle,spread,last,runs,trueKeys,stepAll,inScale,transpose,ownKeys,keyed,nearest,nextLine,lineUp,START,COLORS,tie,untie,prune,tied}')();

const BELL={hits:[[0,5],[.15,5],[.55,5],[.7,5]],pitch:0,soft:.5,ring:.5,clang:.5};
const SPOON={hits:[[0,8],[.3,11],[.6,11],[1.2,11],[1.5,9]],pitch:-2,soft:.610450006673149,ring:.4759812336395395,clang:.1};
// Two layers, looping, in beats.
const BAND=clean({len:4,loop:true,bpm:120,beats:4,tracks:[{...BELL,kind:'knock',vol:.5},{...SPOON,kind:'glass',mute:true},{...BELL,hits:[],kind:'beep'}]});

for(const[name,d,length,samples]of[['Kitchen bell',BELL,92610,[-.1661,-.0917,-.2430]],['Spoon on glass',SPOON,123913,[.6809,.0591,.5641]]])
  test(name+' sounds as it always has',()=>{const x=voice(clean(d).tracks[0]),y=mix(clean(d));assert.deepEqual(y,x);assert.equal(x.length,length);
    [1000,10000,30000].forEach((k,i)=>assert.ok(Math.abs(x[k]-samples[i])<.0001,`sample ${k} is ${x[k]}`))});

test('a version 1 link keeps opening',()=>{
  const link='#ding=Spoon%20on%20glass&hits=0-8.300-11.600-11.1200-11.1500-9&pitch=-2&soft=0.61&ring=0.476&clang=0.1&v=1';
  assert.equal(toLink('Spoon on glass',clean(SPOON)),link);
  assert.deepEqual(fromLink(link),{name:'Spoon on glass',d:clean({...SPOON,soft:.61,ring:.476})})});

test('awkward names survive, and leave nothing for a chat app to trip on',()=>{
  for(const name of['','Tom & Jo #1 = 100%+','_*~(!)~*_',"M's ding",'お茶 🔔','<img src=x>']){
    const link=toLink(name,clean(BELL));assert.match(link,/^#ding=[\w%.-]*&[\w.&=-]+$/);assert.doesNotMatch(link,/[_*~]/);assert.equal(fromLink(link).name,name)}});

test('a link cut short anywhere is refused',()=>{for(const link of[toLink('Ding',clean(SPOON)),toLink('Ding',BAND)])
  for(let i='#ding='.length;i<link.length;i++)assert.deepEqual(fromLink(link.slice(0,i)),{bad:'broken'},link.slice(0,i))});

test('damaged and newer links are refused, other addresses are ignored',()=>{const link=toLink('Ding',clean(BELL));
  for(const[a,b]of[['hits=0-5','hits=x-5'],['pitch=0','pitch='],['soft=0.5','soft=loud'],['v=1','v=0']])assert.equal(fromLink(link.replace(a,b)).bad,'broken',b);
  assert.equal(fromLink(link.replace('v=1','v=7')).bad,'newer');
  assert.equal(fromLink(''),null);assert.equal(fromLink('#shelf'),null)});

test('every kind of sound plays cleanly at every slider extreme, and survives a link',()=>{
  const heard=new Set();
  for(const kind in KINDS){
    for(let i=0;i<16;i++){
      const d={kind,hits:[[0,i&8?11:0]],pitch:i&8?12:-12,soft:i&1,ring:i&2?1:0,clang:i&4?1:0},x=voice(clean(d).tracks[0],22050),peak=x.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
      assert.ok(Math.abs(peak-.85)<.001,kind+' '+i+' peaks at '+peak);assert.ok(Math.abs(x.at(-1))<.001,kind+' ends with a click')}
    const d={...BELL,kind};heard.add(voice(clean(d).tracks[0],22050).slice(0,400).join());
    assert.deepEqual(voice(clean(d).tracks[0],22050),voice(clean(d).tracks[0],22050));
    assert.equal(fromLink(toLink('Ding',clean(d))).d.tracks[0].kind,kind)}
  assert.equal(heard.size,Object.keys(KINDS).length)});

test('a version 2 link keeps opening, and carries layers, loop and beats',()=>{
  const link='#ding=Ding&len=4000&loop=1&bpm=120&beats=4&kind=knock&hits=0-5.150-5&pitch=0&soft=0.5&ring=0.5&clang=0.5&vol=0.5&mute=0&kind=glass&hits=&pitch=-2&soft=0.5&ring=0.5&clang=0.1&vol=1&mute=1&v=2';
  const d={len:4,loop:true,bpm:120,beats:4,tracks:[{kind:'knock',hits:[[0,5],[.15,5]],pitch:0,soft:.5,ring:.5,clang:.5,vol:.5,mute:false},{kind:'glass',hits:[],pitch:-2,soft:.5,ring:.5,clang:.1,vol:1,mute:true}]};
  assert.deepEqual(fromLink(link),{name:'Ding',d:clean(d)});
  for(const k of['kazoo','toString',''])assert.equal(fromLink(link.replace('glass',k)).bad,'broken');
  for(const k of['&kind=glass','&vol=0.5','&len=4000','&beats=4'])assert.equal(fromLink(link.replace(k,'')).bad,'broken',k)});

test('files and copied text come back the same, and old recipes still open',()=>{
  const old='{"name":"Spoon on glass","hits":[[0,8],[0.3,11],[0.6,11],[1.2,11],[1.5,9]],"pitch":-2,"soft":0.610450006673149,"ring":0.4759812336395395,"clang":0.1}';
  assert.deepEqual(fromText(old),{dings:[{name:'Spoon on glass',d:clean(SPOON)}],many:false});
  const list=[{name:'Band',d:BAND},{name:'Bell',d:clean(BELL)}];
  assert.deepEqual(fromText(toText(list,true)),{dings:list,many:true});assert.deepEqual(fromText(toText(list.slice(0,1))).dings[0],list[0]);
  assert.deepEqual(fromText('Listen: https://x.test/'+toLink('Band',BAND)+' nice?').dings[0],fromLink(toLink('Band',BAND)));
  for(const t of['','hello','null','[]','{}','{"tracks":[]}','{"dings":[{"name":"x"}]}'])assert.equal(fromText(t).bad,'broken',t);
  assert.equal(fromText('{"v":7,"tracks":[]}').bad,'newer')});

test('a loop is exactly its length, joins without a click, and leaves out muted layers and the metronome',()=>{
  const x=mix(BAND),other=clean(BAND);other.tracks[1].hits=[[1,1]];
  assert.equal(x.length,4*RATE);assert.deepEqual(mix(other),x);
  const ring=mix(clean({...BELL,kind:'bell',ring:1,loop:true,len:1}));let big=0;for(let k=1;k<ring.length;k++)big=Math.max(big,Math.abs(ring[k]-ring[k-1]));
  assert.ok(Math.abs(ring[0]-ring.at(-1))<=big);assert.ok(ring.reduce((p,v)=>Math.max(p,Math.abs(v)),0)<=.8501);
  assert.equal(ticks(BAND).length,x.length)});

test('the sample songs open whole, loop, stay within the limits, and have nothing muted',()=>{
  for(const[name,link]of[...SONGS.map(s=>[s[0],s[2]]),...WHOLE.flatMap(w=>w[2])]){const{d}=fromLink(link);assert.ok(d.loop&&d.tracks.length>2,name);assert.ok(name.length<=30,name);assert.ok(d.tracks.every(t=>t.hits.every(h=>!h[2])&&JOBS[t.part]),name);
    assert.deepEqual(clean(d).tracks,d.tracks,name);assert.ok(d.len<=16,name);assert.ok(Math.abs(clean(d).len-d.len)<.001,name)}});

test('a playlist starts each ding exactly where the last one ends, and its file comes back the same',async()=>{
  const a=clean({...BELL,hits:[[0,5]],ring:0}),b=clean({...BELL,kind:'beep',hits:[[0,2]],len:.5}),x=await chain([a,b,a,a]),y=mix(a);
  assert.ok(x.length>=Math.round((1.6*3+.5)*RATE));
  const from=Math.round(2.1*RATE),k=x[from+500]/y[500];for(const i of[40,500,3000])assert.ok(Math.abs(x[from+i]-y[i]*k)<1e-5);
  assert.ok(x.slice(Math.round(1.5*RATE),Math.round(1.6*RATE)).every(v=>v===0));assert.notEqual(x[Math.round(1.6*RATE)+300],0);
  const dings=[{name:'A',d:a},{name:'B',d:b}],playlist={name:'Mine',loop:true,items:[0,1,0,0]};
  assert.deepEqual(fromText(toText(dings,true,playlist)),{dings,many:true,playlist});
  assert.equal(fromText(toText(dings,true,{...playlist,items:[0,7]})).bad,'broken')});

test('a version 3 link keeps opening, with its scale, notes, names, colours and muted strikes',()=>{
  const link='#ding=Ding&len=4000&loop=1&bpm=120&beats=4&scale=minor&root=9&kind=steel&hits=0-45.150-52-pent0.300-90-Rminor9&pitch=0&soft=0.5&ring=0.5&clang=0.5&vol=0.5&mute=0&part=bass&layer=My%20bass&color=2&strum=1&low=40&octs=1&v=3';
  const{name,d}=fromLink(link);assert.equal(name,'Ding');assert.equal(toLink(name,d),link);
  assert.deepEqual(d,{len:4,loop:true,bpm:120,beats:4,scale:'minor',root:9,tracks:[{kind:'steel',hits:[[0,45],[.15,52,'pent0'],[.3,90,'Rminor9']],pitch:0,soft:.5,ring:.5,clang:.5,vol:.5,mute:false,part:'bass',name:'My bass',color:2,strum:true,low:40,octs:1}]});
  for(const[a,b]of[['scale=minor','scale=zorp'],['&layer=My%20bass',''],['&low=40','']])assert.equal(fromLink(link.replace(a,b)).bad,'broken',a);
  for(let i='#ding='.length;i<link.length;i++)assert.equal(fromLink(link.slice(0,i)).bad,'broken');
  assert.deepEqual(fromText(toText([{name,d}])).dings[0].d,d)});

test('changing the scale mutes what no longer fits, and going back brings all of it back',()=>{
  const p=clean({scale:'major',tracks:[{hits:[[0,64],[.5,67],[1,66],[1.2,71]]}]}),before=JSON.stringify(p),to=(scale,root=0)=>{const was={...p};p.scale=scale;p.root=root;refit(p,was)},live=()=>p.tracks[0].hits.filter(h=>!h[2]).map(h=>h[1]);
  assert.deepEqual(live(),[64,67,66,71]);                                // F sharp was put there on purpose, so it sounds
  to('minor');assert.deepEqual(live(),[67]);to('pent');assert.deepEqual(live(),[64,67]);to('major');assert.equal(JSON.stringify(p),before);
  to('minor');assert.equal(shift(p),3);assert.deepEqual(p.tracks[0].hits,[[0,63],[.5,67],[1,67],[1.2,70]]);   // E to E flat, B to B flat
  assert.ok(mix(p).some(x=>x))});

test('shrinking the range mutes strikes outside it, and shifting them keeps the tune an octave away',()=>{
  const p=clean({tracks:[{hits:[[0,64],[.5,88],[1,91]]},{hits:[[0,91]]}]}),t=p.tracks[0];t.octs=1;refit(p,p,t);
  assert.deepEqual(t.hits.map(h=>!!h[2]),[false,true,true]);assert.equal(p.tracks[1].hits[0][2],undefined);
  t.octs=2;refit(p,p,t);assert.ok(t.hits.every(h=>!h[2]));t.octs=1;refit(p,p,t);shift(p);assert.deepEqual(t.hits,[[0,64],[.5,76],[1,79]])});

test('chords and starter patterns stay in the scale and inside the limits',()=>{
  const p=clean({bpm:110,beats:4,len:8.7,loop:true,tracks:[{hits:[]}]});
  assert.deepEqual(chord(p,'fit',60),[60,64,67]);assert.deepEqual(chord(p,'fit',69),[69,72,76]);assert.deepEqual(chord(p,'power',62),[62,69,74]);
  for(const scale in SCALES)for(const root of[0,9])for(const beats of[2,3,4,7])for(const job in JOBS)for(let turn=0;turn<3;turn++)for(let take=0;take<3;take++){
    const q=clean({...p,scale,root,beats,len:16}),hits=starter(job,q,turn,take);assert.ok(hits.length&&hits.length<=128,job+take);
    for(const[t,n]of hits){assert.ok(t>=0&&t<q.len&&Number.isInteger(n),`${scale} ${job} ${take} ${n}`);assert.ok(SCALES[scale][1].includes((n-root+120)%12)||scale==='blues'||job==='bass'||job==='rhythm',`${scale} ${job} ${n}`)}}});

test('guitars strum low string first, in tune, and repeat themselves exactly',()=>{
  const t=clean({kind:'steel',strum:true,hits:[[0,76],[0,52],[0,64]]}).tracks[0],first=voice({...t,strum:true,hits:[[0,52]]}),x=voice({...t,strum:true});
  const ratio=x[300]/first[300];for(const i of[100,300,600])assert.ok(Math.abs(x[i]-first[i]*ratio)<1e-5);
  assert.deepEqual(voice(t),voice({...t,hits:t.hits.toReversed()}))});

test('every made instrument can be played every way, and sounds the same each time',()=>{
  const seen=new Set();
  for(const type in MADE)for(const play in PLAYED)for(const[x,y]of[[0,0],[50,40],[100,100]])for(const n of[30,72,110]){
    const kind=`my-${type}-${play}-${x}-${y}`,t=clean({kind,tone:'Mine',soft:n%3/2,ring:.3,clang:.6,hits:[[0,n]]}).tracks[0],s=voice(t);
    assert.equal(t.kind,kind);assert.ok(s.every(Number.isFinite),kind);const peak=s.reduce((m,v)=>Math.max(m,Math.abs(v)),0);assert.ok(peak>.3&&peak<=.8501,kind+' peaks at '+peak);
    if(n===72&&x===50){const sum=s.reduce((a,v,i)=>a+Math.abs(v)*(i%97),0).toFixed(6);assert.ok(!seen.has(sum),kind);seen.add(sum)}}
  assert.equal(seen.size,30)});

test('made instruments start in tune, mellow as they ring, and keep the note when strummed or pushed',()=>{
  const C=261.6256,at=(x,f,from,n)=>{let a=0,b=0;for(let k=0;k<n;k++){const w=.5-.5*Math.cos(2*Math.PI*k/n),p=2*Math.PI*f*k/RATE;a+=w*x[from+k]*Math.cos(p);b+=w*x[from+k]*Math.sin(p)}return Math.hypot(a,b)};
  const play=(kind,ns,soft=.5)=>voice(clean({tracks:[{kind,soft,ring:.5,clang:.5,hits:ns.map(n=>[0,n])}]}).tracks[0]);
  for(const how of['twang','tap','bang','strum'])for(const spot of['strings','keys','bells']){
    const x=play(`my-${spot}-${how}-82-10`,[60]);assert.ok(at(x,C,0,4410)>1.3*at(x,C*2**(70/1200),0,4410)||spot==='bells',how+' '+spot+' starts sharp')}
  // one strum is the same note in every octave, not missing its lowest part on some of them
  for(let n=45;n<80;n++){const f=440*2**((n-69)/12),x=play('my-strings-strum-82-10',[n]);assert.ok(at(x,f,0,13230)>at(x,2*f,0,13230),'strummed '+n+' is hollow')}
  // the top of a string fades first
  const harp=play('my-strings-twang-82-10',[60]),top=from=>at(harp,C*5,from,8192)/at(harp,C,from,8192);assert.ok(top(22050)<top(1500)*.5);
  // a chord played less softly has no notes in it that nobody played
  const chord=play('my-strings-twang-82-10',[60,64,67],.1);assert.ok(at(chord,C*(2-2**(4/12)),4000,16384)<.002*at(chord,C,4000,16384))});

test('made instruments travel in links and files, name and all',()=>{
  const d=clean({len:2,tracks:[{kind:'my-drum-strum-30-80',tone:'Bin & lid <b>',hits:[[0,60]]},{kind:'bell',tone:'',hits:[[.5,64]]}]});
  assert.equal(d.tracks[0].tone,'Bin & lid <b>');assert.ok(!('tone'in d.tracks[1]));
  assert.deepEqual(fromLink(toLink('Odd',d)).d,d);assert.deepEqual(fromText(toText([{name:'Odd',d}])).dings[0].d,d);
  for(const bad of['my-drum-strum-30-101','my-drum-strum-030-1','my-toString-tap-1-1','my-drum-constructor-1-1','my-drum-tap-1'])assert.equal(parts(bad),null);
  assert.equal(fromLink(toLink('Odd',d).replace('my-drum-strum-30-80','my-drum-eat-30-80')).bad,'broken');
  assert.ok(!toLink('Plain',clean({...d,tracks:[d.tracks[1]]})).includes('tone'))});

test('saved sounds travel in dings, and in files of their own',()=>{
  const t={kind:'steel',tone:'Campfire & co',pitch:-3,soft:.8,ring:.66,clang:.69,strum:true,hits:[[0,60]]},d=clean({tracks:[t]});
  assert.equal(d.tracks[0].tone,'Campfire & co');assert.deepEqual(fromLink(toLink('Odd',d)).d,d);
  const plain=clean({hits:[[0,5]]});assert.ok(!('tone'in plain.tracks[0]));
  const named=clean({tracks:[{...plain.tracks[0],tone:'Mine'}]});assert.equal(fromLink(toLink('Odd',named)).d.tracks[0].tone,'Mine');
  const list=[{kind:'steel',name:'Campfire & co',pitch:-3,soft:.8,ring:.66,clang:.69,strum:true},{kind:'my-drum-tap-1-2',name:'Old one'}];
  assert.deepEqual(fromText(soundsText(list)).sounds,list);
  assert.equal(fromText('{"v":3,"sounds":[]}').bad,'broken');assert.equal(fromText('{"v":3,"sounds":[{"kind":"nope"}]}').bad,'broken');assert.equal(fromText('{"v":99,"sounds":[]}').bad,'newer');
  assert.deepEqual(fromText('{"v":3,"sounds":[{"kind":"bell","pitch":99,"soft":-1,"ring":0.5,"clang":0.5}]}').sounds,[{kind:'bell',name:'Bell',pitch:12,soft:0,ring:.5,clang:.5,strum:false}])});

test('moving strikes into a new key range never loses one',()=>{
  const p=clean({tracks:[{low:64,octs:2,hits:[[0,64],[0,76],[.5,67],[1,70],[1.5,88]]},{low:64,octs:2,hits:[[0,64]]}]}),[t,other]=p.tracks;
  const before=JSON.stringify(t.hits);t.low=76;refit(p,p,t);assert.equal(t.hits.filter(h=>h[2]).length,3);
  assert.equal(shift(p,t),2);                                    // 67 and the 70 outside the scale go up an octave as they are, but 64 would land on 76
  assert.deepEqual(t.hits.map(h=>h[1]),[64,76,79,82,88]);assert.ok(t.hits[0][2]);assert.deepEqual(other.hits,[[0,64]]);
  const q=clean({tracks:[{low:64,octs:2,hits:JSON.parse(before)}]}),u=q.tracks[0];for(const low of[28,76,40,64]){u.low=low;refit(q,q,u)}assert.equal(JSON.stringify(u.hits),before)});

const LOOPY=()=>clean({bpm:120,beats:4,len:8,times:3,tracks:[{kind:'knock',hits:[[0,64],[.5,76]],times:4,every:2},{kind:'glass',hits:[[0,72],[7.5,74]]}]});
test('a layer repeats inside a piece, just as if its strikes had been copied out',()=>{
  const p=LOOPY(),[t]=p.tracks;assert.deepEqual([t.times,t.every,p.len],[4,2,8]);assert.equal(t.hits.length,2);
  const long=clean({...p,tracks:[{...t,times:1,hits:spread(t)},p.tracks[1]]});assert.equal(long.tracks[0].hits.length,8);assert.deepEqual(mix(p),mix(long))});

test('repeats stay on the beat, hold their strikes and keep the piece within 16 seconds',()=>{
  const q=(o,top={})=>clean({...top,tracks:[{hits:[[0,64],[1.2,64]],...o}]});
  assert.deepEqual((({times,every})=>[times,every])(q({times:3,every:.4}).tracks[0]),[3,1.2]);          // no shorter than its strikes
  assert.equal(q({times:99,every:2}).tracks[0].times,8);assert.ok(last(q({times:99,every:2}))<=16);
  assert.deepEqual((({times,every})=>[times,every])(q({times:2,every:1.6},{bpm:120}).tracks[0]),[2,1.5]);
  const one=q({times:2,every:12}).tracks[0];assert.ok(!('times' in one)&&!('every' in one));
  assert.equal(q({times:4,every:2},{len:1}).len,7.2)});

test('loop counts and repeats travel in links and files, and pieces without them go out as before',()=>{
  const p=LOOPY(),link=toLink('Loopy',p);assert.match(link,/&loop=0&times=3&.*&reps=4&every=2000.*&reps=1&every=0&v=4$/);
  assert.deepEqual(fromLink(link).d,p);assert.deepEqual(fromText(toText([{name:'Loopy',d:p}])).dings[0].d,p);assert.match(toText([{name:'x',d:p}]),/^\{"v":4/);
  assert.match(toLink('Band',BAND),/&v=3$/);assert.match(toText([{name:'x',d:BAND}]),/^\{"v":3/);assert.doesNotMatch(toLink('Band',BAND),/times|reps/);
  for(let i=6;i<link.length;i++)assert.equal(fromLink(link.slice(0,i)).bad,'broken');
  const fast=clean({...p,bpm:140,len:60/140*16,tracks:[{...p.tracks[0],every:60/140*4}]});assert.deepEqual(fromLink(toLink('x',fast)).d.tracks[0].every,fast.tracks[0].every);
  const many=fromText(toText([{name:'A',d:BAND}],true,{name:'L',loop:false,times:5,items:[0]}));assert.equal(many.playlist.times,5);
  assert.deepEqual([runs(p),runs(BAND),runs(clean(BELL))],[3,1,1])});

test('a ding holds 12 layers, and one with more than 6 says it is too new for older pages',()=>{
  const kinds=Object.keys(KINDS),big=n=>clean({len:4,loop:true,bpm:120,beats:4,tracks:Array.from({length:n},(_,i)=>({...BELL,kind:kinds[i%kinds.length],name:'L'+i,color:i}))});
  const p=big(12),link=toLink('Big',p);assert.equal(p.tracks.length,12);assert.equal(big(13).tracks.length,12);assert.equal(new Set(p.tracks.map(t=>t.color)).size,12);
  assert.match(link,/&v=5$/);assert.deepEqual(fromLink(link).d,p);assert.match(toText([{name:'Big',d:p}]),/^\{"v":5/);assert.deepEqual(fromText(toText([{name:'Big',d:p}])).dings[0].d,p);
  assert.match(toLink('Six',big(6)),/&v=3$/);assert.match(toLink('Seven',big(7)),/&v=5$/);
  const x=mix(p);assert.ok(x.every(v=>Math.abs(v)<=.8501));mix(big(7));assert.deepEqual(mix(p),x);
  const q=big(12);q.tracks[3].hits[0][1]+=2;assert.notDeepEqual(mix(q),x);assert.deepEqual(mix(p),x)});

test('groups travel in links and files, stay together, and dings without them go out as before',()=>{
  const four=(...g)=>clean({...BAND,tracks:g.map((group,i)=>({...BELL,kind:'knock',name:'L'+i,group}))}),names=p=>p.tracks.map(t=>t.name).join();
  const p=four('','Low & slow','Low & slow',''),link=toLink('G',p);assert.match(link,/&v=5$/);assert.deepEqual(p.tracks.map(t=>t.group),[undefined,'Low & slow','Low & slow',undefined]);
  assert.deepEqual(fromLink(link).d,p);assert.deepEqual(fromText(toText([{name:'G',d:p}])).dings[0].d,p);
  assert.equal(names(four('A','','A','B')),'L0,L2,L1,L3');assert.equal(names(four('','','','')),'L0,L1,L2,L3');
  assert.ok(!('group' in BAND.tracks[0]));assert.doesNotMatch(toLink('Band',BAND),/group/);assert.deepEqual(mix(p),mix(four('','','','')));
  assert.equal(fromLink(link.replace('&group=','&grope=')).bad,'broken')});

test('a layer pitched off its keys can show its real notes and sound the same',()=>{
  const p=clean({len:2,bpm:120,beats:4,scale:'major',root:0,tracks:[{...BELL,pitch:5,hits:[[0,60],[.5,64],[1,67]]}]}),before=mix(p);
  assert.equal(trueKeys(p,p.tracks[0]),0);assert.deepEqual(p.tracks[0].hits,[[0,65],[.5,69],[1,72]]);assert.equal(p.tracks[0].pitch,0);assert.deepEqual(mix(p),before);
  const q=clean({len:2,bpm:120,beats:4,scale:'major',root:0,tracks:[{...BELL,pitch:3,hits:[[0,60],[.5,64]]}]});
  assert.equal(trueKeys(q,q.tracks[0]),1);assert.ok(q.tracks[0].hits.every(h=>inScale(q,h[1])));
});
test('moving every note goes by steps of the scale, or not at all',()=>{
  const p=clean({len:2,bpm:120,beats:4,scale:'major',root:0,tracks:[{...BELL,pitch:0,hits:[[0,64],[.5,71]]}]}),t=p.tracks[0];
  assert.ok(stepAll(p,t,1));assert.deepEqual(t.hits.map(h=>h[1]),[65,72]);assert.ok(stepAll(p,t,-1));assert.deepEqual(t.hits.map(h=>h[1]),[64,71]);
  t.hits[0][1]=28;assert.equal(stepAll(p,t,-1),false);assert.equal(t.hits[1][1],71);
});

test('a layer can have its own key, and it travels',()=>{
  const p=clean({len:2,bpm:120,beats:4,scale:'pent',root:3,tracks:[{...BELL,pitch:3,hits:[[0,63],[.5,64,'pent0'],[1,67]]},{...BELL,pitch:0,hits:[[0,63]]}]}),t=p.tracks[0],before=mix(p);
  assert.ok(ownKeys(p,t));assert.deepEqual([t.scale,t.root,t.pitch],['pent',6,0]);assert.deepEqual(t.hits,[[0,66],[.5,67,'pent3'],[1,70]]);assert.deepEqual(mix(p),before);
  assert.equal(p.tracks[1].scale,undefined);assert.match(toLink('x',p),/&key=pent6&.*&key=&v=5$/);assert.deepEqual(fromLink(toLink('x',p)).d,p);assert.deepEqual(clean(JSON.parse(JSON.stringify(p))),p);
  assert.equal(fromLink(toLink('x',p).replace('pent6','nope6')).bad,'broken');assert.ok(keysOf(p,t).includes(78)&&!keysOf(p,p.tracks[1]).includes(78));
  const hits=JSON.stringify(t.hits),was={scale:p.scale,root:p.root};p.scale='minor';p.root=0;refit(p,was);assert.equal(JSON.stringify(t.hits),hits);
  const q=clean({scale:'major',root:0,tracks:[{...BELL,hits:[[0,64]]}]});transpose(q,q.tracks[0],1);assert.equal(q.tracks[0].root,1);transpose(q,q.tracks[0],-1);assert.equal(q.tracks[0].scale,undefined);
});

test('snap goes to the nearest line, and never to the very end',()=>{
  assert.equal(nearest(.3,.25,2),.25);assert.equal(nearest(.38,.25,2),.5);assert.equal(nearest(1.99,.25,2),1.75);assert.equal(nearest(0,.5,2),0);
  assert.equal(nextLine(.3,.25,1),.5);assert.equal(nextLine(.3,.25,-1),.25);assert.equal(nextLine(.25,.25,1),.5);assert.equal(nextLine(0,.25,-1),0);
  const r=lineUp([[.02,60],[.26,60],[.24,60],[.24,64],[1,67]],.25,2);assert.deepEqual(r.hits,[[0,60],[.25,60],[.25,64],[1,67]]);assert.deepEqual([r.moved,r.joined],[4,1]);
  const a=[.3,60],b=[.8,60],s=lineUp([a,b],.25,2,new Set([b]));assert.deepEqual(s.hits,[[.3,60],[.75,60]]);
});

test('examples and new layers share their colours, and old dings keep theirs',()=>{
  assert.deepEqual([...START].sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i));assert.deepEqual(START.slice(0,4).map(i=>COLORS[i]),['#ffbfe0','#ffc28a','#ffa39e','#a6d4ff']);
  const want={melody:15,bass:16,chords:13,rhythm:10};for(const l of [...SONGS.map(s=>s[2]),...WHOLE.flatMap(w=>w[2].map(x=>x[1]))])for(const t of fromLink(l).d.tracks)if(want[t.part]!=null)assert.equal(t.color,want[t.part]);
  assert.deepEqual(clean({tracks:[{...BELL,hits:[]},{...BELL,hits:[]}]}).tracks.map(t=>t.color),[0,1]);
});

test('groups of notes last through links, files and a change of scale, and never change the sound',()=>{
  const p=clean({len:2,bpm:120,beats:4,scale:'major',root:0,tracks:[{...BELL,hits:[[0,60],[.5,64],[1,65],[1.5,67]]}]}),t=p.tracks[0],before=mix(p);
  tie(t.hits,[t.hits[0],t.hits[1]]);tie(t.hits,[t.hits[2],t.hits[3]]);assert.deepEqual(t.hits.map(h=>h[3]),[1,1,2,2]);assert.deepEqual(mix(p),before);
  const link=toLink('x',p);assert.match(link,/hits=0-60_1\.500-64_1\.1000-65_2.*&v=6$/);assert.deepEqual(fromLink(link).d,p);assert.deepEqual(fromText(toText([{name:'x',d:p}])).dings[0].d,p);assert.deepEqual(clean(JSON.parse(JSON.stringify(p))),p);
  const was={scale:p.scale,root:p.root};p.scale='pent';refit(p,was);assert.equal(t.hits[2][2],'major0');assert.equal(t.hits[2][3],2);assert.deepEqual(fromLink(toLink('x',p)).d,p);p.scale='major';refit(p,{scale:'pent',root:0});assert.equal(t.hits[2][2],'');assert.equal(t.hits[2][3],2);
  tie(t.hits,[t.hits[1],t.hits[2]]);assert.deepEqual(t.hits,[[0,60],[.5,64,'',1],[1,65,'',1],[1.5,67]]);assert.equal(tied(t.hits,t.hits[1]).length,2);
  for(const h of t.hits)if(h[3])untie(h);assert.match(toLink('x',p),/&v=3$/);assert.deepEqual(mix(p),before);
});

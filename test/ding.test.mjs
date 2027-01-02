import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// The first script in the page is pure, so it can run here as it is.
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const {render,toLink,fromLink,KINDS}=new Function(page.match(/<script>([\s\S]*?)<\/script>/)[1]+';return{render,toLink,fromLink,KINDS}')();

const BELL={hits:[[0,5],[.15,5],[.55,5],[.7,5]],pitch:0,soft:.5,ring:.5,clang:.5};
const SPOON={hits:[[0,8],[.3,11],[.6,11],[1.2,11],[1.5,9]],pitch:-2,soft:.610450006673149,ring:.4759812336395395,clang:.1};

for(const[name,d,length,samples]of[['Kitchen bell',BELL,92610,[-.1661,-.0917,-.2430]],['Spoon on glass',SPOON,123913,[.6809,.0591,.5641]]])
  test(name+' sounds as it always has',()=>{const x=render(d);assert.equal(x.length,length);
    [1000,10000,30000].forEach((k,i)=>assert.ok(Math.abs(x[k]-samples[i])<.0001,`sample ${k} is ${x[k]}`))});

test('a version 1 link keeps opening',()=>{
  const link='#ding=Spoon%20on%20glass&hits=0-8.300-11.600-11.1200-11.1500-9&pitch=-2&soft=0.61&ring=0.476&clang=0.1&v=1';
  assert.equal(toLink('Spoon on glass',SPOON),link);
  assert.deepEqual(fromLink(link),{name:'Spoon on glass',d:{...SPOON,soft:.61,ring:.476}})});

test('awkward names survive, and leave nothing for a chat app to trip on',()=>{
  for(const name of['','Tom & Jo #1 = 100%+','_*~(!)~*_',"M's ding",'お茶 🔔','<img src=x>']){
    const link=toLink(name,BELL);assert.match(link,/^#ding=[\w%.-]*&[\w.&=-]+$/);assert.doesNotMatch(link,/[_*~]/);assert.equal(fromLink(link).name,name)}});

test('a link cut short anywhere is refused',()=>{const link=toLink('Ding',SPOON);
  for(let i='#ding='.length;i<link.length;i++)assert.deepEqual(fromLink(link.slice(0,i)),{bad:'broken'},link.slice(0,i))});

test('damaged and newer links are refused, other addresses are ignored',()=>{const link=toLink('Ding',BELL);
  for(const[a,b]of[['hits=0-5','hits=x-5'],['pitch=0','pitch='],['soft=0.5','soft=loud'],['v=1','v=0']])assert.equal(fromLink(link.replace(a,b)).bad,'broken',b);
  assert.equal(fromLink(link.replace('v=1','v=3')).bad,'newer');
  assert.equal(fromLink(''),null);assert.equal(fromLink('#shelf'),null)});

test('every kind of sound plays cleanly at every slider extreme, and survives a link',()=>{
  const heard=new Set();
  for(const kind in KINDS){
    for(let i=0;i<16;i++){
      const d={kind,hits:[[0,i&8?11:0]],pitch:i&8?12:-12,soft:i&1,ring:i&2?1:0,clang:i&4?1:0},x=render(d,22050),peak=x.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
      assert.ok(Math.abs(peak-.85)<.001,kind+' '+i+' peaks at '+peak);assert.ok(Math.abs(x.at(-1))<.001,kind+' ends with a click')}
    const d={...BELL,kind};heard.add(render(d,22050).slice(0,400).join());
    assert.deepEqual(render(d,22050),render(d,22050));
    assert.equal(fromLink(toLink('Ding',d)).d.kind,kind==='marimba'?undefined:kind)}
  assert.equal(heard.size,Object.keys(KINDS).length)});

test('a version 2 link keeps opening, and one with an unknown sound is refused',()=>{
  const link='#ding=Ding&hits=0-5.150-5.550-5.700-5&pitch=0&soft=0.5&ring=0.5&clang=0.5&kind=glass&v=2';
  assert.equal(toLink('Ding',{...BELL,kind:'glass'}),link);assert.deepEqual(fromLink(link),{name:'Ding',d:{...BELL,kind:'glass'}});
  for(const k of['kazoo','toString',''])assert.equal(fromLink(link.replace('glass',k)).bad,'broken');
  for(let i='#ding='.length;i<link.length;i++)assert.equal(fromLink(link.slice(0,i)).bad,'broken',link.slice(0,i))});

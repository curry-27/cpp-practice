const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),window={};
vm.runInNewContext(fs.readFileSync('dynamic_gen.js','utf8'),{window});
const nums=t=>t.match(/\d+/g).map(Number);
function solve(type,code){
  const arr=()=>nums(code.match(/\{[\d, ]+\}/)[0]);
  const get=r=>Number(code.match(r)[1]);
  switch(type){
    case 'ptr_inc': { const [x,y]=arr();return [x,y,y+1]; }
    case 'ptr_off': { const a=arr(),p=get(/p = a \+ (\d+)/);a[p]+=get(/\+= (\d+)/);return [a[p+1],a[p]]; }
    case 'align': {
      const sizes={char:1,short:2,int:4,double:8};
      const fields=code.match(/struct S \{([^}]+)/)[1].match(/char|short|int|double/g).map(k=>sizes[k]);
      const max=Math.max(...fields),end=fields.reduce((n,w)=>Math.ceil(n/w)*w+w,0);
      return [Math.ceil(end/max)*max];
    }
    case 'bubble': {const a=arr();for(let i=1;i<a.length;i++)if(a[i]<a[i-1])[a[i-1],a[i]]=[a[i],a[i-1]];return a;}
    case 'sel': {const a=arr(),i=a.indexOf(Math.min(...a));[a[i],a[0]]=[a[0],a[i]];return a;}
    case 'ref': { const b=get(/b = (\d+)/);return [b+get(/r \+= (\d+)/),b]; }
    case 'vec_for':return arr().map(v=>v+get(/x \+= (\d+)/));
    case 'substr':return [code.match(/s = "([^"]+)"/)[1].slice(...((i,n)=>[i,i+n])(...nums(code.match(/substr\([^)]+/)[0])))];
    case 'oop_cnt': {const a=get(/Obj a\[(\d+)/);return [a+get(/Obj b\[(\d+)/),a];}
    case 'map': {const map=new Map();for(const [,k,v] of code.matchAll(/mp\["(.)"\](?: \+= (\d+))?/g))map.set(k,(map.get(k)||0)+Number(v||0));return [map.values().next().value,map.size];}
    case 'bs': {
      const a=arr(),target=get(/== (\d+)/);let l=0,h=a.length-1,n=0;
      while(l<=h){const i=(l+h)>>1;n++;if(a[i]===target)return [n,i];if(a[i]<target)l=i+1;else h=i-1;}
      return [n,-1];
    }
    case 'sp': {const [x,y]=arr();return [x,y+get(/->y \+= (\d+)/)];}
    case 'chain': {const [v,a,b,c]=nums(code.slice(code.indexOf('Calc c(')));return [(v+a)*b-c];}
    case 'pq':return arr().sort((a,b)=>code.includes('greater')?a-b:b-a).slice(0,2);
    case 'cb': {const [a,b,k,d]=nums(code.slice(code.indexOf('int a =')));return [a*2**k,Math.floor(b/d),b%d];}
    case 'tpl': {const [k,x,y]=nums(code);return [(x+y)*k];}
    case 'ss': {const a=nums(code.match(/iss\("[^"]+/)[0]);return [a.length,a.reduce((x,y)=>x+y,0)];}
    default:throw Error(type);
  }
}
test('从代码中的参数独立推算 17 种随机题的输出',()=>{
  const seen=new Set();
  for(let i=0;i<3000;i++){
    const q=window.CPP_DYNAMIC_GEN.generate('all','all'),type=q.id.split(/_\d/)[0].slice(4);
    seen.add(type);
    assert.equal(String(q.options[q.answer]),solve(type,q.code).join(' '),q.code);
  }
  assert.equal(seen.size,17);
});

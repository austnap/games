// Written from the rulebook wording, not from the app's code
global.Themes={slug:s=>s};const C=require('../site/cards.js').all;let bad=0,n=0;const eq=(a,b,m)=>{n++;if(a!==b&&bad++<10)console.log('BAD',m,'app',a,'rules',b)};
function* combos(k,max){const a=Array(k).fill(0);while(true){yield a.slice();let i=0;while(i<k&&++a[i]>max)a[i++]=0;if(i===k)return}}
const X=(rows)=>({P:rows.map((_,i)=>'p'+i),all:Object.fromEntries(rows.map((r,i)=>['p'+i,r]))});
const HB=['mountain','forest','prairie','wetland','river'],AN=['bear','elk','fox','hawk','salmon'];
function casc(v){const N=v.length,rank=[...new Set(v)].sort((a,b)=>b-a),g=rank.map(s=>v.map((x,i)=>x===s?i:-1).filter(i=>i>=0)),o=v.map(()=>0);
 if(N===1){if(v[0]>=7)o[0]=2;return o} if(N===2){g[0].forEach(i=>o[i]=g[0].length===2?1:2);return o}
 if(g[0].length===1){o[g[0][0]]=3;if(g[1].length===1)o[g[1][0]]=1}else g[0].forEach(i=>o[i]=g[0].length===2?2:1);return o}
for(const N of[1,2,3,4])for(const h of HB)for(const v0 of combos(N,N===1?12:6)){const v=v0.map(x=>x+1);const rows=v.map(x=>Object.fromEntries([...HB,...AN,'cone'].map(k=>[k,k===h?x:0])));const x=X(rows);casc(v).forEach((b,i)=>{
 // other habitats are all 0 so they add nothing
 eq(C.cascadia.total(rows[i],x),v[i]+b,`cascadia ${h} ${v}`)})}
const GOODS=[['apple',2,20,10],['cheese',3,15,10],['bread',3,15,10],['chicken',4,10,5]];
function sher(v,K,Q){const o=v.map(()=>0),s=[...new Set(v.filter(x=>x>0))].sort((a,b)=>b-a);if(!s.length)return o;const f=v.map((x,i)=>x===s[0]?i:-1).filter(i=>i>=0);if(f.length>1){f.forEach(i=>o[i]=Math.floor((K+Q)/f.length));return o}o[f[0]]=K;if(s[1]){const q=v.map((x,i)=>x===s[1]?i:-1).filter(i=>i>=0);q.forEach(i=>o[i]=Math.floor(Q/q.length))}return o}
for(const N of[3,4,5,6])for(const[g,val,K,Q]of GOODS)for(const v of combos(N,N>4?3:5)){const rows=v.map((x,i)=>({apple:0,cheese:0,bread:0,chicken:0,contra:i,coin:3,[g]:x})),x=X(rows),o=sher(v,K,Q);rows.forEach((r,i)=>eq(C['sheriff-of-nottingham'].total(r,x),v[i]*val+o[i]+i+3,`sheriff ${g} ${v}`))}
const sc=(a,b,c)=>a*a+b*b+c*c+7*Math.min(a,b,c),pick=(a,b,c,w)=>w?Math.max(pick(a+1,b,c,w-1),pick(a,b+1,c,w-1),pick(a,b,c+1,w-1)):sc(a,b,c);
for(const[a,b,c]of combos(3,6))for(let w=0;w<5;w++){const m={wonder:3,coin:a*4+w,war:-b,blue:5,yellow:2,compass:a,gear:b,tablet:c,any:w,purple:7};eq(C['7-wonders'].total(m),3-b+5+2+7+Math.floor((a*4+w)/3)+pick(a,b,c,w),`7w ${a}${b}${c}+${w}`)}
eq(C.wingspan.total({bird:40,bonus:7,goal:12,egg:14,food:3,tuck:5}),81,'wingspan');eq(C.everdell.total({cards:22,token:14,purple:10,journey:4,event:12}),62,'everdell rulebook example');
eq(C['welcome-to'].total({plan:20,park:18,pool:13,temp:7,estate:22,bis:3,round:8,permit:5}),64,'welcome');
console.log(n,'checks',bad,'wrong');

(function(){
try{
if(window.__res){window.__res();return;}
var KEY='res_v1',stop=false,busy=false;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function T(e){return ((e&&e.textContent)||'').replace(/\s+/g,' ').trim();}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{days:{}};}catch(e){return {days:{}};}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch(e){return false;}}
var DRE=/^\d{2}\/\d{2}\/\d{4}$/;
function inList(e){return !!e.closest('[data-op="live-result-list"]');}
function dateEl(){var a=document.body.querySelectorAll('*');for(var i=0;i<a.length;i++){var e=a[i];if(e.children.length===0&&DRE.test(T(e))&&!inList(e))return e;}return null;}
function curDate(){var e=dateEl();return e?T(e):null;}
function groups(){return document.querySelectorAll('dl[data-op="live-result-category-group"]');}
function rowCount(){return document.querySelectorAll('ul[data-op="live-result-event-row"]').length;}
async function waitStable(ms){var t=Date.now(),last=-1,same=0;while(Date.now()-t<ms){var n=rowCount();if(n>0&&n===last){same++;if(same>=3)return n;}else same=0;last=n;await sleep(250);}return rowCount();}
async function expandAll(){var n=0;groups().forEach(function(g){var dt=g.querySelector('dt');if(dt&&dt.querySelector('[class*="arrow-triangle-right"]')){dt.click();n++;}});if(n)await sleep(500);return n;}
function popRead(ul){var pop=ul.querySelector('[data-op="live-result-score-detail-popover"]');if(!pop)return null;var det={};pop.querySelectorAll('p').forEach(function(p){var l=T(p.querySelector('span')),v=T(p.querySelector('em'));if(l&&v)det[l]=v;});return det;}
function findRow(h,a,t){var u=document.querySelectorAll('ul[data-op="live-result-event-row"]');for(var i=0;i<u.length;i++){var l=u[i].children;if(l.length>=4&&T(l[1])===h&&T(l[3])===a&&(!t||T(l[2].children[0])===t))return u[i];}return null;}
async function readOne(ul){
 var li=ul.children;if(li.length<4)return null;
 var mid=li[2],sd=mid.querySelector('[data-op="live-result-score-detail"]');
 var sc=sd?sd.firstElementChild:null;
 var r={date:T(li[0]),home:T(li[1]),away:T(li[3]),time:T(mid.children[0]),ft:sc?T(sc):T(mid)};
 if(!/^\d+\s*:\s*\d+$/.test(r.ft)){r.skip=true;return r;}
 r.ft=r.ft.replace(/\s+/g,'');
 var det=popRead(ul);
 if(det===null&&sc){
   sc.click();var t0=Date.now();
   while(Date.now()-t0<900){await sleep(60);var u2=findRow(r.home,r.away,r.time)||ul;det=popRead(u2);if(det!==null)break;}
   var u3=findRow(r.home,r.away,r.time)||ul;
   if(det!==null&&popRead(u3)!==null){var sd3=u3.querySelector('[data-op="live-result-score-detail"]');if(sd3&&sd3.firstElementChild){sd3.firstElementChild.click();await sleep(120);}}
 }
 r.det=det||{};r.ht=(det&&det.H1)?det.H1.replace(/\s+/g,''):null;
 return r;}
var panel,msg;
function say(t){if(msg)msg.textContent=t;}
async function readDay(){
 var d=curDate();if(!d){say('No date found on this page. Open the Results page first.');return 0;}
 say('Waiting for the list ('+d+') ...');await waitStable(8000);
 var ex=await expandAll();
 var uls=[].slice.call(document.querySelectorAll('ul[data-op="live-result-event-row"]'));
 var st=load();var day=st.days[d]||{};var n=0,skip=0,withHt=0;
 for(var i=0;i<uls.length&&!stop;i++){
   var g=uls[i].closest('dl[data-op="live-result-category-group"]');var dt=g&&g.querySelector('dt');
   var lg=dt?T(dt.querySelector('span.un-truncate')||dt):'';
   var r=await readOne(uls[i]);if(!r)continue;
   if(r.skip){skip++;continue;}
   r.league=lg;day[r.date+'|'+r.home+'|'+r.away]=r;n++;if(r.ht)withHt++;
   if(i%10===0)say(d+': '+(i+1)+' of '+uls.length+' matches ...');
 }
 st.days[d]=day;var ok=save(st);
 say(d+': '+n+' finished matches read ('+withHt+' with a half-time score), '+skip+' not finished, '+(ok?'saved in the browser.':'COULD NOT SAVE in the browser (storage full): press Save now.'));
 return n;}
function barRow(){var e=dateEl();while(e&&e!==document.body){if(e.children.length===3&&T(e.children[1]).indexOf(T(dateEl()))>=0)return e;e=e.parentElement;}return null;}
async function stepPrev(){var d0=curDate(),b=barRow();if(!b)return false;b.children[0].click();var t=Date.now();while(Date.now()-t<9000){await sleep(300);if(curDate()&&curDate()!==d0)break;}if(curDate()===d0)return false;await sleep(600);return true;}
async function back(n){
 for(var k=0;k<n&&!stop;k++){
   await readDay();if(stop)break;
   if(k<n-1){say('Moving to the previous day ...');var ok=await stepPrev();if(!ok){say('Could not move to the previous day. Use the < button yourself, then press Read this day.');break;}}
 }
 if(!stop)say(msg.textContent+' Done.');}
function pd(x){var m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(x||'');return m?Date.UTC(+m[3],+m[2]-1,+m[1]):null;}
async function stepNext(){var d0=curDate(),b=barRow();if(!b)return false;b.children[2].click();var t=Date.now();while(Date.now()-t<9000){await sleep(300);if(curDate()&&curDate()!==d0)break;}if(curDate()===d0)return false;await sleep(600);return true;}
async function runList(txt){
 var want={},cnt=0;(txt.match(/\d{2}\/\d{2}\/\d{4}/g)||[]).forEach(function(x){if(!want[x]){want[x]=1;cnt++;}});
 if(!cnt){say('No dates found. Paste dates like 28/12/2026, one per line.');return;}
 var st=load();for(var k in want){if(st.days[k]&&Object.keys(st.days[k]).length>0){delete want[k];}}
 var left=Object.keys(want).length;if(!left){say('Every date in the list is already saved. Press Save.');return;}
 try{if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});}catch(e){}
 var done=0,fails=0;
 while(!stop&&Object.keys(want).length){
   var c=curDate();if(!c){say('Lost the date on the page. Stopped.');return;}
   if(want[c]){await readDay();if(stop)break;delete want[c];done++;
     if(done%5===0){try{var b=new Blob([exportJson()],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='results_everything.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);}catch(e){}}
     continue;}
   var cv=pd(c),ds=Object.keys(want).map(pd).sort(function(x,y){return x-y;}),tg=null;
   for(var i=ds.length-1;i>=0;i--){if(ds[i]<=cv){tg=ds[i];break;}}
   if(tg===null)tg=ds[0];
   say('Going to '+Object.keys(want).length+' remaining dates. Now on '+c+', '+done+' read.');
   var ok=tg<cv?await stepPrev():await stepNext();
   if(!ok){fails++;if(fails>=3){say('Could not change the date after 3 tries (on '+c+'). Saved so far: '+total()[1]+' matches. Press Save.');return;}await sleep(2000);}else fails=0;
 }
 say((stop?'Stopped. ':'Finished the list. ')+done+' days read. Saved: '+total()[1]+' matches. Press Save.');
 if(!stop){try{var b2=new Blob([exportJson()],{type:'application/json'});var a2=document.createElement('a');a2.href=URL.createObjectURL(b2);a2.download='results_everything.json';document.body.appendChild(a2);a2.click();setTimeout(function(){a2.remove();},500);}catch(e){}}
}
function total(){var s=load(),n=0,days=0;for(var d in s.days){days++;n+=Object.keys(s.days[d]).length;}return [days,n];}
function exportJson(){var s=load(),rows=[];for(var d in s.days)for(var k in s.days[d])rows.push(s.days[d][k]);return JSON.stringify({created:new Date().toISOString(),source:'football.com live-result',version:1,results:rows});}
function btn(txt,fn){var b=document.createElement('button');b.textContent=txt;b.style.cssText='margin:2px;padding:8px 10px;font-size:14px;';b.onclick=async function(){if(busy&&txt!=='Stop'&&txt!=='Close')return;try{await fn();}catch(e){say('Error: '+e.message);}};panel.appendChild(b);return b;}
function build(){
 panel=document.createElement('div');panel.id='res_panel';
 panel.style.cssText='position:fixed;left:2%;right:2%;bottom:2%;z-index:2147483647;background:#fff;color:#000;border:2px solid #333;padding:8px;font:13px sans-serif;border-radius:6px;';
 msg=document.createElement('div');msg.style.cssText='margin-bottom:6px;min-height:34px;';panel.appendChild(msg);
 var inp=document.createElement('input');inp.type='number';inp.value=7;inp.min=1;inp.max=60;inp.style.cssText='width:52px;padding:6px;font-size:14px;';
 btn('Read this day',async function(){busy=true;stop=false;await readDay();busy=false;});
 var lab=document.createElement('span');lab.textContent=' or days back: ';panel.appendChild(lab);panel.appendChild(inp);
 btn('Go',async function(){busy=true;stop=false;await back(Math.max(1,+inp.value||1));busy=false;});
 var ta0=document.createElement('textarea');ta0.placeholder='Paste the needed dates here (28/12/2026, one per line), then press Run list';ta0.style.cssText='display:block;width:96%;height:44px;margin:4px 0;font-size:13px;';panel.appendChild(ta0);
 btn('Run list',async function(){busy=true;stop=false;await runList(ta0.value);busy=false;});
 btn('Stop',function(){stop=true;say('Stopping ...');});
 btn('Save',function(){var b=new Blob([exportJson()],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='results_everything.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);var t=total();say('Saved '+t[1]+' matches from '+t[0]+' days.');});
 btn('Copy',async function(){var s=exportJson(),ok=false;try{await navigator.clipboard.writeText(s);ok=true;}catch(e){}if(!ok){var ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;left:2%;top:2%;width:96%;height:60%;z-index:2147483647;';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok=true;}catch(e){}say(ok?'Copied (also shown in a box: tap it, then close it with Close).':'Select the text in the box and copy it by hand.');}else say('Copied '+total()[1]+' matches.');});
 btn('Clear',function(){localStorage.removeItem(KEY);say('Cleared the saved results.');});
 btn('Close',function(){stop=true;panel.remove();window.__res=null;});
 var t=total();say('Results reader v1. Saved so far: '+t[1]+' matches from '+t[0]+' days. Current page date: '+(curDate()||'not found'));
 document.body.appendChild(panel);}
window.__res=function(){if(!document.getElementById('res_panel'))build();};
build();
}catch(e){alert('Results reader error: '+e.message);}
})();

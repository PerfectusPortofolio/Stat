(function(){
try{
var out=[];
function clip(s,n){s=String(s||'');return s.length>n?s.slice(0,n)+'...[cut]':s;}
function tx(e){return ((e&&e.innerText)||'').replace(/\s+/g,' ').trim();}
function vis(e){return e&&e.offsetParent!==null;}
out.push('URL: '+location.href.split('#')[0]);
var all=document.body.querySelectorAll('*'),i,e;
var times=[];
for(i=0;i<all.length&&times.length<2;i++){e=all[i];if(e.children.length===0&&/^\d{1,2}:\d{2}$/.test((e.textContent||'').trim())&&vis(e))times.push(e);}
times.forEach(function(t,k){
 var a=t,chain=[];for(var up=0;up<7&&a&&a!==document.body;up++){chain.push(a);a=a.parentElement;}
 out.push('--- KICK-OFF TIME '+(k+1)+': '+t.textContent.trim()+' ---');
 chain.forEach(function(x,l){out.push('LEVEL '+l+' <'+x.tagName.toLowerCase()+' class="'+x.className+'"> children='+x.children.length+' text="'+clip(tx(x),90)+'"');});
 [3,4,5].forEach(function(l){if(chain[l])out.push('ROW HTML (level '+l+'): '+clip(chain[l].outerHTML,2500));});
});
var sc=[];
for(i=0;i<all.length&&sc.length<2;i++){e=all[i];if(e.children.length<=1&&/^\d{1,2}\s*:\s*\d{1,2}$/.test((e.textContent||'').trim())&&vis(e))sc.push(e);}
sc.forEach(function(s,k){out.push('SCORE '+(k+1)+': <'+s.tagName.toLowerCase()+' class="'+s.className+'"> parent: '+clip(s.parentElement&&s.parentElement.outerHTML,900));});
var hd=[];
for(i=0;i<all.length&&hd.length<3;i++){e=all[i];var t=tx(e);if(e.children.length<=4&&t.length<60&&/^[^\d:]+ - [^:]+$/.test(t)&&vis(e))hd.push(e);}
hd.forEach(function(h,k){out.push('LEAGUE HEADER '+(k+1)+': "'+tx(h)+'" <'+h.tagName.toLowerCase()+' class="'+h.className+'"> HTML: '+clip(h.outerHTML,1200)+' || NEXT: '+clip(h.nextElementSibling&&h.nextElementSibling.outerHTML,300));});
var pp=[];
for(i=0;i<all.length&&pp.length<2;i++){e=all[i];if(e.children.length<=4&&/^H1\s*\d+\s*:\s*\d+/.test(tx(e))&&vis(e))pp.push(e);}
pp.forEach(function(p){out.push('HALF-TIME BOX: <'+p.tagName.toLowerCase()+' class="'+p.className+'"> HTML: '+clip(p.outerHTML,1200));});
if(!pp.length)out.push('NO HALF-TIME BOX OPEN (tap one match score first, then run this again)');
var dm=document.body.innerText.match(/\d{2}\/\d{2}\/\d{4}/);out.push('DATE ON PAGE: '+(dm?dm[0]:'?'));
var txt=out.join('\n');
var box=document.createElement('textarea');box.value=txt;
box.style.cssText='position:fixed;left:2%;top:2%;width:96%;height:70%;z-index:2147483647;background:#fff;color:#000;font:11px monospace';
document.body.appendChild(box);
var b=document.createElement('button');b.textContent='Copy and close';
b.style.cssText='position:fixed;left:2%;top:75%;width:96%;height:50px;z-index:2147483647;font-size:18px';
b.onclick=function(){box.select();try{navigator.clipboard.writeText(txt);}catch(x){try{document.execCommand('copy');}catch(y){}}box.remove();b.remove();};
document.body.appendChild(b);
}catch(err){alert('probe error: '+err.message);}
})();

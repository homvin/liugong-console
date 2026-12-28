/* 小六壬页的江氏模式。通行模式下除标题栏开关外不改动原页面 */
(function(){
var $=function(i){return document.getElementById(i)},on=false,sel=null,last=null;
var zh=function(){return (window.SiteChrome&&SiteChrome.lang)!=='en'};
var T=function(){return JiangText(zh()?'zh':'en')};
var el=function(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text!=null)e.textContent=text;return e};
var sw=el('span','display:inline-flex;margin-left:8px;border:1px solid #3a3e46'),btn=[];
['通行','江氏'].forEach(function(t,i){var b=el('button','font:inherit;font-size:11px;border:0;padding:2px 10px;cursor:pointer',t);b.type='button';b.onclick=function(){set(!!i)};btn.push(b);sw.appendChild(b)});
$('liveMode').parentNode.insertBefore(sw,$('liveMode'));
var kinds=el('div');kinds.className=$('xKinds').className;kinds.hidden=true;$('xKinds').after(kinds);
var hour=el('select');hour.setAttribute('aria-label','时辰');
var panel=$('rdPanel').cloneNode(false);panel.hidden=true;$('rdPanel').after(panel);
var saved=[];
function hide(e){saved.push([e,e.style.display]);e.style.display='none'}
function paint(){btn.forEach(function(b,i){var a=(i===1)===on;b.style.background=a?'#98e0cf':'transparent';b.style.color=a?'#06100d':'#cfd2d8';b.setAttribute('aria-pressed',a)})}
function topics(){var L=T().L;kinds.innerHTML='';kinds.classList.toggle('jk-en',!zh());L.tp.forEach(function(t,k){var b=el('button');b.type='button';b.className='xk';b.setAttribute('aria-pressed',sel===k);b.appendChild(el('b',null,t[0]));b.appendChild(el('i',null,t[1]));b.onclick=function(){sel=sel===k?null:k;topics()};kinds.appendChild(b)})}
var names={};
function label(){$('xModeD').textContent=zh()?'农历日时':'Lunar day & hour';$('xModeN').textContent=zh()?'报一个数':'One number'}
function hours(){var v=hour.value||$('xHo').value;hour.innerHTML='';T().L.hours.forEach(function(x,k){hour.add(new Option(x,k+1))});hour.value=v}
function clearPan(){document.querySelectorAll('.jhit').forEach(function(e){e.classList.remove('jhit')});document.querySelectorAll('.jg').forEach(function(e){e.remove()})}
function set(v){
 if(v===on)return;on=v;paint();document.body.classList.toggle('jm-on',v);
 if(on){
  ['xMo','xN2','xN3','xKinds','xOther','xNumTip','rdPanel','xCnt'].forEach(function(i){hide($(i))});
  ['yStageRow','xAsk','rdSync'].forEach(function(i){hide($(i))});
  kinds.hidden=false;panel.hidden=false;$('xNumRow').firstElementChild.appendChild(hour);$('xN1').max=999999;
  names={D:$('xModeD').textContent,N:$('xModeN').textContent};label();topics();hours();render();
 }else{
  $('xModeD').textContent=names.D;$('xModeN').textContent=names.N;
  saved.forEach(function(p){p[0].style.display=p[1]});saved=[];
  kinds.hidden=true;panel.hidden=true;hour.remove();$('xN1').max=99;clearPan();
 }
}
function render(){
 clearPan();panel.innerHTML='';panel.style.cssText='display:block;overflow:auto;padding:10px 16px';
 if(!last){panel.appendChild(el('div','color:#6b6f78',zh()?'江氏小六壬：选日和时辰（或报一个数），再点「生成观象」。':'Jiang school: pick day and hour (or one number), then cast.'));return}
 var x=T(),L=x.L,res=JIANG.build(last.first,last.h),k=last.sel;
 var TC=['qin:money','qin:office','shen:朱雀','shen:朱雀','shen:玄武','qin:peer','shen:勾陈','pal:4','qin:helper'],DIR=[0,0,0,1,1,0,0,0,0];
 var topic=k===null?{card:'qin:self',dir:0,noun:{zh:L.selfN,en:L.selfN}}:{card:TC[k],dir:DIR[k],noun:{zh:L.tp[k][2],en:L.tp[k][2]}};
 var pc=x.compose({res:res,T:topic});
 $('xPal').children[pc.p].classList.add('jhit');
 panel.appendChild(el('div','font-size:28px;color:#98e0cf',L.pal[pc.p]));
 var g=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px');
 (zh()?['这一问盯什么','这一格怎么样','五行生克','下一步']:['What to watch','This palace','Five phases','Next']).forEach(function(t,i){var d=el('div');d.appendChild(el('div','font-size:11px;color:#98e0cf;margin-bottom:6px',t));d.appendChild(el('div','line-height:1.6',pc.cols[i]));g.appendChild(d)});
 panel.appendChild(g);
 panel.appendChild(el('div','margin-top:12px;font-size:10px;color:#6b6f78',zh()?'仅供文化研究与娱乐参考，不构成生活、健康、财务或重大决策的依据。':'For cultural interest only; not advice on life, health, money or major decisions.'));
 [].forEach.call($('xPal').children,function(cell,i){var c=res.pan[i],me=i===res.selfP,d=el('div','font-size:11px;line-height:1.5;margin-top:4px;border-top:1px solid #3a3e46;color:'+(me?'#f0a6c6':'#cfd2d8'));d.className='jg';
  [c.zhi+'·'+c.e,L.qin[c.qin][1],L.shen[c.shen]||c.shen,'★'+c.star].forEach(function(t){d.appendChild(el('div',null,t))});cell.appendChild(d)});
}
function cast(random){
 var num=!$('xNumRow').hidden,r=function(n){return 1+Math.floor(Math.random()*n)};
 if(random){if(num){$('xN1').value=r(999);hour.value=r(12)}else{$('xDa').value=r(30);$('xHo').value=r(12)}}
 var n=Math.max(1,Math.floor(+$('xN1').value)||1);
 last={first:num?JIANG.remainder(n):+$('xDa').value,h:+(num?hour.value:$('xHo').value),sel:sel};render();
}
document.addEventListener('click',function(e){
 if(!on)return;var b=e.target.closest&&e.target.closest('#xCast,#xRnd');if(!b)return;
 e.stopImmediatePropagation();e.preventDefault();cast(b.id==='xRnd');
},true);
window.addEventListener('site-lang',function(){if(on)setTimeout(function(){names={D:$('xModeD').textContent,N:$('xModeN').textContent};label();topics();hours();render()},0)});
var css=document.createElement('style');css.textContent='.jk button.xk{padding:1px 2px!important;min-height:0!important;line-height:1.25!important}.jk button.xk i{font-size:9px!important}.jk-en button.xk i{display:none!important}';document.head.appendChild(css);kinds.classList.add('jk');
var fx=document.createElement('style');fx.textContent=
'body.jm-on #xPal span{background:transparent!important;border-color:var(--line2)!important;color:var(--dim)!important}'+
'body.jm-on #xPal span[data-t]::after{display:none}'+
'body.jm-on #xPal span.jhit{border-color:var(--teal)!important;color:var(--white)!important}'+
'@media (min-width:1001px){body.jm-on .livebox{top:0!important;bottom:auto!important}}';
document.head.appendChild(fx);
paint();
if(/[?&]school=jiang/.test(location.search))set(true);
})();

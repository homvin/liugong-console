/* 星空背景与空盘占位；不参与排盘和解读 */
(function(){
var c=document.createElement('canvas');c.id='sky';document.body.prepend(c);
function draw(){var w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),s=7;function r(){s=s*16807%2147483647;return s/2147483647}
for(var i=0;i<w*h/900;i++){g.globalAlpha=.2+r()*.7;g.fillStyle=['#fff','#fff','#98e0cf','#f0a6c6','#e8d3a0'][r()*5|0];var d=r()<.985?.4+r()*.8:2;g.beginPath();g.arc(r()*w,r()*h,d,0,7);g.fill()}}
draw();addEventListener('resize',draw);
var out=document.getElementById('out'),ph=document.createElement('div');ph.id='ph';
ph.innerHTML='巳午未申辰酉卯戌寅丑子亥'.split('').map(function(z,i){return (i===4?'<div class="mid">紫微星盘</div>':'')+'<div style="'+(i===5?'grid-column:4':'')+(i===7?'grid-column:4':'')+'">'+z+'</div>'}).join('');
out.before(ph);
new MutationObserver(function(){ph.style.display=out.hidden?'':'none'}).observe(out,{attributes:true,attributeFilter:['hidden']});
/* 打开页面先放一张示例盘，避免空白 */
var f=document.getElementById('f'),tag=document.createElement('div'),auto=false;tag.id='demo';out.prepend(tag);
function demo(){
 if(!out.hidden||document.getElementById('d').value)return;
 document.getElementById('d').value='1990-05-17';document.getElementById('hour').value='4';f.querySelector('input[value=male]').checked=true;
 auto=true;f.requestSubmit();auto=false;f.reset();
 tag.textContent=(window.SiteChrome&&SiteChrome.lang)==='en'?'Sample chart (1990-05-17, Chen hour, male). Enter your own details to replace it.':'示例盘（1990-05-17 辰时 男）。填写自己的生辰，生成你的盘。';tag.hidden=false;
}
f.addEventListener('submit',function(){if(!auto&&document.getElementById('d').value)tag.hidden=true});
document.getElementById('rs').addEventListener('click',function(){setTimeout(demo,0)});
addEventListener('load',function(){setTimeout(function(){demo();scrollTo(0,0)},100)});
/* 手机底部快捷按钮 */
var bar=document.createElement('div');bar.id='mbar';
[['排我的盘','My chart','f'],['看解读','Reading','readWrap']].forEach(function(x){var b=document.createElement('button');b.type='button';
function l(){b.textContent=(window.SiteChrome&&SiteChrome.lang)==='en'?x[1]:x[0]}l();addEventListener('site-lang',l);
b.onclick=function(){document.getElementById(x[2]).scrollIntoView({behavior:'smooth',block:'start'})};bar.appendChild(b)});
document.body.appendChild(bar);
})();

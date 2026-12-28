/* 由 jiangshi 页面原样抽出的江氏算法与文案 */

/* Jiang-style Xiao Liu Ren engine: two turns (day, hour), then four labels on six palaces. */
(function(root){
var PAL=['大安','留连','速喜','赤口','小吉','空亡'];
var PY=['Da An','Liu Lian','Su Xi','Chi Kou','Xiao Ji','Kong Wang'];
var ZHI=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var ZEL=['水','土','木','木','土','火','火','土','金','金','土','水'];
var SHEN={寅:'青龙',卯:'青龙',巳:'朱雀',午:'朱雀',申:'白虎',酉:'白虎',亥:'玄武',子:'玄武',丑:'勾陈',辰:'勾陈',未:'螣蛇',戌:'螣蛇'};
var STAR=['木','火','土','金','水','天空'];
var GEN={木:'火',火:'土',土:'金',金:'水',水:'木'};
var OVR={木:'土',土:'水',水:'火',火:'金',金:'木'};
function walk(from,step){return (from+step-1)%6}
function remainder(n){var r=n%6;return r===0?6:r}
function starState(star,e){
 if(star==='天空')return 'void';
 if(star===e)return 'same';
 if(GEN[star]===e)return 'help';
 if(OVR[star]===e)return 'press';
 if(GEN[e]===star)return 'drain';
 return 'hold';
}
function relOf(selfE,e,isSelf){
 if(isSelf)return 'self';
 if(e===selfE)return 'peer';
 if(GEN[e]===selfE)return 'helper';
 if(GEN[selfE]===e)return 'work';
 if(OVR[selfE]===e)return 'money';
 return 'office';
}
/* first: lunar day, or the remainder of the reported number (1..6); hourN: 1..12 for Zi..Hai */
function build(first,hourN){
 var dayP=walk(0,first),selfP=walk(dayP,hourN),zi=hourN-1,selfE=ZEL[zi],pan=[];
 for(var i=0;i<6;i++){
  var k=(i-selfP+6)%6,zx=(zi+2*k)%12,e=ZEL[zx],star=STAR[(i-dayP+6)%6];
  pan.push({i:i,zhi:ZHI[zx],e:e,qin:relOf(selfE,e,k===0),shen:SHEN[ZHI[zx]],star:star,state:starState(star,e)});
 }
 return {first:first,hourN:hourN,zhi:ZHI[zi],dayP:dayP,selfP:selfP,pan:pan,route:[0,dayP,selfP]};
}
/* card: 'qin:money' | 'shen:朱雀' | 'pal:4' -> palace indices, nearest to the self palace first */
function findCard(res,card){
 var t=card.split(':'),key=t[0],v=t[1],out=[];
 for(var k=0;k<6;k++){
  var i=(res.selfP+k)%6,c=res.pan[i];
  if((key==='qin'&&c.qin===v)||(key==='shen'&&c.shen===v)||(key==='pal'&&i===+v))out.push(i);
 }
 return out;
}
var api={PAL:PAL,PY:PY,ZHI:ZHI,SHEN:SHEN,STAR:STAR,walk:walk,remainder:remainder,build:build,findCard:findCard,starState:starState};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.JIANG=api;
})(typeof window!=='undefined'?window:this);

window.JiangText=function(lang){var J=window.JIANG;
var D={zh:{
title:'江氏小六壬观象台',shOpen:'生成分享图',shTitle:'分享图',shClose:'关闭',shDl:'下载图片',shShare:'分享…',shCap:'复制发帖文案',shF:['竖版 4:5','故事 9:16','链接预览'],shDone:'已保存到下载',shCopied:'文案已复制',shNoShare:'这个浏览器不能直接分享图片，请先下载再发布。',shHint:'图里只有农历日、时辰和事项，没有任何个人信息。',shSelf:'看看我自己',shSelfQ:'我自己眼下怎么样？',shQ:'所问之事',shAns:'落点座位',shTag:'一种传统的中国手指数算框架',shCap2:'先数日、再数时辰，读这一问名牌所在的那一格。',cardTag:'名牌',shDay:'农历{d} · {h}时',shNum:'报数 {n} · {h}时',cCta:'来数一次你的这一课 →',cDisc:'仅供文化参考与自我反思，不构成现实决策依据。',shCapTxt:'今日六宫：{p}（{g}）。一种传统的中国手指数算框架，用来放慢节奏、自我反思。来数一次：{h} #小六壬 #农历 #传统文化',shSocT:'分享到',shSheetT:'分享到',shSheetClose:'关闭',shSheetTip:'选一个平台，把这张图分享出去。',shImgT:'保存图片',shImgHold:'长按下面的图片保存到相册，然后打开 {p} 从相册里发布。文案已复制。',shImgDl:'下载图片',shImgSave:'图片已保存到下载',shBack:'返回分享',shEmail:'邮件',shCopyLink:'复制链接',shTip:'网页分享只带文字和链接。请先点「下载图片」，发帖时再把图片加上。',shMob:'手机上点「分享…」可以把图片直接发到 Instagram、TikTok、WhatsApp 等。',shPaste:'文案已复制，粘贴到帖子里即可。',shIG:'图片已保存、文案已复制。请打开 {p}，从相册里发布。',shLinkOk:'链接已复制。',shPopup:'弹窗被拦截，请允许弹窗后重试。',shA:'我问了：「{q}」落点是{p}（{g}）。',shB:'一种传统的中国手指数算框架，用来放慢节奏、自我反思。',shRT:'我用一个传统的中国数算框架问了：「{q}」落在了{p}',shTags:['小六壬','农历','传统文化'],toRes:'查看结果',toSteps:'查看步骤',sub:'农历日 → 时辰 → 六宫 → 四层标签，再取这一问要盯的名牌',k1:'课数',k2:'步数',k3:'层数',k4:'名牌',k5:'记录',
mot:'动效',full:'完整',calm:'柔和',still:'静止',tipFull:'全部动效',tipCalm:'减少背景动效',tipStill:'停掉背景动效，演示瞬间走完（按 P 键切换）',skip:'跳到结果',
h1:'1. 怎么取数',mDay:'农历日 + 时辰',mNum:'一个数 + 时辰',
noteDay:'自动换算成中国古老计时或自主选择一个数字。',noteNum:'报一个数，先除以 6 取余数（整除当作 6），再按余数数日、数时辰。',
h2:'2. 选一个你想看的方面',none:'都不是，看看我自己',cast:'生成观象',rnd:'随机取数',
ask:'这一问：{t}（{s}）',askSelf:'这一问：看看我自己。',askNone:'还没选方面，生成时会按「看看我自己」来读。',
box1:'演算记录',lgf:'{n} 条',box2:'盘面：座位 · 坐着的人 · 头顶那层',pnWait:'待起课',pnDone:'粉色是你自己，白色是这一问的名牌',tblHint:'起课后，六个座位会各自带上地支、身份、性质和头顶那层。',
th:['座位','地支','坐着的人','性质','头顶那层'],box3:'起课自检',passed:'{n} / 5 通过',
read:'本次解读',rwait:'等待取数',rcount:'演算中…',rdone:'观象完成',rl1:'这一问盯什么',rl2a:'这一格怎么样',rl2b:'这一格怎么样',rl3:'五行生克',rl4:'下一步',rinit:'选好日子、时辰和一个方面，然后生成观象。',
ref:'你自己在「{s}」\n{z} · {sh} · 头顶：{st}',
foot:'',
st:['数日','数时辰','隔位排地支','定身份','配性质','起头顶那层','取名牌，看生克'],
sr:['从大安起数农历日（或报数除以 6 的余数）。落宫 = 起始序号 + 步数 − 1，超过 6 就减 6。','从日落之宫起数时辰（子=1 … 亥=12）。落点是你自己的位置，也是全盘的原点。','把时辰的地支放在你自己这一格，六宫顺行，每格跳过一支。','以时辰地支的五行为「我」，各格五行的关系决定谁坐在那里。','每个地支对应一种固定的性质，给这件事上色。','从日落之宫（不是你自己那一格）起，按木、火、土、金、水、空的顺序放。','找到这一问要盯的名牌，看它坐在哪一格，再看头顶那层与这一格的生克（生我、克我、我生、我克、同我、空亡）。'],
lt:['取数','第一转','第二转','排盘','身份','性质','头顶','名牌','这一格','生克','下一步','完成'],
li0:'{i}。占一件事只数两转。',liDay:'农历{d}，{h}时',liNum:'报数 {n} ÷ 6 余 {r}{z}，{h}时',liZ:'（整除当作 6）',
li1:'从大安起数：{x} → {p}（日落之宫，头顶那层从这里起）',x1d:'{d}',x1n:'余数 {r}',
li2:'从{p0}起数时辰：{h}（第 {n}）→ {p1}（你自己的位置，全盘的原点，不是答案）',
li3:'时辰落在「{p}」，六宫顺行、每格跳两支：{l}',li4:'以时辰地支的五行「{e}」为我，身份：{l}',li5:'地支对应固定性质：{l}',li6:'从日落之宫「{p}」起放头顶那层：{l}',li11:'本次观象完成。落宫只是你自己的位置，读法看名牌所在的那一格。',
head:'这一问要盯的是「{c}」，它落在「{p}」这一格。',two:'（盘上出现了两处，先看顺数里挨着你自己最近的这一处，另一处在「{p}」。）',absent:'盘面上没有出现「{c}」这张名牌：这个方面眼下没有明显的着力点，先看你自己这一格「{p}」。',
plus:'同时留意自己的体力和情绪，别透支。',dirs:'若要找方向，可以先往「{d}」这一边想（各家写法略有出入，只是参考）。',
pal:['大安','留连','速喜','赤口','小吉','空亡'],pg:['Da An','Liu Lian','Su Xi','Chi Kou','Xiao Ji','Kong Wang'],
zhi:['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],
el:{木:'木',火:'火',土:'土',金:'金',水:'水'},star:{木:'木',火:'火',土:'土',金:'金',水:'水',天空:'空'},
shen:{青龙:'青龙',朱雀:'朱雀',勾陈:'勾陈',螣蛇:'螣蛇',白虎:'白虎',玄武:'玄武'},
qin:{self:['你自己','你自己','你自己'],helper:['帮你的人（印）','帮手','印·帮手'],peer:['同辈搭子（比劫）','搭子','比劫·搭子'],work:['你手上的活（食伤）','手头活','食伤·活'],money:['钱、东西（财）','钱物','财·钱物'],office:['管事的一方（官杀）','管事方','官杀·管事方']},
rel:{self:'这格就是我',peer:'同我五行，为比劫',helper:'{e}生我，为印',work:'我生{e}，为食伤',money:'我克{e}，为财',office:'{e}克我，为官杀'},
cl:{朱雀:'朱雀（管消息、说话）',玄武:'玄武（管暗处、藏着的东西）',勾陈:'勾陈（管僵持、旧事）'},clp:'小吉这一格（管出行、路上）',
tp:[['求财','钱、报价、账目','钱和账上的事','钱和账上的事，眼下怎么样？'],['求职','工作、机会、考核','工作上的事','工作上的事，眼下怎么样？'],['消息与文书','回复、通知、手续','消息和文件','回复、通知和手续，眼下怎么样？'],['寻人','去找某个人','找人这件事','去找某个人这件事，眼下怎么样？'],['失物','东西去了哪里','找东西这件事','找东西这件事，眼下怎么样？'],['合作','搭伙、同伴、同辈','合作和搭伙','合作和搭伙，眼下怎么样？'],['争执与手续','僵持、纠缠、流程','僵持和手续','僵持和手续，眼下怎么样？'],['出行','行程是否顺畅','出行这件事','出行这件事，眼下怎么样？'],['贵人与帮手','能帮上忙的人','贵人和帮手','贵人和帮手，眼下怎么样？']],selfN:'你自己这边的事',thisN:'这件事',
PP:['{n}眼下偏安静稳当，不用急着折腾，守住已有的就好。','{n}容易拖着、来回反复，慢一点是常态，别催。','{n}来得快，但也容易不稳，有机会就趁手热落实。','{n}上容易在说话和沟通里磕碰，要多花点力气，话说清楚。','{n}顺着人和路在走，有条理，比较顺畅。','这一格是「空」，{n}偏虚，别把全部力气押上去，先弄清楚到底要什么。'],
SL:{help:'头顶生这一格，是「生我」，为印：有力可借，顺势推进。',press:'头顶克这一格，是「克我」，为官杀：做起来费劲，别硬顶。',drain:'这一格生头顶，是「我生」，为食伤：容易越做越累，节奏宜缓。',same:'头顶与这一格同五行，是「同我」，为比劫：五行比和，力量相当。',hold:'这一格克头顶，是「我克」，为财：头顶影响不大，主动权在我。',void:'头顶落「空亡」，不参与生克：先别下定论。'},
SF:{help:'你自己这一格得头顶生，是「生我」：状态在线，有力可借。',press:'你自己这一格被头顶克，是「克我」：有点吃力，别硬撑，先照顾节奏。',drain:'你自己这一格生头顶，是「我生」：容易泄劲，给自己留点余地。',same:'你自己这一格与头顶同五行，是「同我」：平稳，力量相当。',hold:'你自己这一格克头顶，是「我克」：占着上风，心里有数就好。',void:'你自己这一格头顶落「空亡」，状态不好判断，先别急着下结论。'},
SH:{青龙:'这一格带着顺势、体面的底色。',朱雀:'这一格偏重消息和说话，口头上的事多。',勾陈:'这一格有些僵持，旧事和拖着的事容易冒出来。',螣蛇:'这一格虚实难分，容易反复，先核实再动。',白虎:'这一段力道偏硬，多留个心眼。',玄武:'这一格比较暗，有些细节看不清，多问一句更稳。'},
NX:{help:'借「生我」之力，把手上最关键的一步先落实。',press:'「克我」当头，别硬顶，换个时间或换个方式再试一次。',drain:'「我生」耗气，先保存力气，只做最要紧的一件。',same:'「同我」比和，按原计划稳稳往前走，不必加码。',hold:'「我克」在手，把事情做细，主动权在你。',void:'头顶「空亡」，先别下定论，稍后换个角度再看，或者先弄清楚想要什么。'},
ST:{help:'生我',press:'克我',drain:'我生',same:'同我',hold:'我克',void:'空亡'},
dirList:['东','东南或南','南或西南','西','西北或北','北或东北'],
fAct:'课号',fS1:'落宫 = 起始 + 步数 − 1',fS3:'每格跳过一支',fS4:'我',fS5:'地支 → 性质',fS6:'日落之宫起',fS7:'名牌',fRead:'头顶 {s} 对 {z}（{e}）：{t}',
day:'日',me:'自己',cLabel:'数到',
hours:['子 23:00-01:00','丑 01:00-03:00','寅 03:00-05:00','卯 05:00-07:00','辰 07:00-09:00','巳 09:00-11:00','午 11:00-13:00','未 13:00-15:00','申 15:00-17:00','酉 17:00-19:00','戌 19:00-21:00','亥 21:00-23:00'],
hourS:['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],
days:['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'],dayOpt:'农历{d}',
ck:[['三月初五辰时'],['「大」3 画辰时'],['「道」16 画酉时'],['报数 98 辰时']],ck5:'九月初三寅时：两转落「小吉」，三转落「大安」，转数错一步整盘就偏',
aria:'六宫演算图：光点按规则数日、数时辰，再叠上地支、身份、性质和头顶那层'
},en:{
title:'Jiang Xiao Liu Ren Observatory',shOpen:'Share image',shTitle:'Share image',shClose:'Close',shDl:'Download image',shShare:'Share…',shCap:'Copy caption',shF:['Post 4:5','Story 9:16','Link preview'],shDone:'Saved to your downloads',shCopied:'Caption copied',shNoShare:'This browser can’t share images directly. Download it and post it yourself.',shHint:'The image shows only the lunar day, the hour and the topic. No personal information.',shSelf:'Look at me',shSelfQ:'How am I doing right now?',shQ:'The question',shAns:'Answer seat',shTag:'A traditional Chinese hand-counting framework',shCap2:'Count the day, then the hour, and read the seat the question’s card sits in.',cardTag:'Card',shDay:'Lunar day {d} · {h} hour',shNum:'Number {n} · {h} hour',cCta:'Count your own board →',cDisc:'For cultural reference and reflection only. Not a basis for real-life decisions.',shCapTxt:'Today’s board: {p} ({g}). A traditional Chinese hand-counting framework, for slowing down and reflecting. Count yours: {h} #XiaoLiuRen #ChineseCulture #LunarCalendar',shSocT:'Share to',shSheetT:'Share to',shSheetClose:'Close',shSheetTip:'Pick a platform to share this image.',shImgT:'Save the image',shImgHold:'Long-press the image below to save it to your gallery, then open {p} and post from there. Caption copied.',shImgDl:'Download image',shImgSave:'Image saved to your downloads',shBack:'Back to share',shEmail:'Email',shCopyLink:'Copy link',shTip:'Web sharing carries text and a link only. Download the image first and attach it when you post.',shMob:'On a phone, “Share…” sends the image itself to Instagram, TikTok, WhatsApp and more.',shPaste:'Caption copied. Paste it into your post.',shIG:'Image saved and caption copied. Open {p} and post it from your gallery.',shLinkOk:'Link copied.',shPopup:'The pop-up was blocked. Allow pop-ups and try again.',shA:'I asked: “{q}” It landed on {p} ({g}).',shB:'A traditional Chinese hand-counting framework, for slowing down and reflecting.',shRT:'I asked a traditional Chinese counting board: “{q}” It landed on {p}',shTags:['XiaoLiuRen','ChineseCulture','LunarCalendar'],toRes:'Show result',toSteps:'Show steps',sub:'Day → hour → six stops → four labels, then the card that fits your question',k1:'Casts',k2:'Steps',k3:'Labels',k4:'Card',k5:'Log',
mot:'Motion',full:'Full',calm:'Calm',still:'Still',tipFull:'All motion',tipCalm:'Less background motion',tipStill:'No background motion; the walkthrough finishes instantly (press P)',skip:'Skip to result',
h1:'1. How to count',mDay:'Lunar day + hour',mNum:'One number + hour',
noteDay:'We’ll work out the lunar date and hour for you — or you can pick a number yourself.',noteNum:'Just give one number. We split it into groups of 6 and use what’s left (if nothing is left, use 6), then count the day and hour from that.',
h2:'2. Pick what you want to look at',none:'None of these, look at me',cast:'Cast the board',rnd:'Random pick',
ask:'Question: {t} ({s})',askSelf:'Question: look at me.',askNone:'Nothing picked yet. It will be read as “look at me”.',
box1:'Step-by-step log',lgf:'{n} lines',box2:'Board: each stop · who is there · what sits above',pnWait:'waiting',pnDone:'Pink marks you; white marks the card for this question',tblHint:'After you cast, each of the six stops gets a time label, a role, a tone and something sitting above it.',
th:['Stop','Time','Who is there','Tone','Above'],box3:'Self-check',passed:'{n} / 5 passed',
read:'This reading',rwait:'waiting for a cast',rcount:'working…',rdone:'done',rl1:'What this turns on',rl2a:'How this seat reads',rl2b:'How this seat reads',rl3:'Give & take',rl4:'Next step',rinit:'Pick a day, an hour and a topic, then cast the board.',
ref:'Your stop: {s}\n{z} · {sh} · above: {st}',
foot:'',
st:['Count the day','Count the hour','Place the time labels','Who is where','Add the tones','Place what sits above','Pick the card, read the signs'],
sr:['Start at the first stop and move forward by your day number (or the number left over after dividing by 6). Keep circling the six stops until you land.','From that landing stop, move forward again by your hour number. Where you land is your own stop — the starting point, not the answer.','Put your hour label on your own stop, then go around the six stops, leaving one empty gap between each label.','Your hour has an energy. Compare it with each stop’s energy to see what kind of person or thing sits there.','Each time label also carries a tone that colours the matter.','Starting from the day’s landing stop (not yours), lay out the five energies in order — wood, fire, earth, metal, water, then empty.','Find the card that fits your question, see which stop it sits on, then read how what is around it treats it — helps it, holds it back, drains it, matches it, or leaves it alone?'],
lt:['Input','Count 1','Count 2','Lay out','Roles','Tones','Above','Card','Stop','Signs','Next','Done'],
li0:'{i}. For one question you count just twice.',liDay:'Lunar day {d}, hour of {h}',liNum:'Number {n} ÷ 6, remainder {r}{z}, hour of {h}',liZ:' (0 counts as 6)',
li1:'Count {x} from the first stop → {p} (that’s the day’s stop; the energies start here)',x1d:'day {d}',x1n:'remainder {r}',
li2:'Count the hour {h} from {p0} → {p1} (that’s your own stop, the starting point — not the answer)',
li3:'The hour lands on {p}. The labels go around in order, one stop apart: {l}',li4:'Your hour’s energy is {e} — that’s “you”. Roles around it: {l}',li5:'Each time label carries a fixed tone: {l}',li6:'Energies are laid out from the day’s stop, {p}: {l}',li11:'The board is ready. Your landing stop is only where you stand; the reading comes from the stop the card sits on.',
head:'This question comes down to “{c}”, which lands on the {p} stop.',two:'(It shows up in two stops. Read the one closer to yours in counting order first; the other is {p}.)',absent:'“{c}” isn’t on this board, so there’s no clear foothold here right now. Start with your own stop, {p}.',
plus:'Also keep an eye on your own energy and mood — don’t run yourself down.',dirs:'If you want a direction, look toward the {d} side first (sources differ a little; take it only as a rough guide).',
pal:['Peace','Drift','Quick','Clash','Fortune','Blank'],pg:['Calm start','Slow going','Fast move','Tense words','Good turn','Empty'],
zhi:['Zi','Chou','Yin','Mao','Chen','Si','Wu','Wei','Shen','You','Xu','Hai'],
el:{木:'Wood',火:'Fire',土:'Earth',金:'Metal',水:'Water'},star:{木:'Wood',火:'Fire',土:'Earth',金:'Metal',水:'Water',天空:'Void'},
shen:{青龙:'Smooth start',朱雀:'News & talk',勾陈:'Standoff',螣蛇:'Tangled',白虎:'Forceful',玄武:'Hidden'},
qin:{self:['You','You','You'],helper:['People who help you','Helper','helper'],peer:['Peers and partners','Peer','peer'],work:['The work in your hands','Work','work'],money:['Money and things','Money','money'],office:['The side in charge of this','Authority','authority']},
rel:{self:'this stop is you',peer:'same energy as you — evenly matched',helper:'{e} supports you — this helps',work:'you support {e} — this takes energy from you',money:'you get the better of {e} — this works in your favour',office:'{e} gets the better of you — this holds you back'},
cl:{朱雀:'News and talk',玄武:'Hidden things',勾陈:'Standoffs and old matters'},clp:'The Fortune stop (travel, the road)',
tp:[['Money','Money, quotes, accounts','Money and accounts','How do things stand with money and accounts?'],['Work','Jobs, openings, reviews','Work matters','How do things stand with work?'],['News & papers','Replies, notices, paperwork','News and paperwork','Where do replies, notices and paperwork stand?'],['Finding someone','Going to look for them','The search for this person','How does the search for this person stand?'],['Lost item','Where it went','The search for the item','How does the search for the item stand?'],['Partnering','Teaming up, peers','The partnership','How does the partnership stand?'],['Disputes','Standoffs, tangles, process','The standoff and the process','How do the standoff and the process stand?'],['Travel','Does the trip go smoothly','The trip','How does the trip look?'],['Helpers','People who can help','Helpers and mentors','Who can help, and how does it look?']],selfN:'Your own side of things',thisN:'This matter',
PP:['{n} looks calm and settled right now. No need to stir things up; hold what you have.','{n} tends to drag and loop back. Slow is normal here; don’t rush it.','{n} can arrive fast but may not hold steady. If there is an opening, firm it up while it is warm.','Words can clash around {n}. It takes more effort; say things plainly.','{n} moves with people and roads, in an orderly way. It goes fairly smoothly.','This seat is “empty”. {n} is thin on substance, so don’t put all your weight on it; work out what you actually want.'],
SL:{help:'The surroundings are working in your favour here — things come easier. Go with the flow.',press:'The surroundings are working against you here — it takes more effort, so don’t force it head-on.',drain:'This is costing you energy — easy to run down, so keep a slower pace.',same:'You and the situation are evenly matched — neither side has the edge.',hold:'You have the upper hand here — outside pressure matters little, the initiative is yours.',void:'There is nothing solid here, so this plays no part. Hold off on conclusions.'},
SF:{help:'Your own side is in good shape, with strength to draw on.',press:'Your own side is under strain — don’t force it, mind your pace.',drain:'Your own side is burning energy — leave yourself some slack.',same:'Your own side is steady and evenly balanced.',hold:'Your own side has the upper hand — you are in charge, just keep a clear head.',void:'Your own position is unclear right now, so don’t rush to a conclusion.'},
SH:{青龙:'This seat has a smooth, dignified undertone.',朱雀:'This seat leans toward news and talk; there is a lot of verbal activity.',勾陈:'This seat carries some standoff; old matters and loose ends tend to surface.',螣蛇:'This seat blurs real and unreal and tends to loop; verify before you act.',白虎:'This stretch is forceful; keep your wits about you.',玄武:'This seat is murky and some details are hidden; one more question is safer.'},
NX:{help:'Things are flowing your way — lock in the single most important step first.',press:'You are meeting resistance — don’t push head-on; try another time or another way.',drain:'You are burning energy — save your strength and do only the one thing that matters most.',same:'You are on even footing — keep to the plan and move steadily, no need to add more.',hold:'You are in the driver’s seat — do it carefully; the initiative is yours.',void:'Nothing is set here — hold off, look again from another angle, or first work out what you actually want.'},
ST:{help:'helps you',press:'holds you back',drain:'drains you',same:'even match',hold:'you lead',void:'empty'},
dirList:['East','Southeast or South','South or Southwest','West','Northwest or North','North or Northeast'],
fAct:'Cast',fS1:'stop = start + steps − 1',fS3:'one stop apart',fS4:'me',fS5:'time → tone',fS6:'from the day’s stop',fS7:'card',fRead:'above {s} over {z} ({e}): {t}',
day:'Day',me:'You',cLabel:'count',
hours:['Zi 23:00-01:00','Chou 01:00-03:00','Yin 03:00-05:00','Mao 05:00-07:00','Chen 07:00-09:00','Si 09:00-11:00','Wu 11:00-13:00','Wei 13:00-15:00','Shen 15:00-17:00','You 17:00-19:00','Xu 19:00-21:00','Hai 21:00-23:00'],
hourS:['Zi','Chou','Yin','Mao','Chen','Si','Wu','Wei','Shen','You','Xu','Hai'],
days:[],dayOpt:'Lunar day {d}',
ck:[['Day 5 of month 3, Chen hour'],['Character with 3 strokes, Chen'],['Character with 16 strokes, You'],['Number 98, Chen']],ck5:'Month 9, day 3, Yin hour: counting twice lands on Fortune, three times on Peace. One extra count shifts the whole board.',
aria:'Six-stop walkthrough: a light counts the day and hour, then the time labels, roles, tones and upper layer are added'
}};
for(var q=1;q<=30;q++)D.en.days.push(String(q));
var L=function(){return D[lang]};
function L(){return D[lang]}
function F(s,o){return s.replace(/\{(\w+)\}/g,function(m,k){return o[k]===undefined?m:o[k]})}
var PN=function(i){return L().pal[i]},PG=function(i){return L().pg[i]};
var EL=['木','火','土','金','水'];
var TC=['qin:money','qin:office','shen:朱雀','shen:朱雀','shen:玄武','qin:peer','shen:勾陈','pal:4','qin:helper'],TDIR=[0,0,0,1,1,0,0,0,0];
function cardShort(c){var t=c.split(':');return t[0]==='qin'?L().qin[t[1]][1]:(t[0]==='shen'?L().shen[t[1]]:PN(4))}
function cardLabel(c){var t=c.split(':');return t[0]==='qin'?L().qin[t[1]][0]:(t[0]==='shen'?L().cl[t[1]]:L().clp)}
function compose(r){
 var res=r.res,T=r.T,l=L(),cs=T.card,hits=J.findCard(res,cs),found=hits.length>0,p=found?hits[0]:res.selfP,c=res.pan[p],self=res.pan[res.selfP],label=cardLabel(cs),head,more='';
 if(found){head=F(l.head,{c:label,p:PN(p)});if(hits.length>1)more=' '+F(l.two,{p:PN(hits[1])})}else head=F(l.absent,{c:label,p:PN(p)});
 var noun=found?T.noun[lang]:l.thisN;
 var dir=(T.dir&&found)?' '+F(l.dirs,{d:l.dirList[p]}):'';
 var plus=(self.state==='press'||self.state==='drain')?' '+l.plus:'';
 var seat=F(l.PP[p],{n:noun})+' '+l.SH[c.shen];
 return {p:p,found:found,c:c,cols:[head+more,seat,l.SL[c.state]+' '+l.SF[self.state],l.NX[c.state]+plus+dir]};
}
return {L:L(),compose:compose}};

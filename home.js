/* ===== settings: put your email here to show the copy / open mail buttons ===== */
const EMAIL = '';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* typed roles */
const roles=['full-stack developer in progress','embedded systems tinkerer','web developer','photographer'];
let ri=0,ci=0,del=false;const te=$('#typed');
(function t(){const w=roles[ri];te.textContent=w.slice(0,ci);
 if(!del&&ci<w.length){ci++;setTimeout(t,70)}else if(!del){del=true;setTimeout(t,1500)}
 else if(ci>0){ci--;setTimeout(t,35)}else{del=false;ri=(ri+1)%roles.length;setTimeout(t,300)}})();

/* progress + active nav */
const secs=['top','projects','photography','experience','stack','services','github','contact'];
addEventListener('scroll',()=>{
 const h=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(scrollY/h*100)+'%';
 let cur='top';secs.forEach(id=>{const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<150)cur=id});
 $$('.side [data-spy]').forEach(a=>a.classList.toggle('on',a.dataset.spy===cur));
},{passive:true});

/* reveal + counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('show');
 e.target.querySelectorAll('[data-count]').forEach(el=>{const n=+el.dataset.count;let i=0;const s=setInterval(()=>{i++;el.textContent=i+(el.dataset.plus&&i===n?'+':'');if(i>=n)clearInterval(s)},110)});
 io.unobserve(e.target)}),{threshold:.12});
$$('.rv').forEach(e=>io.observe(e));

/* gallery */
const gal=$('#gal');
for(let i=1;i<=8;i++){const d=document.createElement('div');d.className='ph';d.innerHTML=`<img src="photos/photo${i}.jpg" alt="Photo ${i}" loading="lazy">`;
 d.querySelector('img').onerror=()=>d.classList.add('missing');
 d.onclick=()=>{if(d.classList.contains('missing'))return;$('#lbImg').src=d.querySelector('img').src;open_('lb')};gal.appendChild(d)}

/* overlays */
const open_=id=>$('#'+id).classList.add('open'), close_=()=>$$('.ov').forEach(o=>o.classList.remove('open'));
$$('.ov').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)close_()}));
$$('.proj').forEach(p=>p.onclick=()=>{$('#pmT').textContent=p.dataset.t;$('#pmD').textContent=p.dataset.d;open_('pm')});

/* command menu */
const cmds=[['Home','top','#top'],['Projects','section','#projects'],['Photography','section','#photography'],['Experience','section','#experience'],['Stack','section','#stack'],['Services page','page','services.html'],['GitHub','section','#github'],['Contact / say hello','section','#contact'],['Download resume','file','resume-macasieb.pdf'],['Open Instagram','link','https://instagram.com/simplyjeyms_'],['Typing test (quick)','action','type'],['Full typing test page','page','typing.html']];
let sel=0,shown=cmds;
function renderCmd(){const q=$('#cmdInput').value.toLowerCase().trim();shown=cmds.filter(c=>c[0].toLowerCase().includes(q)||c[1].includes(q)||(q==='hire'&&c[0].includes('resume')));sel=0;
 $('#cmdList').innerHTML=shown.length?shown.map((c,i)=>`<li class="${i===0?'sel':''}" data-i="${i}">${c[0]}<small>${c[1]}</small></li>`).join(''):'<div class="none">No results. Try another word.</div>';
 $$('#cmdList li').forEach(li=>li.onclick=()=>run(shown[+li.dataset.i]))}
function run(c){if(!c)return;close_();if(c[1]==='action'){window.openTypingTest();return}
 if(c[1]==='link'){open(c[2],'_blank','noopener');return}
 if(c[1]==='file'){const a=document.createElement('a');a.href=c[2];a.download=c[2];a.click();return}
 location.href=c[2]}
function openCmd(){close_();open_('cmd');$('#cmdInput').value='';renderCmd();setTimeout(()=>$('#cmdInput').focus(),50)}
$('#cmdInput').addEventListener('input',renderCmd);
$('#cmdInput').addEventListener('keydown',e=>{const n=shown.length;if(!n)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+n)%n;$$('#cmdList li').forEach((l,i)=>l.classList.toggle('sel',i===sel))}
 if(e.key==='Enter')run(shown[sel])});
$('#openCmd').onclick=openCmd;

addEventListener('keydown',e=>{
 if((e.altKey||e.metaKey||e.ctrlKey)&&e.code==='KeyK'){e.preventDefault();openCmd()}
 else if(e.key==='Escape')close_()});

/* toast */
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}

/* email (only if you set EMAIL above) */
if(EMAIL){$('#mail').style.display='flex';$('#mailText').textContent=EMAIL;$('#openMail').href='mailto:'+EMAIL;
 $('#copyMail').onclick=()=>navigator.clipboard.writeText(EMAIL).then(()=>toast('Email copied'))}

/* github repos */
fetch('https://api.github.com/users/macasiebjuliana/repos?sort=updated&per_page=5').then(r=>r.ok?r.json():Promise.reject()).then(rs=>{
 const box=$('#repos');if(!rs.length){box.innerHTML='<div class="repo"><span>No public repositories yet.</span></div>';return}
 box.innerHTML=rs.map(r=>`<a class="repo" href="${r.html_url}" target="_blank" rel="noopener noreferrer"><div><b>${r.name}</b><br><span>${(r.description||'No description').replace(/</g,'&lt;')}</span></div><span class="m">${r.language||''}</span></a>`).join('')
}).catch(()=>{$('#repos').innerHTML='<a class="repo" href="https://github.com/macasiebjuliana" target="_blank" rel="noopener noreferrer"><div><b>See my repositories on GitHub</b><br><span>github.com/macasiebjuliana</span></div></a>'});
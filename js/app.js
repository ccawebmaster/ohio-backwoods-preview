/* Page behavior. Loads last; uses data.js, map.js and posters.js. */
{
/* ---------- saved things ---------- */
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('obw3-'+k));localStorage.setItem('obw3-'+k,JSON.stringify(v));}catch{return null;}};
const EV=[['International Mountain Day','2026-12-11','calendar/374972'],['National Day of the Horse','2026-12-13','calendar/374973'],['First Day Hike','2027-01-01','calendar/374975'],['The Fish Her Ladies Classic','2027-06-27','calendar/374974']].map(([n,d,u],i)=>({id:'ev'+i,n,d,u:OB+'sd/'+u+'/_PARENT/layout_details/false'}));
let saved=new Set(Array.isArray(store('saved'))?store('saved'):[]);
const HS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11.500-8.500 11.500z"/></svg>';
const heart=(id,n)=>`<button class="heart" data-heart="${id}" aria-pressed="${saved.has(id)}" aria-label="Save ${esc(n)}">${HS}</button>`;
const marks=()=>{all('[data-heart]').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.heart)));const t='Saved'+(saved.size?' ('+saved.size+')':'');$('savedTop').textContent=t;$('savedTab').textContent=t;$('savedSide').textContent=t;};
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,2200);};

/* ---------- seasons ---------- */
const SEA={
 Winter:['Good this winter','Icy falls, quiet gorges and long nights for stargazing.',{cedar:'Ice builds along the falls after a run of cold days.',conkle:'With the leaves down, you can see the full height of the walls.',punder:'Still water and big skies, with a sledding hill when it snows.',stars:'Red lights protect your night vision while the stars come out.'}],
 Spring:['Good in spring','Full waterfalls, returning birds and fresh green in the gorges.',{ash:'Spring rain feeds the waterfall over the cave.',bryan:'The gorge turns green and the river runs fast.',magee:'Warblers rest here every May before crossing Lake Erie.',deer:'Quiet trails and open skies before the summer crowds.'}],
 Summer:['Good in summer','Cool water, shady banks and a day on the island.',{grooves:'See the glacial grooves, then bike the island and swim.',hope:'Paddle calm water with green hills all around.',littlemiami:'Warm, shallow and shaded. A great first float.',darby:'Slow summer water, good for a float or a fishing rod.'}],
 Fall:['Good in fall','Copper hills, crisp air and the best hiking weather Ohio gets.',{mohican:'The gorge overlook glows at peak color.',oldman:'Leaves gather under the stone bridge in the gorge.',brandy:'Low autumn sun lights up the falls.',towpath:'An easy, flat ride through falling leaves.'}]
};
let season=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Fall','Fall','Fall','Winter'][new Date().getMonth()];
const seasons=()=>{const[h,p,ids]=SEA[season];$('seasonH').textContent=h;$('seasonP').textContent=p;
 $('seasons').innerHTML=Object.keys(SEA).map(s=>`<button data-season="${s}" aria-pressed="${s===season}">${s}</button>`).join('');
 $('posters').innerHTML=Object.keys(ids).map(by).map(p=>`<article class="poster">${pic(p)}<button class="open" data-open="${p.id}"><b>${p.n}</b><span>${p.t}</span></button>${heart(p.id,p.n)}<p class="why">${ids[p.id]}</p></article>`).join('');};

/* ---------- search ---------- */
const st={where:'',act:'',dist:'',type:'all',flags:new Set()};let full=false;
const opts=ACTS.map(a=>`<option value="${esc(a)}">${esc(label(a))}</option>`).join('');
['hAct','act'].forEach(i=>$(i).innerHTML='<option value="">Any activity</option>'+opts);
$('bAct').innerHTML=opts;$('bAct').value='Kayaking';
['hDist','dist'].forEach(i=>$(i).innerHTML='<option value="">Any distance</option>'+[15,25,50,100,150].map(n=>`<option value="${n}">${n} miles</option>`).join(''));
$('towns').innerHTML=Object.keys(TOWN).map(t=>`<option value="${t}">`).join('');
const hit=(p,a)=>!a||p.a.includes(a)||a==='Biking'&&p.a.some(x=>/Biking/.test(x));
// Only include activity details documented for a specific route or campsite.
const activityFilters = {
 Hiking: [
  ['Easy trail', ['ash']], ['Moderate trail', ['oldman','cedar']],
  ['1 mile or less', ['ash','oldman','cedar']], ['Paved trail', ['ash']]
 ],
 Kayaking: [['Public boat ramp', ['deer']], ['On-site kayak rentals', ['deer']]],
 Camping: [
  ['Tent sites', ['mohican']], ['RV hookups', ['deer','mohican']],
  ['Electric sites', ['deer','mohican']], ['Pets at campsite', ['deer','mohican']]
 ]
};
let filterActivity = '';
const selectedDetails = new Set();
const search=q=>{const o=find(q.where);return{o,rows:P.filter(p=>(q.type==='all'||(q.type==='gear')===!!p.gear)&&hit(p,q.act)&&(q!==st||[...selectedDetails].every(i=>activityFilters[q.act][i][1].includes(p.id)))&&[...q.flags].every(f=>p.f.includes(f))).map(p=>({p,d:o?miles(o.c,p.c):null})).filter(r=>!o||!q.dist||r.d<=+q.dist).sort((a,b)=>o?a.d-b.d:0)};};
const mi=d=>d<1?'under a mile':Math.round(d)+(Math.round(d)===1?' mile':' miles');
const render=()=>{
 $('where').value=$('hWhere').value=st.where;$('act').value=$('hAct').value=st.act;$('dist').value=$('hDist').value=st.dist;
 if(filterActivity !== st.act){selectedDetails.clear();filterActivity=st.act;}
 const details = activityFilters[st.act] || [];
 $('activityFilters').hidden = !details.length;
 $('activityFilters').innerHTML = details.length ? '<strong>'+esc(label(st.act))+' details</strong><div class="toggles">'+details.map(([name],i)=>'<button data-detail="'+i+'" aria-pressed="'+selectedDetails.has(i)+'">'+name+'</button>').join('')+'</div>' : '';
 const bad=st.where&&find(st.where)===undefined,{o,rows}=bad?{o:null,rows:[]}:search(st);
 $('toggles').innerHTML=[['all','Everything'],['place','Places to go'],['gear','Gear and stays']].map(([k,n])=>`<button data-type="${k}" aria-pressed="${st.type===k}">${n}</button>`).join('')+['free','dog','step','disc'].map(f=>`<button data-flag="${f}" aria-pressed="${st.flags.has(f)}">${FLAG[f]}</button>`).join('')+(st.where||st.act||st.dist||st.flags.size||st.type!=='all'?'<button class="clear" data-do="clear">Clear all</button>':'');
 $('count').textContent=bad?'We can’t find that spot':`${rows.length} ${rows.length===1?'match':'matches'}${st.act?' for '+label(st.act).toLowerCase():''}${o?(st.dist?` within ${st.dist} miles of `:' near ')+o.n:''}`;
 $('list').innerHTML=rows.slice(0,full?99:7).map(({p,d},i)=>`<article class="card" data-card="${p.id}">${pic(p)}<div class="in"><h3><button data-open="${p.id}">${i+1}. ${p.n}</button></h3><p class="where">${p.t}${d===null?'':', '+mi(d)+' away'}${p.gear?' (sample)':''}</p><p class="say">${p.s}</p><ul class="tags">${p.f.map(f=>`<li>${FLAG[f]}</li>`).join('')}</ul></div>${heart(p.id,p.n)}</article>`).join('')||`<div class="none"><h3>${bad?'Try an Ohio ZIP code or a nearby city':'Nothing in the sample listings yet'}</h3><p class="lead">${bad?'For example 43113, Athens or Cleveland.':'The finished site would search the full directory. Try a wider distance or fewer filters.'}</p><button class="btn dark" data-do="${!bad&&st.dist&&st.dist<150?'wider':'clear'}">${!bad&&st.dist&&st.dist<150?'Search 150 miles':'Start over'}</button></div>`;
 if(rows.length>7&&!full)$('list').insertAdjacentHTML('beforeend',`<button class="btn line" data-do="full">Show all ${rows.length}</button>`);
 drawMap(o,rows);
};
const drawMap=(o,rows)=>{
 const W=620,H=660,rad=o&&st.dist?+st.dist:0,la=rad/69*1.12,lo=la/COS,zoom=rad&&rad<=50;
 const b=zoom?[o.c[0]-la,o.c[1]-lo,o.c[0]+la,o.c[1]+lo]:[38.3,-84.98,42.12,-80.36],m=base(W,H,b,'m');let over='';
 if(o){const[x,y]=m.xy(o.c);if(rad)over+=`<circle cx="${x}" cy="${y}" r="${rad/69*m.s}" fill="#f2602a" fill-opacity=".1" stroke="#f2602a" stroke-width="3" stroke-dasharray="9 7"/>`;over+=`<circle cx="${x}" cy="${y}" r="9" fill="#f2602a" stroke="#fff" stroke-width="3"/>`;}
 const pts=spread(rows.map((r,i)=>{const[x,y]=m.xy(r.p.c);return{x,y,x0:x,y0:y,p:r.p,i};}),W,H,35);
 $('map').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of Ohio with ${rows.length} places">${m.svg}${over}${m.names}${pts.map(q=>Math.hypot(q.x-q.x0,q.y-q.y0)>12?`<path d="M${q.x0} ${q.y0}L${q.x} ${q.y}" stroke="#0b3b36" stroke-width="1.500"/><circle cx="${q.x0}" cy="${q.y0}" r="2.500" fill="#0b3b36"/>`:'').join('')}</svg>`+pts.map(q=>`<button class="pin${q.p.gear?' gear':''}" data-open="${q.p.id}" data-pin="${q.p.id}" style="left:${q.x/W*100}%;top:${q.y/H*100}%" aria-label="${q.p.n}" title="${q.p.n}">${q.i+1}</button>`).join('');
};
const go=id=>$(id).scrollIntoView();
const run=(w,a,d)=>{selectedDetails.clear();Object.assign(st,{where:w,act:a,dist:d,type:'all'});st.flags.clear();render();go('explore');};

/* ---------- planner ---------- */
const PRE={'Paddle the Darby':['g1','darby','deer'],'Hocking Hills classics':['ash','oldman','stars'],'Lake Erie island day':['g6','grooves'],'Towpath and falls':['g4','towpath','brandy']};
const HOME={'Lake Erie island day':'Sandusky','Towpath and falls':'Cleveland'};
let plan=(Array.isArray(store('plan'))?store('plan'):PRE['Hocking Hills classics']).filter(by),home=TOWN[store('home')]?store('home'):'Columbus';
const clock=m=>{m=Math.round(m/5)*5;const h=Math.floor(m/60)%24;return(h%12||12)+':'+String(m%60).padStart(2,'0')+(h<12?' am':' pm');};
const drive=(a,b)=>{const d=miles(a,b)*1.25,f=(a===by('grooves').c)!==(b===by('grooves').c);return{d,f:f?' drive and ferry':' drive',m:Math.max(5,d/45*60)+(f?45:0)};};
const sched=()=>{let at=540;if(plan.includes('stars')){let q=TOWN[home],need=0;for(const id of plan){if(id==='stars')break;need+=drive(q,by(id).c).m+by(id).stay;q=by(id).c;}at=Math.max(480,Math.min(690,1035-need));}let pos=TOWN[home],tot=0,car=0;const rows=plan.map(id=>{const p=by(id),v=drive(pos,p.c);if(id==='stars'&&at+v.m<1080)at=1080-v.m;at+=v.m;tot+=v.d;car+=v.m;pos=p.c;const r={p,v,at};at+=p.stay;return r;}),b=drive(pos,TOWN[home]);return{rows,end:at+b.m,tot:tot+b.d,car:car+b.m,b};};
const dur=m=>{m=Math.round(m/5)*5;return m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'');};
const renderPlan=()=>{store('plan',plan);store('home',home);const s=sched();
 $('presets').innerHTML='<button data-do="outing">Saturday Paddle</button>'+Object.keys(PRE).map(k=>`<button data-pre="${k}">${k}</button>`).join('');
 $('stops').innerHTML=plan.length?s.rows.map(({p,v,at},i)=>`<li class="stop"><time>${clock(at)}</time>${pic(p)}<div class="what"><h3><button data-open="${p.id}">${p.n}</button></h3><p>${dur(v.m)}${v.f}, stay about ${dur(p.stay)}</p></div><div class="acts"><button data-up="${i}" ${i?'':'disabled'} aria-label="Move ${p.n} earlier">↑</button><button data-cut="${i}" aria-label="Remove ${p.n}">×</button></div></li>`).join('')+`<li class="stop end"><time>${clock(s.end)}</time><div class="what"><p>Back in ${home} after ${dur(s.b.m)}${s.b.f.replace(' drive',' of driving').replace('and ferry','and the ferry')}</p></div></li>`:`<li class="stop end" style="grid-template-columns:1fr"><div class="what"><h3>Your day is wide open</h3><p>Choose a ready-made day above, or open any place and add it.</p></div></li>`;
 const cs=[TOWN[home],...plan.map(id=>by(id).c)],la=cs.map(c=>c[0]),lo=cs.map(c=>c[1]),W=620,H=520,pad=.13;
 let b=[Math.min(...la)-pad,Math.min(...lo)-pad*1.5,Math.max(...la)+pad,Math.max(...lo)+pad*1.5];if(!plan.length)b=[38.3,-84.98,42.12,-80.36];
 const m=base(W,H,b,'r'),h=m.xy(TOWN[home]),pts=spread(plan.map((id,i)=>{const[x,y]=m.xy(by(id).c);return{x,y,i,p:by(id)};}),W,H,40);
 const way=[h,...pts.map(p=>[p.x,p.y])],path=way.concat([h]).map((q,i,A)=>{if(!i)return'M'+q;const a=A[i-1],mx=(a[0]+q[0])/2+(q[1]-a[1])*.14,my=(a[1]+q[1])/2-(q[0]-a[0])*.14;return`Q${mx} ${my} ${q}`;}).join('');
 $('route').innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Route for your day">${m.svg}${m.names}${plan.length?`<path d="${path}" fill="none" stroke="#fff" stroke-width="9"/><path d="${path}" fill="none" stroke="#f2602a" stroke-width="5" stroke-linecap="round"/>`:''}<circle cx="${h[0]}" cy="${h[1]}" r="10" fill="#f2602a" stroke="#fff" stroke-width="4"/>${pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="18" fill="#0b3b36" stroke="#fff" stroke-width="3"/><text x="${p.x}" y="${p.y+6}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" style="stroke:none">${p.i+1}</text>`).join('')}</svg>`;
 $('sum').innerHTML=plan.length?`<div><dt>Stops</dt><dd>${plan.length}</dd></div><div><dt>Driving, estimated</dt><dd>${Math.round(s.tot)} miles</dd></div><div><dt>Time in the car</dt><dd>${dur(s.car)}</dd></div><button class="btn" data-do="copy">Copy this plan</button>`:'';
};
const add=id=>{if(plan.includes(id))return toast('Already in your day');if(plan.length>=5)return toast('Five stops is a full day');plan.at(-1)==='stars'?plan.splice(-1,0,id):plan.push(id);renderPlan();toast(by(id).n+' added to your day');};

/* ---------- side sheet ---------- */
const sheet=$('sheet'),X='<button class="x" data-do="x" aria-label="Close">×</button>';
const mini=(p,d)=>`<button data-open="${p.id}">${pic(p)}<span><b>${p.n}</b><small>${p.t}${p.gear?' (sample)':''}</small></span><small>${d==null?'':mi(d)}</small></button>`;
const show=h=>{sheet.innerHTML=h;if(!sheet.open)sheet.showModal();sheet.scrollTop=0;};
const nearby=(p,g)=>P.filter(q=>q!==p&&!!q.gear===g).map(q=>[q,miles(p.c,q.c)]).filter(q=>q[1]<45).sort((a,b)=>(b[0].a.some(x=>p.a.includes(x))-a[0].a.some(x=>p.a.includes(x)))||a[1]-b[1]).slice(0,3);
const open=id=>{const p=by(id),o=find(st.where),g=nearby(p,!p.gear),h=nearby(p,!!p.gear);
 show(`${X}<div class="pic">${photo(p,true)}${photoContext(p)}</div><div class="body"><h2 id="sheetH">${p.n}</h2><p class="where">${p.t}, Ohio${o?', '+mi(miles(o.c,p.c))+' from '+o.n:''}</p><p>${p.s}</p><dl class="facts"><div><dt>Good for</dt><dd>${p.a.slice(0,3).map(label).join(', ')}</dd></div><div><dt>${p.gear?'Offers':'Allow'}</dt><dd>${p.gear?p.tip:'About '+dur(p.stay)}</dd></div>${p.f.length?`<div><dt>Good to know</dt><dd>${p.f.map(f=>FLAG[f]).join(', ')}</dd></div>`:''}${p.gear?'':`<div><dt>Local tip</dt><dd>${p.tip}</dd></div>`}</dl>
 <div class="go"><button class="btn" data-add="${p.id}">Add to my day</button>${p.gear?'':`<a class="btn line" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.n.replace('’',"'")+', '+p.t+', Ohio')}">Directions</a>`}</div>
 ${p.id==='deer'?deerListing():trailDetails(p.id)}
 ${g.length&&p.id!=='deer'?`<h3 style="margin-top:30px">${p.gear?'Where to go with it':'Get your gear nearby'}</h3><div class="near">${g.map(q=>mini(...q)).join('')}</div>`:''}${h.length?`<h3>${p.gear?'More gear and stays':'While you’re out there'}</h3><div class="near">${h.map(q=>mini(...q)).join('')}</div>`:''}<p class="note">${p.gear?'Sample listing. A member’s own photos, links and reviews would appear here.':'Public park shown as an example. Confirm hours, fees and conditions before you go.'}</p></div>`);
 if(id==='deer'){
  const directions=sheet.querySelector('[data-add]').parentElement.querySelector('a');
  directions.href=lodgeDirections;
  directions.textContent='Lodge directions';
  directions.dataset.referral='directions';
 }
 const hb=document.createElement('div');hb.innerHTML=heart(p.id,p.n);hb.firstChild.style.right='68px';hb.firstChild.style.top='14px';sheet.querySelector('.pic').append(hb.firstChild);};
const showSaved=()=>{const a=[...saved].map(by).filter(Boolean),e=EV.filter(v=>saved.has(v.id));show(`${X}<div class="body" style="padding-top:70px"><h2 id="sheetH">Saved</h2>${saved.has('saturday-paddle')?'<button class="saved-outing" data-do="outing"><b>Saturday Paddle</b><span>Deer Creek Lodge rentals · Deer Creek Lake launch →</span></button>':''}<p class="lead">${a.length+e.length||saved.has('saturday-paddle')?'Kept on this device. With an account, they’d follow you to your phone.':'Tap a heart on any place or event and it will wait for you here.'}</p>${a.length?`<div class="near" style="margin-top:22px">${a.map(p=>mini(p)).join('')}</div>`:''}${e.map(v=>`<p style="padding:8px 0"><a href="${v.u}" target="_blank" rel="noopener"><b>${v.n}</b></a>, ${v.d}</p>`).join('')}</div>`);};
const login=()=>show(`${X}<div class="body" style="padding-top:70px"><h2 id="sheetH">Member login</h2><p class="lead">Members keep using the account they already have. Update a listing, renew, post an event or a job.</p><div class="go"><a class="btn" href="${OB}sp/profile" target="_blank" rel="noopener">Open the member portal</a></div><p class="note" style="margin-top:22px">Opens the current Ohio Backwoods portal.</p></div>`);

/* ---------- Deer Creek outing ---------- */
const lodgeSite = 'https://www.deercreekparklodge.com/things-to-do/marina';
const parkSite = 'https://ohiodnr.gov/go-and-do/plan-a-visit/find-a-property/';
const lodgeDirections = 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Deer Creek State Park Lodge, 22300 State Park Road 20, Mount Sterling, OH 43143');
const referralNames = {website:'Rental site clicks', directions:'Directions opened', phone:'Call taps'};

function renderReferrals(){
 const counts=store('deer-referrals')||{};
 $('referralCounts').innerHTML=Object.entries(referralNames).map(([key,name])=>
  `<div><dt>${name}</dt><dd>${Number(counts[key])||0}</dd></div>`).join('');
}

function recordReferral(key){
 if(!Object.hasOwn(referralNames,key))return;
 const counts=store('deer-referrals')||{};
 counts[key]=(Number(counts[key])||0)+1;
 store('deer-referrals',counts);
 renderReferrals();
}

function rentalStop(){
 return `<div class="outing-stop"><h4>Pick up a kayak at Deer Creek Lodge</h4>
  <p>22300 State Park Road 20, Mount Sterling, OH 43143</p>
  <p>The lodge lists single kayaks at $15 per hour on weekdays and $20 on weekends, with a $75 refundable deposit. Call ahead for availability and launch assistance.</p>
  <div class="outing-links"><a data-referral="website" href="${lodgeSite}" target="_blank" rel="noopener">Rental rates and hours ↗</a>
  <a data-referral="directions" href="${lodgeDirections}" target="_blank" rel="noopener">Lodge directions ↗</a>
  <a data-referral="phone" href="tel:+17408692020">Call the lodge</a></div>
  <p class="note">The lodge has accessible parking. Call about the lawn route and getting into a kayak.
  <a href="https://www.deercreekparklodge.com/accessibility" target="_blank" rel="noopener">Lodge accessibility ↗</a></p></div>`;
}

function launchStop(){
 return `<div class="outing-stop"><h4>Launch onto Deer Creek Lake</h4>
  <p>Walk to the back lawn of the lodge with your rental. Bringing your own boat? The state park also has two public launch ramps.</p>
  <a href="${parkSite}deer-creek-state-park" target="_blank" rel="noopener">Park map and visitor information ↗</a></div>`;
}

function deerListing(){
 return `<section class="paddle-guide"><p class="activity-kicker">Kayaking at Deer Creek</p>
  <h3>From the lodge to the lake</h3>${rentalStop()}${launchStop()}
  <button class="btn dark" data-do="saveOuting">${saved.has('saturday-paddle')?'Open saved outing':'Save both stops to a plan'}</button></section>
  <p class="note">Staying overnight? Electric and full-hookup sites allow pets. Water service changes off-season.
  <a href="${parkSite}deer-creek-state-park-campground" target="_blank" rel="noopener">Campground details</a></p>`;
}

function trailDetails(id){
 const trails={ash:'The paved Ash Cave Gorge Trail is an easy quarter mile. The rim trail is a separate, moderate route.',oldman:'The park rates the one-mile Old Man’s Cave trail as moderate.',cedar:'The one-mile Cedar Falls trail is rated moderate.'};
 if(id==='mohican')return `<p class="note"><a href="${parkSite}mohican-state-park-campground" target="_blank" rel="noopener">Check tent sites and campground details ↗</a></p>`;
 return trails[id]?`<p class="outing-stop">${trails[id]} <a href="${parkSite}hocking-hills-state-park" target="_blank" rel="noopener">Official trail guide ↗</a></p>`:'';
}

function saveOuting(){
 saved.add('saturday-paddle');store('saved',[...saved]);marks();showOuting();
}

function showOuting(){
 const kept=saved.has('saturday-paddle');
 show(`${X}<div class="body outing-body"><p class="activity-kicker">Circleville · Kayaking · 2 stops</p>
  <h2 id="sheetH">Saturday Paddle</h2><p class="lead">A day on Deer Creek Lake, starting from ZIP 43113.</p>
  <ol class="outing-stops"><li>${rentalStop()}</li><li>${launchStop()}</li></ol>
  <div class="go"><button class="btn dark" data-do="shareOuting">Share plan</button>
  ${kept?'<button class="btn line" data-do="saved">View saved outings</button>':'<button class="btn line" data-do="saveOuting">Save both stops</button>'}</div>
  <div id="outingShare" class="outing-share" hidden></div>
  ${kept?'<button class="outing-remove" data-do="removeOuting">Remove from saved</button>':''}</div>`);
}

async function shareOuting(){
 const url='https://ccawebmaster.github.io/ohio-backwoods-preview/#saturday-paddle';
 const panel=$('outingShare');
 panel.hidden=false;
 panel.innerHTML=`<label>Link to both stops<input type="url" readonly value="${url}"></label>
  <a href="mailto:?subject=Saturday%20Paddle%20at%20Deer%20Creek&amp;body=${encodeURIComponent(url)}">Open an email draft</a>
  <span role="status"></span>`;
 try{await navigator.clipboard.writeText(url);panel.querySelector('[role=status]').textContent='Link copied.';}
 catch{const field=panel.querySelector('input');field.focus();field.select();}
}

/* ---------- business preview ---------- */
let tier='enhanced';
const biz=()=>{const E=tier==='enhanced',n=$('bName').value.trim()||'Your business',t=$('bTown').value.trim()||'Your town',a=label($('bAct').value);
 all('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tier===tier));$('staffL').hidden=!E;
 $('cost').textContent='$'+(E?(+$('staff').value).toLocaleString('en-US'):75);$('apply').textContent=E?'Apply for Enhanced':'Apply for Basic';$('pvT').textContent=(E?'Enhanced':'Basic')+' listing preview';
 $('pv').innerHTML=(E?`<div class="preview-photo"><img src="${photoSrc('darby')}" alt="Example nearby place: Big Darby Creek"><span>Example photo: Big Darby Creek</span></div>`:'')+`<div class="in"><h3>${esc(n)}</h3><p class="where">${esc(t)}, Ohio</p><ul class="tags"><li>${esc(a)}</li>${E?'<li>+ every activity you offer</li>':''}</ul><ul class="has">${[['Name, address and phone',1],[E?'Website and social links':'One website or social link',1],[E?'Listed as a location, supplier or both':'Listed as a location or a supplier',1],['Your own photos',E],['Customer reviews',E],['Unlimited event posts',E],['Job board posts',E]].map(([x,y])=>`<li class="${y?'':'off'}">${x}${y?'':' (Enhanced only)'}</li>`).join('')}</ul></div>`;};

/* ---------- assistant ---------- */
const say=(h,me)=>{const d=document.createElement('div');d.className='m'+(me?' me':'');if(me)d.textContent=h;else d.innerHTML=h;$('log').append(d);$('log').scrollTop=1e6;};
const ALIAS={kayak:'Kayaking',paddle:'Kayaking',canoe:'Canoeing',hike:'Hiking',hiking:'Hiking',walk:'Hiking',waterfall:'Hiking',mountain:'Mountain Biking',bike:'Biking',biking:'Biking',ride:'Biking',camp:'Camping',tent:'Camping',fish:'Fishing',bird:'Birding',star:'Star Gazing',climb:'Climbing',sled:'Sledding',cabin:'Cabin',ski:'Cross Country Skiing'};
const reply=q=>{const l=q.toLowerCase(),a=Object.keys(ALIAS).find(k=>l.includes(k)),z=(l.match(/\b4\d{4}\b/)||[])[0],t=z||Object.keys(TOWN).find(k=>l.includes(k.toLowerCase()))||(l.includes('hocking')?'hocking':''),o=find(t);
 if(/cost|price|plan|member|enhanced|basic|photo|list my|sign up|join/.test(l))return say('Basic is $75 a year: one activity, one link, and your contact details. Enhanced is $250 to $1,000 a year depending on full-time staff, and adds photos, reviews, events, jobs and unlimited activities. <a href="#business">Preview your listing</a>.');
 if(/log ?in|account|password|renew/.test(l))return say(`Your account lives in the <a href="${OB}sp/profile" target="_blank" rel="noopener">member portal</a>. You can sign in there to update your listing or renew.`);
 if(/event|calendar/.test(l))return say('Coming up: '+upcoming().slice(0,3).map(e=>e.n).join(', ')+'. <a href="#events">See the calendar</a>.');
 if(/phone|call|email|contact|human|person/.test(l))return say('You can call 833-642-5937 or email info@OhioBackwoods.org.');
 if(a||o){const r=search({where:t,act:a?ALIAS[a]:'',dist:'',type:'all',flags:new Set(/dog|pet/.test(l)?['dog']:/wheelchair|stroller|accessible/.test(l)?['step']:[])}).rows.slice(0,3);
  if(r.length){say(`Here’s where I’d start${a?' for '+ALIAS[a].toLowerCase():''}${o?' near '+o.n:''}.${o?'':' Tell me a town or ZIP code and I’ll sort by distance.'}`);const d=document.createElement('div');d.className='near';d.innerHTML=r.map(x=>mini(x.p,x.d)).join('');$('log').append(d);$('log').scrollTop=1e6;return;}}
 say('I can help you find a place by activity and town, or explain memberships. Try “kayaking near Circleville”.');};
$('sugg').innerHTML=['Kayaking near Circleville','Where can I take my dog hiking?','What does Enhanced include?','How do I log in?'].map(s=>`<button data-say="${s}">${s}</button>`).join('');
const chat=on=>{$('chat').hidden=!on;if(on){if(!$('log').children.length)say('Hi! Where in Ohio are you headed, and what do you feel like doing?');$('msg').focus();}};
const send=q=>{if(!q.trim())return;say(q,1);reply(q);};

/* ---------- events, stories, activities ---------- */
const day=d=>{const[y,m,n]=d.split('-');return new Date(y,m-1,n);};
const upcoming=()=>{const n=new Date();n.setHours(0,0,0,0);const u=EV.filter(e=>day(e.d)>=n);return u.length?u:EV;};
$('evs').innerHTML=upcoming().map(e=>{const d=day(e.d);return`<div class="ev"><time datetime="${e.d}">${d.getDate()}<small>${d.toLocaleDateString('en-US',{month:'short',year:'numeric'})}</small></time><h3><a href="${e.u}" target="_blank" rel="noopener">${e.n}</a></h3>${heart(e.id,e.n)}</div>`;}).join('');
$('stories').innerHTML=[['Gather ’Round: Building a Campfire That Warms the Soul','The Backwoods Wanderer on why people still end up in a circle around the flames.','595220',document.querySelector('[data-kind=camp] img').src,'Campers beside a tent and campfire'],['Searching For the Past (Rockhounding)','P.L. Pebbler on hunting stones with a father, and the talks that came with it.','601090',photoSrc('grooves'),'Glacial Grooves on Kelleys Island']].map(([t,p,u,src,alt])=>`<article class="story"><div class="art"><img src="${src}" alt="${alt}" loading="lazy"></div><div><h3><a href="${OB}sd/news_article/${u}/_PARENT/layout_details/false" target="_blank" rel="noopener">${t}</a></h3><p>${p}</p></div></article>`).join('');
$('actH').textContent=ACTS.length+' ways to get outside';
const activityNames={water:'On the water',foot:'On foot',wheels:'Wheels, ropes and air',camp:'Camp, watch and winter'};
let activityKind='water';
all('[data-kind-count]').forEach(n=>{const count=GROUP[n.dataset.kindCount].length;n.textContent=count+' '+(count===1?'activity':'activities');});
const renderActivities=()=>{
 const query=$('activity-search').value.trim().toLowerCase();
 const terms=query.length>3&&query.endsWith('e')?[query,query.slice(0,-1)]:[query];
 const matches=query?ACTS.filter(a=>terms.some(t=>label(a).toLowerCase().includes(t)||a.toLowerCase().includes(t))):(activityKind==='all'?ACTS:GROUP[activityKind]);
 all('.activity-category').forEach(b=>b.setAttribute('aria-pressed',String(!query&&b.dataset.kind===activityKind)));
 $('activity-title').textContent=query?'Search results':activityKind==='all'?'All activities':activityNames[activityKind];
 $('activity-meta').textContent=query?`${matches.length} ${matches.length===1?'match':'matches'} across all activities`:activityKind==='all'?`${matches.length} activities, A to Z`:`${matches.length} activities in this category`;
 $('activity-list').innerHTML=matches.length?matches.map(a=>`<li><button type="button" data-act="${esc(a)}">${esc(label(a))}</button></li>`).join(''):'<li class="activity-empty">No matching activity. Try a shorter search or another word.</li>';
 $('activity-all').hidden=!query&&activityKind==='all';
 $('activity-all').innerHTML=query?'Clear search':`View all ${ACTS.length} activities <span aria-hidden="true">→</span>`;
};
renderActivities();
$('logo2').src=$('logo').src;

/* ---------- wiring ---------- */
/* Sidebar: mark the section in view */
const sideLinks=all('.side a:not(.side-brand)');
const sectionSeen=new IntersectionObserver(entries=>entries.forEach(e=>{
 const link=sideLinks.find(a=>a.hash==='#'+e.target.id);
 if(e.isIntersecting)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
}),{rootMargin:'-45% 0px -55% 0px'});
sideLinks.forEach(a=>sectionSeen.observe(document.querySelector(a.hash)));

function removeOuting(){
 saved.delete('saturday-paddle');store('saved',[...saved]);marks();showSaved();
}
const DO={removeOuting,outing:showOuting,saveOuting,shareOuting,saved:showSaved,login,chat:()=>chat(true),chatx:()=>chat(false),x:()=>sheet.close(),clear:()=>{Object.assign(st,{where:'',act:'',dist:'',type:'all'});st.flags.clear();render();},full:()=>{full=true;render();},wider:()=>{st.dist='150';render();},
 copy:()=>{const s=sched(),t=['My Ohio Backwoods day, starting in '+home,...s.rows.map(r=>clock(r.at)+'  '+r.p.n+', '+r.p.t),clock(s.end)+'  Back in '+home].join('\n');Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>toast('Plan copied')).catch(()=>toast('Copying is blocked in this browser'));}};
document.addEventListener('click',e=>{
 const referral=e.target.closest('[data-referral]');
 if(referral)recordReferral(referral.dataset.referral);
 if(e.target===sheet)return sheet.close();
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.heart){const on=!saved.has(d.heart);on?saved.add(d.heart):saved.delete(d.heart);store('saved',[...saved]);marks();toast(on?'Saved':'Removed from saved');}
 else if(d.open)open(d.open);
 else if(d.add)add(d.add);
 else if(d.do)DO[d.do]();
 else if(d.go)go(d.go);
 else if(d.q){run(...d.q.split('|'));}
 else if(d.act)run('',d.act,'');
 else if(d.kind){if(d.kind==='all'&&$('activity-search').value.trim())$('activity-search').value='';else{activityKind=d.kind;$('activity-search').value='';}renderActivities();}
 else if(d.season){season=d.season;seasons();}
 else if(d.detail!==undefined){
  const i=Number(d.detail);
  selectedDetails.has(i)?selectedDetails.delete(i):selectedDetails.add(i);
  render();
 }
 else if(d.type){st.type=d.type;render();}
 else if(d.flag){st.flags.has(d.flag)?st.flags.delete(d.flag):st.flags.add(d.flag);render();}
 else if(d.pre){plan=[...PRE[d.pre]];home=HOME[d.pre]||'Columbus';renderPlan();}
 else if(d.up){const i=+d.up;[plan[i-1],plan[i]]=[plan[i],plan[i-1]];renderPlan();}
 else if(d.cut){plan.splice(+d.cut,1);renderPlan();}
 else if(d.tier){tier=d.tier;biz();}
 else if(d.say)send(d.say);
});
const hot=(id,on)=>all(`[data-card="${id}"],[data-pin="${id}"]`).forEach(n=>n.classList.toggle('hot',on));
for(const[ev,on]of[['mouseover',true],['mouseout',false],['focusin',true],['focusout',false]])document.addEventListener(ev,e=>{const n=e.target.closest?.('[data-card],[data-pin]');if(n)hot(n.dataset.card||n.dataset.pin,on);});
$('heroForm').onsubmit=e=>{e.preventDefault();run($('hWhere').value,$('hAct').value,$('hDist').value);};
$('bar').onsubmit=e=>{e.preventDefault();Object.assign(st,{where:$('where').value,act:$('act').value,dist:$('dist').value});render();};
$('act').onchange=$('dist').onchange=()=>$('bar').requestSubmit();
$('activity-search').addEventListener('input',renderActivities);
$('chatForm').onsubmit=e=>{e.preventDefault();send($('msg').value);$('msg').value='';};
['bName','bTown','bAct','staff'].forEach(i=>$(i).addEventListener('input',biz));
seasons();render();renderPlan();biz();marks();renderReferrals();
const readSharedOuting=()=>{if(location.hash==='#saturday-paddle')showOuting();};
readSharedOuting();
window.addEventListener('hashchange',readSharedOuting);
}

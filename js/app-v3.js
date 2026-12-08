const COURSE_FILES=['./data/legend-hill.json','./data/van-tri.json','./data/kings-island.json'];
const $=id=>document.getElementById(id);
let courses=[],courseIndex=0,holeIndex=0,roundId=null,db,selectedTee='White',roundScores={};
function openDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open('vietnam-golf-guide',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('rounds'))q.result.createObjectStore('rounds',{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
function store(mode,fn){return new Promise((resolve,reject)=>{const t=db.transaction('rounds',mode),r=fn(t.objectStore('rounds'));t.oncomplete=()=>resolve(r?.result);t.onerror=()=>reject(t.error)})}
const hole=()=>courses[courseIndex].holes[holeIndex];
let preloadCourseId=null;
async function preloadCourseImages(course){
  if(!course||preloadCourseId===course.id)return;
  preloadCourseId=course.id;
  const urls=(course.holes||[]).map(h=>h.image).filter(Boolean);
  let cursor=0;
  const worker=async()=>{
    while(cursor<urls.length){
      const url=urls[cursor++];
      try{const absolute=new URL(url,document.baseURI).href;const cached=await caches.match(absolute);if(!cached)await fetch(absolute,{cache:'reload'});}
      catch(error){console.warn('球道圖背景下載未完成：',url,error);}
    }
  };
  await Promise.all(Array.from({length:2},worker));
}
function preloadNextHoleImage(){
  const next=courses[courseIndex]?.holes?.[holeIndex+1];
  if(next?.image)fetch(new URL(next.image,document.baseURI).href).catch(()=>{});
}
async function saveRound(){if(!db||!courses.length)return;roundId=roundId||(crypto.randomUUID?crypto.randomUUID():'round-'+Date.now());const row={id:roundId,courseId:courses[courseIndex].id,courseName:courses[courseIndex].name,tee:selectedTee,updatedAt:new Date().toISOString(),scores:roundScores};await store('readwrite',s=>s.put(row))}
async function loadRound(){const rows=await store('readonly',s=>s.getAll());const old=rows.filter(x=>x.courseId===courses[courseIndex].id).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];roundId=old?.id||(crypto.randomUUID?crypto.randomUUID():'round-'+Date.now());roundScores=old?.scores||{};selectedTee=(courses[courseIndex].teeNames||[]).includes('White')?'White':(courses[courseIndex].teeNames||['Gold'])[0];}
function renderTabs(){$('courseTabs').innerHTML=courses.map((c,i)=>'<button class="tab '+(i===courseIndex?'active':'')+'" data-i="'+i+'">'+c.shortName+'</button>').join('');document.querySelectorAll('.tab').forEach(b=>b.onclick=async()=>{await saveRound();courseIndex=+b.dataset.i;holeIndex=0;renderTabs();await loadRound();renderCourse();showHome();preloadCourseImages(courses[courseIndex])})}
function renderCourse(){const c=courses[courseIndex];const covers={'legend-hill':'./images/course-covers/legend-hill.webp','van-tri':'./images/course-covers/van-tri.webp','kings-island':'./images/course-covers/kings-island.webp'};const cover=covers[c.id]||covers['kings-island'];$('courseCoverImage').src=cover;$('courseCoverImage').alt=c.name+' 球場景觀';renderHoleGrid()}
function renderHoleGrid(){const mode=$('half').value,hs=courses[courseIndex].holes.filter(h=>mode==='all'||(mode==='front'?h.number<=9:h.number>=10));$('holeGrid').innerHTML=hs.map(h=>'<button class="holebtn '+(h.number<=9?'front-nine':'back-nine')+'" data-h="'+(h.number-1)+'">'+h.number+'</button>').join('');document.querySelectorAll('.holebtn').forEach(b=>b.onclick=()=>openHole(+b.dataset.h))}
function showHome(){document.body.classList.add('home-screen');$('appCourseTitle').textContent='⛳ 河內3球場攻略';$('homeView').classList.remove('hidden');$('holeView').classList.add('hidden')}
function showHole(){document.body.classList.remove('home-screen');$('appCourseTitle').textContent='⛳ '+courses[courseIndex].name;$('homeView').classList.add('hidden');$('holeView').classList.remove('hidden');window.scrollTo({top:0,behavior:'instant'})}
async function openHole(index){if(!$('holeView').classList.contains('hidden')){history.replaceState({hggView:'hole'},'',location.href)}else{history.pushState({hggView:'hole'},'',location.href)}holeIndex=Math.max(0,Math.min(17,index));renderHole();showHole();preloadNextHoleImage();await saveRound()}
function teeClass(name){const n=String(name).toLowerCase();return n.includes('gold')?'tee-gold':n.includes('blue')?'tee-blue':n.includes('white')?'tee-white':'tee-red'}
function renderTeeCards(){const c=courses[courseIndex],h=hole();$('teeCards').innerHTML=(c.teeNames||['Gold','Blue','White','Red']).map((name,i)=>{const yd=h.yardages?.[i],active=selectedTee===name;const style=active?'position:relative;z-index:5;border:5px solid #103d35!important;outline:4px solid #f2c230;outline-offset:2px;box-shadow:0 0 0 4px #fff,0 0 0 8px #d2a51b,0 7px 16px #102f2870;transform:translateY(-3px) scale(1.035);font-weight:950;':'opacity:.88;';return '<button type="button" class="tee-card '+teeClass(name)+' '+(active?'selected':'')+'" data-tee="'+name+'" aria-label="'+name+' Tee '+(yd??'未確認')+' yards" style="'+style+'"><b>'+(yd??'—')+'</b>'+(active?'<span aria-hidden="true" style="position:absolute;right:-10px;top:-12px;width:28px;height:28px;border:2px solid #fff;border-radius:50%;background:#103d35;color:#fff;font-size:19px;font-weight:900;line-height:24px;text-align:center;box-shadow:0 2px 7px #0007">✓</span>':'')+'</button>'}).join('');$('teeCards').querySelectorAll('.tee-card').forEach(b=>b.onclick=async()=>{selectedTee=b.dataset.tee;renderHole();await saveRound()})}
function renderHole(){const h=hole(),c=courses[courseIndex];$('holeTitle').textContent='Hole '+String(h.number).padStart(2,'0');$('prevHoleNum').textContent=String(h.number===1?18:h.number-1).padStart(2,'0');$('nextHoleNum').textContent=String(h.number===18?1:h.number+1).padStart(2,'0');$('prevHole').disabled=holeIndex===0;$('nextHole').disabled=holeIndex===17;$('holePar').textContent='Par '+(h.par??'—');renderTeeCards();const esc=s=>String(s||'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));if((c.id==='legend-hill'&&(h.briefGuide||h.quickRead))||(c.id==='van-tri'&&h.briefGuide)||(c.id==='kings-island'&&h.briefGuide)){const v=(c.id==='van-tri'||c.id==='kings-island')?h.briefGuide:(h.briefGuide||h.quickRead);$('description').classList.add('hidden');$('tipHeading').classList.add('hidden');$('tip').classList.add('hidden');$('quickGuide').innerHTML=[['發球策略',v.drive],[h.par===3?'選桿／攻果嶺':'第二桿策略',v.approach],['教練重點提示',v.reminder]].map(([t,x])=>'<div class="quick-line"><b>'+t+'</b><span>'+esc(x)+'</span></div>').join('');$('quickGuide').classList.remove('hidden');$('detailToggle').classList.remove('hidden');$('detailToggle').setAttribute('aria-expanded','false');$('detailToggle').textContent='📖 開啟詳細攻略';$('detailGuide').classList.add('hidden');const section=(title,body,extra='')=>'<section class="strategy-detail-block '+extra+'"><h4>'+title+'</h4><p>'+esc(body||'依現場狀況選擇安全路線。')+'</p></section>';const attack=(title,body)=>'<section class="strategy-detail-block attack-block"><h4>'+title+'</h4><p>'+esc(body||'以果嶺中央為優先目標。')+'</p></section>';if(c.id==='van-tri'||c.id==='kings-island'){const g=h.detailedGuide||{};$('detailGuide').innerHTML=section('一、發球／選桿策略',g.drive||h.description)+section(h.par===3?'二、未上果嶺時的處理':'二、第二桿策略',g.second)+section('三、攻果嶺策略',g.green)+section('四、教練重點提醒',g.coach,'coach-block');}else{const drive=h.quickRead.drive;const second=h.par===3?(h.quickRead.approach||h.commonStrategy):(h.secondStrategy||h.commonStrategy||h.quickRead.approach);const legends=h.legendsStrategy;const masters=h.mastersStrategy;const tip=h.coachTip||h.quickRead.reminder;$('detailGuide').innerHTML=section('一、發球策略',drive)+section(h.par===3?'二、選桿與攻果嶺策略':'二、第二桿策略',second)+ '<section class="strategy-detail-block"><h4>三、攻果嶺策略</h4>'+attack('Legends 果嶺（'+(h.legendsSide||'左右位置待核對')+'）',legends)+attack('Masters 果嶺（'+(h.mastersSide||'左右位置待核對')+'）',masters)+'</section>'+section('四、教練重點提示',tip,'coach-block');}}else{$('description').classList.remove('hidden');$('tipHeading').classList.remove('hidden');$('tip').classList.remove('hidden');$('quickGuide').classList.add('hidden');$('detailToggle').classList.add('hidden');$('detailGuide').classList.add('hidden');if(c.id==='legend-hill'&&h.commonStrategy){$('description').innerHTML=[['共同球道攻略',h.commonStrategy],['Legends 果嶺',h.legendsStrategy],['Masters 果嶺',h.mastersStrategy]].map(([title,body])=>'<span class="strategy-part"><strong>'+title+'</strong><br>'+esc(body)+'</span>').join('');}else{$('description').textContent=h.description||'逐洞攻略待補。';}}$('tip').textContent=h.coachTip||h.tip||'依當日旗位、現場碼數與個人擊球距離調整。';
const teeTarget=h.landing200?.teeTargets?.[selectedTee];
$('mapArea').innerHTML = h.image
  ? '<img id="courseImage" src="' + h.image + '" alt="' + c.name + ' Hole ' + h.number + '" loading="lazy">' +
      (teeTarget?.status === 'calibrated'
        ? '<div class="map-overlay"><div class="landing-pin" style="left:' + teeTarget.xPercent + '%;top:' + teeTarget.yPercent + '%"><b>' + teeTarget.distanceYd + '</b><small>YD</small></div></div>'
        : '')
  : '<div class="mapempty">球道圖尚未掛載</div>';
const img=$('courseImage');if(img){img.onload=()=>fitMapToViewport();img.onerror=()=>$('mapArea').innerHTML='<div class="mapempty">球道圖檔尚未部署到 development 分支</div>';}
const ki=c.id==='kings-island';$('teeLegend').classList.toggle('hidden',!ki);$('par3Note').classList.toggle('hidden',h.par!==3);
$('teePinNote').textContent=ki?(h.landing200?(()=>{const ti=c.teeNames.indexOf(selectedTee);const yd=h.yardages?.[ti];const targetYd=teeTarget?.distanceYd??null;const remain=Number.isFinite(yd)&&targetYd!==null?yd-targetYd:null;return '目前梯台：'+selectedTee+'；'+(targetYd===null?'此梯台目標距離尚待確認。':remain!==null?(remain<0?'本洞記分卡總碼數僅 '+yd+' 碼，'+targetYd+' 碼目標超過洞長約 '+Math.abs(remain)+' 碼，不適用。':'若第一桿打 '+targetYd+' 碼，依記分卡總碼數估算，理論剩餘約 '+remain+' 碼（未計狗腿、地形及實際球路）。'):'此梯台碼數待核實。')+' 目標落點仍待逐洞校準，未校準前不顯示推測標記。'})():'Par 3 不標示 200 碼第一桿落點。'):'';
$('holeProgress').textContent='第 '+h.number+' / 18 洞';$('nextAfterScore').disabled=holeIndex===17;requestAnimationFrame(fitMapToViewport);
}

$('detailToggle').addEventListener('click',()=>{const isOpen=!$('detailGuide').classList.toggle('hidden');$('detailToggle').setAttribute('aria-expanded',String(isOpen));$('detailToggle').textContent=isOpen?'📖 收合詳細攻略':'📖 開啟詳細攻略';});
function fitMapToViewport(){}

function score(){return roundScores[hole().number]||{strokes:'',putts:'',note:''}}
function renderScore(){const s=score();$('strokes').value=s.strokes??'';$('putts').value=s.putts??'';$('roundNote').value=s.note??'';$('scoreHoleLabel').textContent=courses[courseIndex].shortName+' · Hole '+String(hole().number).padStart(2,'0');$('scoreDialogTitle').textContent='第 '+String(hole().number).padStart(2,'0')+' 洞記分';totals()}
async function changeScore(){roundScores[hole().number]={strokes:$('strokes').value===''?'':Number($('strokes').value),putts:$('putts').value===''?'':Number($('putts').value),note:$('roundNote').value};await saveRound();totals();if(!$('scorecard').classList.contains('hidden'))renderScorecard()}
function totals(){let out=0,inn=0,fo=0,fi=0,putts=0;courses[courseIndex].holes.forEach(h=>{const s=roundScores[h.number]||{};if(s.strokes!==''&&s.strokes!=null){if(h.number<10){out+=Number(s.strokes);fo++}else{inn+=Number(s.strokes);fi++}}if(s.putts!==''&&s.putts!=null)putts+=Number(s.putts)});$('outTotal').textContent=fo?out:'—';$('inTotal').textContent=fi?inn:'—';$('grandTotal').textContent=fo+fi?out+inn:'—';$('scoreDetail').textContent='已完成 '+(fo+fi)+' / 18 洞 · 推桿 '+putts}
function renderScorecard(half='all'){
 const c=courses[courseIndex];
 const holes=c.holes.filter(h=>half==='out'?h.number<=9:half==='in'?h.number>=10:true);
 const title=half==='out'?'OUT｜前九洞':half==='in'?'IN｜後九洞':'18 洞完整計分卡';
 $('scorecard').innerHTML='<h4>'+title+'</h4><table class="score-table"><thead><tr><th>洞</th><th>Par</th><th>桿數</th><th>推桿</th></tr></thead><tbody>'+holes.map(h=>{const x=roundScores[h.number]||{};return '<tr><td>'+h.number+'</td><td>'+(h.par??'—')+'</td><td>'+(x.strokes||'—')+'</td><td>'+(x.putts===''||x.putts==null?'—':x.putts)+'</td></tr>'}).join('')+'</tbody></table><p class="muted">球局資料儲存於此裝置的 IndexedDB。</p>';
}
async function init(){
  const loader=$('startupLoader');
  const loaderText=loader?.querySelector('.loader-title');
  const loaderSub=loader?.querySelector('.loader-subtitle');
  try {
    courses = await Promise.all(COURSE_FILES.map(async f => {
      const response = await fetch(f, {cache:'no-store'});
      if (!response.ok) throw new Error('讀取球場資料失敗：' + f + ' (' + response.status + ')');
      return response.json();
    }));
    renderTabs();
    renderCourse();
    showHome();
    try {
      db = await openDB();
      await loadRound();
    } catch (storageError) {
      console.warn('本機記分儲存不可用，球場瀏覽仍可使用。', storageError);
      roundId = 'temporary-' + Date.now();
      roundScores = {};
      selectedTee = (courses[courseIndex].teeNames || []).includes('White') ? 'White' : (courses[courseIndex].teeNames || ['Gold'])[0];
    }
    preloadCourseImages(courses[courseIndex]);
    requestAnimationFrame(()=>loader?.classList.add('is-done'));
    setTimeout(()=>loader?.remove(),380);
  } catch (e) {
    if(loaderText)loaderText.textContent='球道資料載入失敗';
    if(loaderSub)loaderSub.textContent='請確認網路連線後重新整理頁面。';
    console.error('球場資料初始化失敗：',e);
    const track=loader?.querySelector('.loader-track');
    if(track)track.style.display='none';
  }
}
history.replaceState({hggView:'home'},'',location.href);
window.addEventListener('popstate',async()=>{
  const dialog=$('scoreDialog');
  if(dialog?.open){dialog.close();return;}
  if(!$('holeView').classList.contains('hidden')){
    await saveRound();
    renderHoleGrid();
    showHome();
    window.scrollTo({top:0,behavior:'instant'});
    return;
  }
});
$('half').onchange=renderHoleGrid;
$('prevHole').onclick=()=>openHole(holeIndex-1);
$('nextHole').onclick=()=>openHole(holeIndex+1);
$('nextAfterScore').onclick=()=>openHole(holeIndex+1);
$('backHome').onclick=async()=>{await saveRound();if(!$('homeView').classList.contains('hidden')===false&&history.state?.hggView==='hole'){history.back();}else{renderHoleGrid();showHome();window.scrollTo({top:0,behavior:'instant'})}};
$('openScore').onclick=()=>{renderScore();$('scoreDialog').showModal()};
$('closeScore').onclick=()=>$('scoreDialog').close();
$('saveScore').onclick=async()=>{await changeScore();$('scoreDialog').close()};
$('strokes').oninput=changeScore;$('putts').oninput=changeScore;$('roundNote').oninput=changeScore;
$('newRound').onclick=async()=>{if(!confirm('開始新球局？目前球局會保留在歷史紀錄中。'))return;roundId=crypto.randomUUID?crypto.randomUUID():'round-'+Date.now();roundScores={};await saveRound();renderScore();renderHole()};
$('outTotal').onclick=()=>{$('scorecard').classList.remove('hidden');renderScorecard('out')};
$('inTotal').onclick=()=>{$('scorecard').classList.remove('hidden');renderScorecard('in')};
$('showScorecard').onclick=()=>{$('scorecard').classList.toggle('hidden');if(!$('scorecard').classList.contains('hidden'))renderScorecard('all')};
init();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));


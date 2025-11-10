/* health-dashboard-form v5-final - no notifications, full behavior */
let leaders = [], officers = [], managers = [], ncos = [], units = [];
let startTime = '', endTime = '';

function safe(id){ return document.getElementById(id); }

document.addEventListener('DOMContentLoaded', ()=>{
  safe('addLeaderBtn').addEventListener('click', ()=>{ const v = safe('leaderInput').value.trim(); if(!v) return; leaders.push(v); safe('leaderInput').value=''; renderAll(); });
  safe('addOfficerBtn').addEventListener('click', ()=>{ const v = safe('officerInput').value.trim(); if(!v) return; officers.push(v); safe('officerInput').value=''; renderAll(); });
  safe('addManagerBtn').addEventListener('click', ()=>{ const name = safe('managerName').value.trim(); const code = safe('managerCode').value.trim(); if(!name && !code) return; managers.push({name,code}); safe('managerName').value=''; safe('managerCode').value=''; renderAll(); });
  safe('addNcoBtn').addEventListener('click', ()=>{ const name = safe('ncoName').value.trim(); const code = safe('ncoCode').value.trim(); if(!name && !code) return; ncos.push({name,code}); safe('ncoName').value=''; safe('ncoCode').value=''; renderAll(); });

  safe('addUnitRow').addEventListener('click', ()=> addUnitRow());
  safe('clearUnits').addEventListener('click', ()=> { if(confirm('مسح كل الوحدات؟')){ units=[]; renderUnits(); updateResult(); } });
  safe('setStartBtn').addEventListener('click', setStartTime);
  safe('setEndBtn').addEventListener('click', setEndTime);
  safe('copyBtn').addEventListener('click', copyResult);

  safe('uploadBtn').addEventListener('click', ()=> safe('fileInput').click());
  safe('fileInput').addEventListener('change', e=> { if(e.target.files && e.target.files[0]) handleFile(e.target.files[0]); e.target.value=''; });

  document.addEventListener('paste', async (e)=>{ if(e.clipboardData){ const items = e.clipboardData.items; for(const it of items){ if(it.type.indexOf('image')!==-1){ const blob = it.getAsFile(); if(blob) await handleFile(blob); } } } });

  ['opsName','opsCode','opsDeputy','opsDeputyCode'].forEach(id=>{ const el = safe(id); if(el) el.addEventListener('input', updateResult); });

  safe('modalClose').addEventListener('click', closeModal);
  safe('modalCancel').addEventListener('click', closeModal);
  safe('modalSave').addEventListener('click', saveModal);
  safe('addModalPartner').addEventListener('click', addModalPartner);

  addUnitRow(); renderAll();
});

function renderPillsCodes(id, arr){
  const wrap = safe(id); wrap.innerHTML='';
  arr.forEach((v,i)=>{
    const pill = document.createElement('div'); pill.className='pill'; pill.textContent = typeof v === 'string' ? v : (v.name? `${v.name} | ${v.code}` : v.code || '');
    const btn = document.createElement('button'); btn.textContent = 'حذف'; btn.onclick = ()=>{ arr.splice(i,1); renderAll(); };
    pill.appendChild(btn); wrap.appendChild(pill);
  });
}

function addUnitRow(u){
  const unit = u || { code:'', status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:'' };
  units.push(unit); renderUnits(); updateResult();
}

function renderUnits(){
  const wrap = safe('unitsList'); wrap.innerHTML='';
  units.forEach((u,i)=>{
    const row = document.createElement('div'); row.className='unit-row'; row.dataset.index = i;
    const codeIn = document.createElement('input'); codeIn.className='input'; codeIn.placeholder='الكود'; codeIn.value = u.code||'';
    codeIn.addEventListener('input', e=>{ units[i].code = e.target.value; updateResult(); });
    const selS = document.createElement('select'); selS.className='input'; ['في الخدمة','مشغول','مشغول - اختبار','مشغول - تدريب','مشغول حالة موجه 10'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.status===opt) o.selected=true; selS.appendChild(o); });
    selS.addEventListener('change', e=>{ units[i].status = e.target.value; updateResult(); });
    const selL = document.createElement('select'); selL.className='input'; ['لا شي','الشمال','الوسط','الشرق','الجنوب','ساندي','بوليتو'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.loc===opt) o.selected=true; selL.appendChild(o); });
    selL.addEventListener('change', e=>{ units[i].loc = e.target.value; updateResult(); });
    const selT = document.createElement('select'); selT.className='input'; ['لا شي','سبيد يونت','دباب','الهلي'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.type===opt) o.selected=true; selT.appendChild(o); });
    selT.addEventListener('change', e=>{ units[i].type = e.target.value; renderUnits(); updateResult(); });

    const pdiv = document.createElement('div'); pdiv.className='col'; pdiv.textContent = u.partners && u.partners.length ? u.partners.join(' + ') : '-';
    const actions = document.createElement('div'); actions.className='actions';
    const editBtn = document.createElement('button'); editBtn.className='btn muted'; editBtn.textContent='تعديل'; editBtn.addEventListener('click', ()=> openModal(i));
    const addP = document.createElement('button'); addP.className='btn primary'; addP.textContent='أضف شريك'; addP.addEventListener('click', ()=>{ const p = prompt('أدخل كود الشريك'); if(p){ units[i].partners.push(p); renderUnits(); updateResult(); } });
    const delBtn = document.createElement('button'); delBtn.className='btn muted'; delBtn.textContent='حذف'; delBtn.addEventListener('click', ()=>{ if(confirm('هل تريد حذف هذه الوحدة؟')){ units.splice(i,1); renderUnits(); updateResult(); } });
    actions.appendChild(editBtn); actions.appendChild(addP); actions.appendChild(delBtn);

    const cols = document.createElement('div'); cols.style.display='flex'; cols.style.gap='8px'; cols.style.flex='1';
    cols.appendChild(codeIn); cols.appendChild(selS); cols.appendChild(selL); cols.appendChild(selT);
    row.appendChild(cols); row.appendChild(pdiv); row.appendChild(actions);
    wrap.appendChild(row);
  });
}

/* modal */
let modalIndex = null;
function openModal(i){
  modalIndex = i;
  const u = units[i];
  safe('modalCode').value = u.code || '';
  safe('modalStatus').value = u.status || 'في الخدمة';
  safe('modalLocation').value = u.loc || 'لا شي';
  safe('modalType').value = u.type || 'لا شي';
  safe('modalSpeed').value = u.speedOpt || '';
  const wrap = safe('modalPartnersList'); wrap.innerHTML='';
  (u.partners||[]).forEach((p,idx)=>{ const d=document.createElement('div'); d.textContent = p; const b=document.createElement('button'); b.textContent='حذف'; b.onclick = ()=>{ units[modalIndex].partners.splice(idx,1); openModal(modalIndex); }; d.appendChild(b); wrap.appendChild(d); });
  safe('modalPartnersWrap').style.display = (u.partners && u.partners.length) ? 'block' : 'none';
  safe('modalSpeedWrap').style.display = (u.type==='سبيد يونت') ? 'block' : 'none';
  safe('modal').setAttribute('aria-hidden','false');
}
function closeModal(){ safe('modal').setAttribute('aria-hidden','true'); modalIndex=null; }
function addModalPartner(){ const v = safe('modalPartnerInput').value.trim(); if(!v) return; units[modalIndex].partners.push(v); safe('modalPartnerInput').value=''; openModal(modalIndex); updateResult(); }
function saveModal(){ if(modalIndex===null) return; units[modalIndex].code = safe('modalCode').value.trim(); units[modalIndex].status = safe('modalStatus').value; units[modalIndex].loc = safe('modalLocation').value; units[modalIndex].type = safe('modalType').value; units[modalIndex].speedOpt = safe('modalSpeed').value; safe('modal').setAttribute('aria-hidden','true'); renderUnits(); updateResult(); }

# rest of script appended below in next file write

/* times */
function setStartTime(){ startTime = new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); safe('startTimeText').innerText='وقت الاستلام: '+startTime; updateResult(); }
function setEndTime(){ endTime = new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); safe('endTimeText').innerText='وقت التسليم: '+endTime; updateResult(); }

/* result builder */
function formatManager(m){ return m.name? `${m.name} ${m.code? '| '+m.code : ''}` : (m.code||'-'); }
function formatNco(n){ return n.name? `${n.name} ${n.code? '| '+n.code : ''}` : (n.code||'-'); }

function updateResult(){
  const ops = safe('opsName').value.trim();
  const opsCode = safe('opsCode').value.trim();
  const dep = safe('opsDeputy').value.trim();
  const depCode = safe('opsDeputyCode')? safe('opsDeputyCode').value.trim() : '';

  const lines = [];
  lines.push('استلام العمليات');
  lines.push(`اسم العمليات : ${ops || '-'}` + (opsCode? ' | '+opsCode : ''));
  lines.push(`النائب مركز العمليات : ${dep || '-'}${depCode? ' | '+depCode : ''}`);
  lines.push('');
  lines.push('القيادات'); lines.push(leaders.length? leaders.join(' - '): '-');
  lines.push(''); lines.push('الضباط'); lines.push(officers.length? officers.join(' - '): '-');
  lines.push(''); lines.push('مسؤول فترة'); lines.push(managers.length? managers.map(formatManager).join(' , ') : '-');
  lines.push(''); lines.push('ضباط الصف'); lines.push(ncos.length? ncos.map(formatNco).join(' , ') : '-');
  lines.push(''); lines.push('توزيع الوحدات');
  const general = units.map(u=>{ const base = u.code || '-'; const parts = [base]; if(u.type && u.type!=='لا شي' && u.type!=='الهلي') parts.push(u.type); if(u.loc && u.loc!=='لا شي') parts.push(u.loc); if(u.status && u.status!=='في الخدمة') parts.push(u.status); if(u.partners && u.partners.length) parts.push(u.partners.join(' + ')); return parts.join(' | '); }).filter(x=> x && !x.includes('| الهلي'));
  if(general.length) general.forEach(g=> lines.push(g)); else lines.push('-');

  lines.push(''); lines.push('وحدات سبيد يونت');
  const sp = units.filter(u=> u.type==='سبيد يونت');
  if(sp.length) sp.forEach(s=> lines.push(`${s.code}${s.loc && s.loc!=='لا شي'? ' | '+s.loc : ''}${s.speedOpt? ' | '+s.speedOpt : ''}${s.status && s.status!=='في الخدمة'? ' | '+s.status : ''}`)); else lines.push('-');

  lines.push(''); lines.push('وحدات دباب');
  const tk = units.filter(u=> u.type==='دباب');
  if(tk.length) tk.forEach(t=> lines.push(t.code)); else lines.push('-');

  lines.push(''); lines.push('وحدات الهلي');
  const helis = units.filter(u=> u.type==='الهلي' && ( (u.loc && u.loc!=='لا شي') || (u.status && u.status!=='في الخدمة') || (u.code) ));
  if(helis.length) helis.forEach(h=> lines.push(`${h.code}${h.loc && h.loc!=='لا شي'? ' | '+h.loc : ''}${h.status && h.status!=='في الخدمة'? ' | '+h.status : ''}`)); else lines.push('-');

  lines.push(''); lines.push('وقت الاستلام: '+(startTime||'—')); lines.push('وقت التسليم: '+(endTime||'—'));
  lines.push(''); lines.push('تم التسليم إلى :');
  safe('resultArea').innerText = lines.join('\\n');
}

/* copy */
function copyResult(){ const area = safe('resultArea'); navigator.clipboard.writeText(area.innerText).catch(()=>{}); }

/* OCR - extract numbers and distribute */
async function runOCR(fileBlob, onProgress){
  const { createWorker } = Tesseract;
  const worker = createWorker({ logger: m => { if(onProgress) onProgress(m); } });
  await worker.load();
  await worker.loadLanguage('eng+ara');
  await worker.initialize('eng+ara');
  const { data: { text } } = await worker.recognize(fileBlob);
  await worker.terminate();
  return text;
}

async function handleFile(file){
  if(!file) return;
  safe('ocrError').style.display='none';
  const progressWrap = safe('progressWrap'), progressFill = safe('progressFill'), progressText = safe('progressText');
  progressWrap.style.display='block'; progressFill.style.width='0%'; progressText.innerText='0%';
  try{
    const onProgress = (m)=>{ if(m && typeof m.progress === 'number'){ const p=Math.round(m.progress*100); progressFill.style.width = p + '%'; progressText.innerText = p + '% — ' + (m.status||''); } };
    const text = await runOCR(file, onProgress);
    progressFill.style.width='100%'; progressText.innerText='100%';
    if(!text || text.trim().length < 2){
      safe('ocrError').innerText = 'فشل في قراءة النص. جرّب صورة أوضح.'; safe('ocrError').style.display = 'block';
    } else {
      const codes = Array.from(new Set((text.match(/\\d{2,6}/g) || [])));
      if(codes.length===0){
        safe('ocrError').innerText = 'لم يتم العثور على أكواد رقمية.'; safe('ocrError').style.display='block';
      } else {
        let idx=0;
        for(let u of units){
          if(idx>=codes.length) break;
          if(!u.code || u.code.trim()===''){ u.code = codes[idx++]; }
        }
        while(idx<codes.length){
          units.push({ code: codes[idx++], status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:'' });
        }
        renderUnits(); updateResult();
      }
    }
  }catch(err){
    console.error(err);
    safe('ocrError').innerText = 'حصل خطأ أثناء التحليل';
    safe('ocrError').style.display = 'block';
  }finally{
    setTimeout(()=>{ progressWrap.style.display='none'; progressFill.style.width='0%'; progressText.innerText=''; }, 900);
  }
}

// global paste handler (redundant)
document.addEventListener('paste', async (e)=>{ if(e.clipboardData){ const items = e.clipboardData.items; for(const it of items){ if(it.type.indexOf('image') !== -1){ const blob = it.getAsFile(); if(blob) await handleFile(blob); } } } });

function renderAll(){ renderPillsCodes('leaders',leaders); renderPillsCodes('officers',officers); renderPillsCodes('managers',managers); renderPillsCodes('ncos',ncos); renderUnits(); updateResult(); }

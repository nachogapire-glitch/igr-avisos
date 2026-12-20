/* IGR Reparto de avisos - pantalla ligera que se abre encima de Tercap (igr.tercap.net) con la sesion del usuario. v3 20/12/2026 */
(function(){
  /* Dentro de Tercap usa rutas relativas; como app propia (GitHub Pages) llama a Tercap con la sesion del navegador. */
  const BASE=location.host==='igr.tercap.net'?'':'https://igr.tercap.net';
  var vp=document.querySelector('meta[name=viewport]'); if(!vp){vp=document.createElement('meta');vp.name='viewport';document.head.appendChild(vp)}
  vp.content='width=device-width, initial-scale=1, viewport-fit=cover';

  const TECH=[[4,'Jordi'],[5,'Manuel'],[6,'Roberto'],[7,'Nicolás'],[9,'Kike'],[10,'Jorge'],[20,'Jero'],[21,'Adrián'],[22,'Mariano']];
  const NAVY='#0c2340',NAVY2='#16335a',GOLD='#f2b705',TXT='#eaf0f7',MUT='#9fb3cc';
  const EST={F:['Hecho','#2fbf71'],V:['Validado','#1f9d8f'],R:['Estado R','#8a97a8']};
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const hm=s=>String(s||'').slice(11,16);
  const dOf=s=>new Date(s+'T12:00');
  const fdia=d=>d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'short'});
  const tname=id=>(TECH.find(x=>x[0]==id)||[])[1]||'';
  const arr=j=>Array.isArray(j)?j:(j.results||j.objects||[]);
  const byStart=(a,b)=>a.fecha_inicio<b.fecha_inicio?-1:1;
  const est=o=>EST[o.estado]||null;
  const bdg=o=>{const e=est(o);return e?`<span style="float:right;background:${e[1]};color:#04121f;border-radius:8px;padding:1px 8px;font-size:11px;font-weight:800">✓ ${e[0]}</span>`:''};
  const sty=o=>{const e=est(o);return e?`border-left:5px solid ${e[1]};background:#12342f66`:'border-left:5px solid transparent'};
  const OTURL=d=>'/api/v1/ordentrabajocliente/?activo=1&responsable_id__isnull=false&fecha_inicio__isnull=false&fecha_inicio__gte='+d+'&fecha_inicio__lte='+d+'T23:59';
  const S={day:new Date(),tab:'tec',tipo:'',ots:[],pend:[],open:{},q:'',sel:null,msg:'',err:'',cache:{},tipos:null};

  /* Tipo del aviso (Pieza recibida, Seguir mañana, Falta pieza...). El tipo 1 (Aceptado) es el normal y no se marca. */
  const tipoTag=o=>{
    const id=o.tarea&&o.tarea.tipo_id; if(!id||String(id)==='1'||!S.tipos) return '';
    const t=S.tipos[id]; if(!t) return '';
    const pieza=/pieza recibida/i.test(t.tipo);
    return `<div style="margin:3px 0"><span style="display:inline-block;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:800;background:${pieza?GOLD:(t.color_html||NAVY)};color:${pieza?NAVY:'#fff'}">${pieza?'📦 Llegó la pieza':esc(t.tipo)}</span></div>`;
  };

  async function api(u,o){
    let r;
    try{ r=await fetch(BASE+u,Object.assign({credentials:'include'},o||{})); }
    catch(e){ throw new Error('NOSESION'); }
    if(r.status===401||r.status===403||(r.redirected&&/login/.test(r.url))) throw new Error('NOSESION');
    if(!r.ok) throw new Error('Tercap respondió '+r.status);
    return r.json();
  }

  let root=document.getElementById('igr-app'); if(root) root.remove();
  root=document.createElement('div'); root.id='igr-app';
  root.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#061427;overflow:auto;-webkit-overflow-scrolling:touch;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;-webkit-text-size-adjust:100%';
  document.body.appendChild(root);

  const css=`#igr-app *{box-sizing:border-box}#igr-app .w{max-width:520px;margin:0 auto;min-height:100%;background:${NAVY};color:${TXT};padding-bottom:calc(40px + env(safe-area-inset-bottom))}
  #igr-app .h{position:sticky;top:0;background:${NAVY};padding:calc(10px + env(safe-area-inset-top)) 14px 8px;border-bottom:1px solid ${NAVY2};z-index:2}
  #igr-app .lg{display:flex;align-items:center;gap:8px;font-weight:800;font-size:20px;letter-spacing:.5px}#igr-app .lg b{color:${GOLD}}#igr-app .lg small{font-weight:500;font-size:13px;color:${MUT};margin-left:auto;padding:6px 0 6px 12px}
  #igr-app button{font:inherit;border:0;border-radius:10px;padding:10px 12px;background:${NAVY2};color:${TXT};cursor:pointer;-webkit-appearance:none}
  #igr-app .nav{display:flex;align-items:center;gap:8px;margin-top:10px}#igr-app .nav .d{flex:1;text-align:center;font-weight:700;font-size:16px;text-transform:capitalize}
  #igr-app .tabs{display:flex;gap:8px;margin-top:10px}#igr-app .tabs button{flex:1;font-weight:700}#igr-app .tabs .on{background:${GOLD};color:${NAVY}}
  #igr-app .c{margin:10px 12px;background:${NAVY2};border-radius:14px;overflow:hidden}
  #igr-app .ch{display:flex;align-items:center;padding:14px;font-weight:700;font-size:17px;cursor:pointer}#igr-app .ch .n{margin-left:auto;background:${NAVY};color:${GOLD};border-radius:20px;padding:3px 11px;font-size:14px}
  #igr-app .it{padding:10px 14px;border-top:1px solid ${NAVY};font-size:14px;line-height:1.35}#igr-app .it .t{color:${GOLD};font-weight:700;font-size:13px}#igr-app .cl{font-weight:700;color:#8ec5ff}#igr-app .m{color:${MUT};font-size:12px}
  #igr-app .p{margin:8px 12px;background:${NAVY2};border-radius:12px;padding:11px 13px;font-size:14px;line-height:1.35;cursor:pointer}
  #igr-app .tag{display:inline-block;border-radius:8px;padding:1px 7px;font-size:11px;background:${NAVY};color:${GOLD};margin-left:6px}
  #igr-app input{font:inherit;font-size:16px;width:100%;padding:11px 10px;border-radius:10px;border:1px solid #2b4a75;background:#0a1c33;color:${TXT};-webkit-appearance:none;color-scheme:dark}
  #igr-app .sh{position:fixed;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;background:#0a1c33;border-radius:18px 18px 0 0;padding:16px 14px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.65);z-index:5;max-height:88%;overflow:auto;-webkit-overflow-scrolling:touch}
  #igr-app .chips{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 12px}#igr-app .chips button{padding:9px 12px;font-size:14px}#igr-app .chips .on{background:${GOLD};color:${NAVY};font-weight:700}
  #igr-app .row{display:flex;gap:8px}#igr-app .row>div{flex:1;min-width:0}#igr-app label{font-size:12px;color:${MUT};display:block;margin:6px 0 4px}
  #igr-app .go{width:100%;margin-top:14px;background:${GOLD};color:${NAVY};font-weight:800;font-size:16px;padding:15px}#igr-app .go[disabled]{opacity:.45}
  #igr-app .msg{margin:10px 12px;padding:10px 12px;border-radius:10px;background:#143d2b;color:#b8f5d0;font-size:14px}#igr-app .err{background:#4a1a1a;color:#ffc9c9}#igr-app .em{color:${MUT};text-align:center;padding:26px;font-size:14px}`;

  async function load(){
    S.loading=true; draw();
    try{
      const d=iso(S.day);
      if(!S.tipos){ try{ const tl=arr(await api('/api/v1/tipoordentrabajo/')); S.tipos={}; tl.forEach(t=>{S.tipos[t.id]=t}); }catch(_){ S.tipos=null } }
      const [o,p]=await Promise.all([api(OTURL(d)),api('/api/v1/tareacalendar/?activo=1&estado=P')]);
      S.ots=arr(o).sort(byStart); S.cache={}; S.cache[d]=S.ots;
      S.pend=arr(p).sort((a,b)=>(a.created||'')<(b.created||'')?1:-1); S.err='';
    }catch(e){S.err=e.message}
    S.loading=false; draw();
  }
  function dayOts(d){
    if(S.cache[d]) return S.cache[d];
    if(S.cache[d]===undefined){ S.cache[d]=null; api(OTURL(d)).then(o=>{S.cache[d]=arr(o).sort(byStart);draw()}).catch(()=>{delete S.cache[d]}); }
    return null;
  }
  function techList(so){
    if(!S.r) return '';
    const nm=tname(S.r);
    if(!so) return `<div class="m" style="font-size:13px;margin-bottom:8px">Cargando avisos de ${nm}…</div>`;
    const l=so.filter(o=>o.responsable_id==S.r);
    return `<div style="background:${NAVY2};border-radius:12px;margin-bottom:10px;overflow:hidden"><div style="padding:9px 12px;font-weight:700;font-size:14px">${nm} · ${esc(fdia(dOf(S.fd)))}</div>`+
      (l.length?l.map(o=>`<div class="it" style="padding:7px 12px;font-size:13px;${sty(o)}">${bdg(o)}<span class="t">${hm(o.fecha_inicio)}–${hm(o.fecha_fin)}</span> <span class="cl">${esc(o.cliente&&o.cliente.nombre_comercial||'')}</span>${tipoTag(o)}<div class="m">${esc(o.asunto||'')}${o.poblacion?' · '+esc(o.poblacion):''}</div></div>`).join(''):`<div class="it m" style="font-size:13px">Sin avisos ese día</div>`)+`</div>`;
  }

  function draw(){
    const keepScroll=root.scrollTop;
    let h=`<style>${css}</style><div class="w"><div class="h"><div class="lg"><span>I<b>G</b>R</span><span style="font-weight:600;font-size:15px">Reparto de avisos</span><small id="x">Cerrar ✕</small></div>
    <div class="nav"><button id="pv">‹</button><div class="d">${esc(fdia(S.day))}</div><button id="hoy">Hoy</button><button id="nx">›</button><button id="rf">↻</button></div>
    <div class="tabs"><button id="t1" class="${S.tab==='tec'?'on':''}">Técnicos</button><button id="t2" class="${S.tab==='pen'?'on':''}">Pendientes (${S.pend.length})</button></div></div>`;
    if(S.err==='NOSESION') h+=`<div class="c" style="padding:16px"><div style="font-weight:800;font-size:17px;margin-bottom:6px">Entra en Tercap</div><div style="font-size:14px;line-height:1.45">No hay sesión de Tercap abierta en este navegador (o ha caducado).<br><b>1.</b> Pulsa el botón y entra con tu usuario.<br><b>2.</b> Vuelve a esta pantalla y pulsa «Ya he entrado».</div><a href="https://igr.tercap.net/login" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:12px;background:${GOLD};color:${NAVY};font-weight:800;border-radius:12px;padding:14px;text-decoration:none">Abrir Tercap</a><button id="rl" style="width:100%;margin-top:8px;padding:13px;font-weight:700">Ya he entrado</button><div class="m" style="margin-top:10px;font-size:12px;line-height:1.4">Si ya has entrado y sigue saliendo esto en el iPhone: Ajustes → Apps → Safari → desactiva «Impedir seguimiento entre sitios» y vuelve a probar.</div></div>`;
    else if(S.err) h+=`<div class="msg err">${esc(S.err)}</div>`;
    if(S.msg) h+=`<div class="msg">${esc(S.msg)}</div>`;
    if(S.loading) h+=`<div class="em">Cargando…</div>`;
    else if(S.err==='NOSESION'){}
    else if(S.tab==='tec'){
      for(const [id,nm] of TECH){
        const l=S.ots.filter(o=>o.responsable_id==id), done=l.filter(est).length;
        h+=`<div class="c"><div class="ch" data-t="${id}">${nm}<span class="n">${done?done+' de ':''}${l.length}</span></div>`;
        if(S.open[id]){
          if(!l.length) h+=`<div class="it m">Sin avisos este día</div>`;
          for(const o of l) h+=`<div class="it" ${est(o)?'':`data-o="${esc(o.id)}"`} style="${sty(o)}${est(o)?'':';cursor:pointer'}">${bdg(o)}${est(o)?'':`<span style="float:right;color:${MUT};font-size:12px">Cambiar ›</span>`}<div class="t">${hm(o.fecha_inicio)}–${hm(o.fecha_fin)} · ${esc(o.numero_orden)}</div><div class="cl">${esc(o.cliente&&o.cliente.nombre_comercial||'')}</div>${tipoTag(o)}<div>${esc(o.asunto||'')}</div><div class="m">${esc(o.poblacion||'')}</div></div>`;
        }
        h+=`</div>`;
      }
      const oth=S.ots.filter(o=>!TECH.some(t=>t[0]==o.responsable_id));
      if(oth.length) h+=`<div class="em">+ ${oth.length} avisos de otros usuarios</div>`;
    } else {
      h+=`<div style="margin:10px 12px"><input id="q" placeholder="Buscar cliente, avería o HR" value="${esc(S.q)}"></div>`;
      const tp={}; S.pend.forEach(t=>{const k=t.nombre_tipo||'Sin tipo'; tp[k]=(tp[k]||0)+1});
      const tk=Object.keys(tp).sort((a,b)=>(a==='Aceptado'?-1:b==='Aceptado'?1:tp[b]-tp[a]));
      if(S.tipo&&!tp[S.tipo]) S.tipo='';
      h+=`<div class="chips" style="margin:0 12px 4px">`+[['','Todos',S.pend.length]].concat(tk.map(k=>[k,k,tp[k]])).map(([k,n,c])=>`<button data-tp="${esc(k)}" class="${S.tipo===k?'on':''}">${esc(n)} · ${c}</button>`).join('')+`</div>`;
      const q=S.q.toLowerCase();
      const l=S.pend.filter(t=>(!S.tipo||(t.nombre_tipo||'Sin tipo')===S.tipo)&&(!q||[t.id,t.cliente_nombre_comercial,t.asunto,t.direccion_poblacion,t.responsable&&t.responsable.first_name].join(' ').toLowerCase().includes(q)));
      if(!l.length) h+=`<div class="em">Nada pendiente</div>`;
      for(const t of l) h+=`<div class="p" data-p="${esc(t.id)}"><div><b style="color:${GOLD}">${esc(t.id)}</b><span class="tag">${esc(t.nombre_tipo||'')}</span>${t.responsable&&t.responsable.first_name?`<span class="tag" style="color:${TXT}">${esc(t.responsable.first_name)}</span>`:''}</div><div class="cl">${esc(t.cliente_nombre_comercial||'')}</div><div>${esc(t.asunto||'')}</div><div class="m">${esc(t.direccion_poblacion||'')} · ${esc(t.fecha_formateada||'')}</div></div>`;
    }
    if(S.sel){
      const t=S.sel, so=dayOts(S.fd), cnt=id=>so?so.filter(o=>o.responsable_id==id).length:'…';
      h+=`<div class="sh"><div style="display:flex"><b style="color:${GOLD}">${esc(t.id)}${t.ot?' · cambiar técnico, día u hora':''}</b><span id="cs" style="margin-left:auto;color:${MUT};cursor:pointer;padding:0 0 8px 14px">Cancelar ✕</span></div><div class="cl" style="margin-top:2px">${esc(t.cliente_nombre_comercial||'')}</div><div style="font-size:14px">${esc(t.asunto||'')}</div>
      <label>Técnico (avisos que ya tiene el ${esc(fdia(dOf(S.fd)))})</label><div class="chips">${TECH.map(([id,nm])=>`<button data-r="${id}" class="${S.r==id?'on':''}">${nm} · ${cnt(id)}</button>`).join('')}</div>
      ${techList(so)}<div class="row"><div><label>Día</label><input id="fd" type="date" value="${S.fd}"></div><div><label>Hora</label><input id="fh" type="time" step="900" value="${S.fh}"></div><div style="flex:.7"><label>Minutos</label><input id="fm" type="number" inputmode="numeric" step="15" min="15" value="${S.fm}"></div></div>
      <button class="go" id="go" ${S.r&&!S.busy?'':'disabled'}>${S.busy?'Guardando en Tercap…':S.conf?'Confirmar: '+tname(S.r)+' · '+S.fd.split('-').reverse().join('/')+' '+S.fh:(t.ot?'Guardar cambio':'Asignar')}</button></div>`;
    }
    h+=`</div>`;
    root.innerHTML=h; root.scrollTop=keepScroll;

    const $=id=>root.querySelector('#'+id);
    const mv=n=>{const d=new Date(S.day);d.setDate(d.getDate()+n);S.day=d;S.msg='';load()};
    if(BASE) $('x').style.display='none'; else $('x').onclick=()=>root.remove();
    const rl=$('rl'); if(rl) rl.onclick=load;
    $('pv').onclick=()=>mv(-1); $('nx').onclick=()=>mv(1);
    $('hoy').onclick=()=>{S.day=new Date();S.msg='';load()};
    $('rf').onclick=load;
    $('t1').onclick=()=>{S.tab='tec';draw()}; $('t2').onclick=()=>{S.tab='pen';draw()};
    root.querySelectorAll('[data-tp]').forEach(e=>e.onclick=()=>{S.tipo=e.dataset.tp;draw()});
    root.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{S.open[e.dataset.t]=!S.open[e.dataset.t];draw()});
    root.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{S.sel=S.pend.find(t=>t.id===e.dataset.p);S.r=null;S.conf=false;S.fd=iso(S.day);S.fh='09:00';S.fm=60;S.msg='';S.err='';draw()});
    root.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{const o=S.ots.find(x=>String(x.id)===e.dataset.o); if(!o) return; const a=new Date(o.fecha_inicio), b=new Date(o.fecha_fin); S.sel={ot:o,id:o.numero_orden,cliente_nombre_comercial:o.cliente&&o.cliente.nombre_comercial,asunto:o.asunto}; S.r=+o.responsable_id; S.conf=false; S.fd=String(o.fecha_inicio).slice(0,10); S.fh=hm(o.fecha_inicio); S.fm=Math.max(15,Math.round((b-a)/6e4)||60); S.msg=''; S.err=''; draw()});
    const q=$('q'); if(q) q.oninput=()=>{S.q=q.value;const p=q.selectionStart;draw();const n=root.querySelector('#q');n.focus();try{n.setSelectionRange(p,p)}catch(_){}};
    if(S.sel){
      $('cs').onclick=()=>{S.sel=null;draw()};
      const keep=()=>{S.fd=$('fd').value||S.fd;S.fh=$('fh').value||S.fh;S.fm=+$('fm').value||60};
      root.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>{keep();S.r=+e.dataset.r;S.conf=false;draw()});
      ['fd','fh','fm'].forEach(k=>$(k).onchange=()=>{keep();S.conf=false;draw()});
      $('go').onclick=async()=>{
        keep();
        if(!S.conf){S.conf=true;draw();return}
        if(S.busy) return;
        S.busy=true; draw();
        const t=S.sel, st=new Date(S.fd+'T'+S.fh+':00'), en=new Date(st.getTime()+S.fm*6e4);
        const f=d=>iso(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())+':00.000';
        const H={'Content-Type':'application/json','Accept':'application/json'};
        let patched=false;
        if(t.ot){
          try{
            await api('/api/v1/ordentrabajo/'+t.ot.id+'/',{method:'PATCH',headers:H,body:JSON.stringify({fecha_inicio:f(st),fecha_fin:f(en),asunto:t.ot.asunto||' ',responsable_id:String(S.r),urgente:!!t.ot.urgente,observaciones:t.ot.observaciones||'',cliente_id:t.ot.cliente_id,tarea_id:t.ot.tarea_id||t.id})});
            S.msg=t.id+' cambiado a '+tname(S.r)+' · '+S.fd.split('-').reverse().join('/')+' '+S.fh;
            S.day=dOf(S.fd); S.tab='tec'; S.open[S.r]=true; S.sel=null;
          }catch(e){ S.err=e.message==='NOSESION'?'NOSESION':'No se guardó el cambio de '+t.id+': '+e.message; S.sel=null; }
          S.busy=false; S.conf=false; load(); return;
        }
        try{
          await api('/api/v1/tarea/'+t.id+'/',{method:'PATCH',headers:H,body:JSON.stringify({estado:'I'})}); patched=true;
          await api('/api/v1/ordentrabajo/',{method:'POST',headers:H,body:JSON.stringify({fecha_inicio:f(st),fecha_fin:f(en),asunto:t.asunto||' ',responsable_id:S.r,urgente:false,observaciones:'',cliente_id:t.cliente_id,direccion_id:t.direccion_id,tipo_id:'1',tarea_id:t.id,numero_orden:t.id,creador_id:1})});
          S.msg=t.id+' asignado a '+tname(S.r)+' · '+S.fd.split('-').reverse().join('/')+' '+S.fh;
          S.day=dOf(S.fd); S.tab='tec'; S.open[S.r]=true; S.sel=null;
        }catch(e){
          if(patched){ try{ await api('/api/v1/tarea/'+t.id+'/',{method:'PATCH',headers:H,body:JSON.stringify({estado:'P'})}) }catch(_){} }
          S.err=e.message==='NOSESION'?'NOSESION':'No se guardó '+t.id+': '+e.message; S.sel=null;
        }
        S.busy=false; S.conf=false; load();
      };
    }
  }
  load();
})();

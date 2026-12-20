(function(){
'use strict';

/* ---------- conexão com o Supabase ---------- */
var cfg=window.LETTER_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY){
  document.body.innerHTML='<div style="padding:24px;font-family:sans-serif;color:#fff;background:#0d2380;min-height:100vh">Erro: verifique se o arquivo config.js está na mesma pasta e com a URL e a chave do Supabase preenchidas.</div>';
  return;
}
var sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);

/* ---------- utilidades ---------- */
var DEF={bg:'#0d2380',accent:'#ffc82e'};
var PRESETS=[
  {n:'Azul real',bg:'#0d2380',accent:'#ffc82e'},
  {n:'Amarelo real',bg:'#ffd23f',accent:'#0d2380'},
  {n:'Meia-noite',bg:'#0a1030',accent:'#5b8cff'},
  {n:'Ametista',bg:'#2a1459',accent:'#f5c84c'},
  {n:'Rosé',bg:'#4a1230',accent:'#ffb3c7'},
  {n:'Floresta',bg:'#0f3b2e',accent:'#f2d16b'}
];
var SWATCH=['#ffc82e','#4c7dff','#ffffff','#ff8fb1','#7be0a8','#ff6b6b','#c9a6ff'];

function $(s,r){return (r||document).querySelector(s);}
function uid(){return Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);}
function el(tag,attrs){
  var n=document.createElement(tag);
  if(attrs){
    Object.keys(attrs).forEach(function(k){
      var v=attrs[k];
      if(v===null||v===undefined||v===false) return;
      if(k==='class') n.className=v;
      else if(k==='html') n.innerHTML=v;
      else if(k.slice(0,2)==='on'&&typeof v==='function') n.addEventListener(k.slice(2),v);
      else if(v===true) n.setAttribute(k,'');
      else n.setAttribute(k,v);
    });
  }
  for(var i=2;i<arguments.length;i++) add(n,arguments[i]);
  return n;
}
function add(n,kid){
  if(kid===null||kid===undefined||kid===false) return;
  if(Array.isArray(kid)){kid.forEach(function(k){add(n,k);});return;}
  n.append(kid.nodeType?kid:document.createTextNode(String(kid)));
}
var ICON={
  pin:'<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  lines:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h11"/></svg>'
};
var BRAND_MARK='<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="none"><circle cx="16" cy="16" r="14" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/><circle cx="16" cy="16" r="9" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="16" r="3.6" fill="currentColor"/></svg>';
function icon(n){var s=document.createElement('span');s.className='ic';s.innerHTML=ICON[n];return s;}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fmtDate(iso){try{return new Date(iso+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'});}catch(e){return iso;}}
function fmtRating(r){return String(r).replace('.',',');}
function hue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h;}
function slug(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_.]+/g,'').slice(0,24);}

var tt;
function toast(msg){var t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true;},3800);}

/* ---------- texto colorido ---------- */
var OKCOLOR=/^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\))$/i;
function clean(html){
  var tpl=document.createElement('template');
  tpl.innerHTML=String(html||'');
  var out=document.createElement('div');
  (function walk(src,dst){
    Array.prototype.slice.call(src.childNodes).forEach(function(n){
      if(n.nodeType===3){dst.append(document.createTextNode(n.nodeValue));return;}
      if(n.nodeType!==1) return;
      var t=n.tagName;
      if(t==='SCRIPT'||t==='STYLE') return;
      if(t==='BR'){dst.append(document.createElement('br'));return;}
      if(t==='B'||t==='STRONG'||t==='I'||t==='EM'||t==='U'){
        var m=document.createElement(t==='STRONG'?'b':t==='EM'?'i':t.toLowerCase());
        walk(n,m);dst.append(m);return;
      }
      if(t==='DIV'||t==='P'){var d=document.createElement('div');walk(n,d);dst.append(d);return;}
      if(t==='SPAN'||t==='FONT'){
        var c=t==='FONT'?n.getAttribute('color'):n.style.color;
        if(c&&OKCOLOR.test(c.trim())){
          var s=document.createElement('span');s.style.color=c.trim();walk(n,s);dst.append(s);return;
        }
      }
      walk(n,dst);
    });
  })(tpl.content,out);
  return out.innerHTML;
}
function textOf(html){var t=document.createElement('template');t.innerHTML=clean(html);return t.content.textContent.trim();}
function hasText(html){return textOf(html).length>0;}
function richEl(html,cls){return el('div',{class:'rich '+(cls||''),html:clean(html)});}

function richEditor(initial,opts){
  opts=opts||{};
  var area=el('div',{class:'rte-area rich',contenteditable:'true',role:'textbox','aria-multiline':'true','aria-label':opts.label||'Texto','data-ph':opts.placeholder||''});
  area.innerHTML=clean(initial||'');
  var saved=null;
  function keep(){
    if(!area.isConnected){document.removeEventListener('selectionchange',keep);return;}
    var s=window.getSelection();
    if(s&&s.rangeCount&&area.contains(s.anchorNode)) saved=s.getRangeAt(0).cloneRange();
  }
  document.addEventListener('selectionchange',keep);
  function restore(){
    area.focus();
    if(saved){var s=window.getSelection();s.removeAllRanges();s.addRange(saved);}
  }
  function exec(cmd,val){
    restore();
    try{document.execCommand('styleWithCSS',false,cmd==='foreColor');}catch(e){}
    try{document.execCommand(cmd,false,val);}catch(e){}
    keep();
  }
  area.addEventListener('paste',function(e){
    e.preventDefault();
    var t=(e.clipboardData||window.clipboardData).getData('text/plain');
    document.execCommand('insertText',false,t);
  });
  function tbtn(label,aria,fn,cls){
    var b=el('button',{type:'button',class:'tb'+(cls?' '+cls:''),'aria-label':aria},label);
    b.addEventListener('mousedown',function(e){e.preventDefault();});
    b.addEventListener('click',fn);
    return b;
  }
  var bar=el('div',{class:'rte-bar',role:'toolbar','aria-label':'Formatação do texto'});
  bar.append(
    tbtn('B','Negrito',function(){exec('bold');},'tb-b'),
    tbtn('I','Itálico',function(){exec('italic');},'tb-i'),
    tbtn('U','Sublinhado',function(){exec('underline');},'tb-u')
  );
  SWATCH.forEach(function(c){
    var b=el('button',{type:'button',class:'sw','aria-label':'Pintar o texto selecionado de '+c,style:'background:'+c});
    b.addEventListener('mousedown',function(e){e.preventDefault();});
    b.addEventListener('click',function(){exec('foreColor',c);});
    bar.append(b);
  });
  var cin=el('input',{type:'color',class:'cin',value:'#ffc82e','aria-label':'Escolher outra cor para o texto selecionado',title:'Outra cor'});
  cin.addEventListener('input',function(){exec('foreColor',cin.value);});
  bar.append(cin,tbtn('Limpar','Limpar formatação do texto selecionado',function(){exec('removeFormat');},'tb-wide'));
  var box=el('div',{class:'rte'},bar,area);
  return {node:box,html:function(){return clean(area.innerHTML);},text:function(){return area.textContent.trim();},focus:function(){area.focus();}};
}

/* ---------- estado global sincronizado com o banco ---------- */
var session=null;
var state={films:[],accounts:[],currentId:null};
var ui={page:'inicio',tab:'perfil',viewId:null,openList:null,friends:'seguindo',pq:'',cscope:'todos',csort:'recentes',cq:'',fq:'',fgenre:'',fyear:'',frating:'',fsort:'az',filmId:null,authMode:'login'};

function myAccounts(){return session?state.accounts.filter(function(a){return a.owner===session.user.id;}):[];}
function cur(){
  var mine=myAccounts();
  return mine.filter(function(a){return a.id===state.currentId;})[0]||mine[0]||null;
}
function getAcc(id){return state.accounts.filter(function(a){return a.id===id;})[0]||null;}
function film(id){return state.films.filter(function(f){return f.id===id;})[0]||null;}
function viewed(){return getAcc(ui.viewId)||cur();}
function themed(){if(ui.page==='perfil'){return viewed()||cur()||{theme:DEF,font:'cool'};}return {theme:DEF,font:'cool'};}
function isOwn(){var c=cur(),v=viewed();return !!(c&&v&&v.id===c.id);}
function followers(id){return state.accounts.filter(function(a){return a.following.indexOf(id)>=0;});}

function addPosterOption(f,src){
  if(!f||!src) return;
  if(f.poster===src) return;
  if(!Array.isArray(f.posters)) f.posters=[];
  if(f.posters.indexOf(src)<0) f.posters.push(src);
}

function filmGenres(f){
  return String((f&&f.genre)||'').split(',').map(function(s){return s.trim();}).filter(Boolean);
}

function mergeCatalog(dbFilms,fpRows){
  var map={};
  (window.FILMES||[]).forEach(function(c){
    map[c.id]={id:c.id,title:c.title,year:c.year||'',poster:c.poster||'',posters:(c.posters||[]).slice(),synopsis:c.synopsis||'',genre:c.genre||''};
  });
  (dbFilms||[]).forEach(function(c){
    if(map[c.id]){
      map[c.id].title=c.title;
      map[c.id].year=c.year||'';
      if(c.synopsis) map[c.id].synopsis=c.synopsis;
      if(c.genre) map[c.id].genre=c.genre;
      if(c.poster){
        if(!map[c.id].poster) map[c.id].poster=c.poster;
        else addPosterOption(map[c.id],c.poster);
      }
    }else{
      map[c.id]={id:c.id,title:c.title,year:c.year||'',poster:c.poster||'',posters:[],synopsis:c.synopsis||'',genre:c.genre||''};
    }
  });
  (fpRows||[]).forEach(function(r){
    var f=map[r.film_id];
    if(f&&r.poster) addPosterOption(f,r.poster);
  });
  Object.keys(map).forEach(function(k){
    var f=map[k];
    if(!f.poster&&f.posters.length) f.poster=f.posters[0];
  });
  return Object.keys(map).map(function(k){return map[k];});
}

async function syncAll(){
  if(!session) return;
  var res=await Promise.all([
    sb.from('profiles').select('*').order('created_at',{ascending:true}),
    sb.from('films').select('*').order('created_at',{ascending:true}),
    sb.from('reviews').select('*').order('watched_on',{ascending:false}),
    sb.from('lists').select('*').order('created_at',{ascending:false}),
    sb.from('watchlist').select('*').order('created_at',{ascending:true}),
    sb.from('film_posters').select('*'),
    sb.from('follows').select('*')
  ]);
  for(var i=0;i<res.length;i++){
    if(res[i].error){toast('Erro ao carregar dados: '+res[i].error.message);return;}
  }
  var pRows=res[0].data||[],fRows=res[1].data||[],rRows=res[2].data||[],
      lRows=res[3].data||[],wRows=res[4].data||[],fpRows=res[5].data||[],foRows=res[6].data||[];

  state.films=mergeCatalog(fRows,fpRows);
  state.accounts=pRows.map(function(p){
    var favs=Array.isArray(p.favorites)?p.favorites.slice(0,4):[];
    while(favs.length<4) favs.push(null);
    var pMap={};
    fpRows.filter(function(x){return x.handle===p.id;}).forEach(function(x){pMap[x.film_id]=x.poster;});
    return {
      id:p.id,
      owner:p.owner,
      name:p.name,
      handle:p.id,
      avatar:p.avatar||'',
      cover:p.cover||'',
      location:p.location||'',
      bioHTML:p.bio_html||'',
      font:p.font==='type'?'type':'cool',
      theme:{bg:p.theme_bg||DEF.bg,accent:p.theme_accent||DEF.accent},
      favorites:favs,
      following:foRows.filter(function(x){return x.from_handle===p.id;}).map(function(x){return x.to_handle;}),
      watchlist:wRows.filter(function(x){return x.handle===p.id;}).map(function(x){return x.film_id;}),
      lists:lRows.filter(function(x){return x.handle===p.id;}).map(function(x){
        return {id:x.id,title:x.title,descHTML:x.desc_html||'',items:Array.isArray(x.items)?x.items:[],ranked:!!x.ranked};
      }),
      reviews:rRows.filter(function(x){return x.handle===p.id;}).map(function(x){
        return {id:x.id,filmId:x.film_id,rating:Number(x.rating)||0,date:x.watched_on,textHTML:x.text_html||''};
      }),
      posters:pMap
    };
  });

  var mine=myAccounts();
  var savedId=localStorage.getItem('letterauradon.cur.'+session.user.id);
  if(savedId&&mine.some(function(a){return a.id===savedId;})) state.currentId=savedId;
  else if(!mine.some(function(a){return a.id===state.currentId;})) state.currentId=mine[0]?mine[0].id:null;

  if(!ui.viewId||!getAcc(ui.viewId)) ui.viewId=state.currentId;
}

/* ---------- tema ---------- */
function toRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(function(c){return c+c;}).join('');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function lum(h){var c=toRgb(h).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function applyTheme(a){
  var t=(a&&a.theme)||DEF,root=document.documentElement,dark=lum(t.bg)<0.35;
  root.style.setProperty('--bg',t.bg);
  root.style.setProperty('--accent',t.accent);
  root.style.setProperty('--fg',dark?'#f4f6ff':'#10163a');
  root.style.setProperty('--on-accent',lum(t.accent)>0.4?'#10163a':'#ffffff');
  root.style.colorScheme=dark?'dark':'light';
  root.setAttribute('data-font',(a&&a.font==='type')?'type':'cool');
}

/* ---------- imagens (redimensiona e envia para o bucket media do Supabase) ---------- */
function readAndUploadImage(file,o){
  return new Promise(function(res,rej){
    var fr=new FileReader();
    fr.onerror=function(){rej(new Error('Não foi possível ler o arquivo.'));};
    fr.onload=function(){
      var img=new Image();
      img.onerror=function(){rej(new Error('Arquivo de imagem inválido.'));};
      img.onload=function(){
        var sw=img.width,sh=img.height,sx=0,sy=0,w,h;
        if(o.crop){
          var tr=o.w/o.h,ir=sw/sh;
          if(ir>tr){var nw=sh*tr;sx=(sw-nw)/2;sw=nw;}else{var nh=sw/tr;sy=(sh-nh)/2;sh=nh;}
          w=o.w;h=o.h;
        }else{
          var sc=Math.min(1,o.w/sw,o.h/sh);w=Math.round(sw*sc);h=Math.round(sh*sc);
        }
        var c=document.createElement('canvas');c.width=w;c.height=h;
        c.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,w,h);
        c.toBlob(async function(blob){
          if(!blob){rej(new Error('Falha ao comprimir imagem.'));return;}
          var path=session.user.id+'/'+uid()+'.jpg';
          var up=await sb.storage.from('media').upload(path,blob,{contentType:'image/jpeg',upsert:true});
          if(up.error){rej(up.error);return;}
          var pub=sb.storage.from('media').getPublicUrl(path);
          res(pub.data.publicUrl);
        },'image/jpeg',o.q||0.82);
      };
      img.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function pickImage(o,cb){
  var inp=document.createElement('input');
  inp.type='file';inp.accept='image/jpeg,image/png,image/webp';
  inp.addEventListener('change',function(){
    var f=inp.files&&inp.files[0];if(!f) return;
    toast('Enviando imagem...');
    readAndUploadImage(f,o).then(function(url){
      toast('Imagem pronta.');
      cb(url);
    }).catch(function(e){
      toast('Erro ao enviar imagem: '+(e.message||'tente outro arquivo'));
    });
  });
  inp.click();
}

/* ---------- peças visuais ---------- */
function avatarEl(a,size){
  var d=el('div',{class:'av',style:'width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*0.42)+'px'});
  if(a.avatar) d.append(el('img',{src:a.avatar,alt:''}));
  else d.textContent=(a.name||'?').trim().charAt(0).toUpperCase();
  return d;
}
function posterEl(f,acc){
  var p=el('div',{class:'poster'});
  if(!f) return p;
  var src=(acc&&acc.posters&&acc.posters[f.id])||f.poster;
  function cover(){
    var h=hue(f.title);
    p.style.background='linear-gradient(160deg,hsl('+h+' 55% 36%),hsl('+((h+50)%360)+' 60% 16%))';
    p.append(el('div',{class:'gen'},el('b',null,f.title),f.year?el('i',null,String(f.year)):null));
  }
  if(src){
    var img=el('img',{src:src,alt:'Pôster de '+f.title,loading:'lazy'});
    img.addEventListener('error',function(){img.remove();cover();});
    p.append(img);
  }else cover();
  return p;
}
function openPosterZoom(f,acc){
  var src=(acc&&acc.posters&&acc.posters[f.id])||f.poster;
  var box=el('div',{class:'poster-zoom'},
    src
      ?el('img',{src:src,alt:'Pôster de '+f.title})
      :posterEl(f,acc));
  openSheet({
    title:f.title+(f.year?' ('+f.year+')':''),
    body:box
  });
}
function starsEl(r){
  if(!r) return el('span',{class:'muted'},'sem nota');
  var s=el('span',{class:'stars',role:'img','aria-label':fmtRating(r)+' de 5 estrelas'});
  for(var i=1;i<=5;i++) s.append(el('span',{class:'star'+(r>=i?' on':r>=i-0.5?' half':''),'aria-hidden':'true'},'★'));
  return s;
}
function dangerBtn(label,confirmLabel,fn){
  var b=el('button',{type:'button',class:'btn ghost sm'},label),t;
  b.addEventListener('click',function(){
    if(b.dataset.armed){clearTimeout(t);fn();return;}
    b.dataset.armed='1';b.classList.add('armed');b.textContent=confirmLabel;
    t=setTimeout(function(){delete b.dataset.armed;b.classList.remove('armed');b.textContent=label;},4000);
  });
  return b;
}
function field(labelText,control,id,hint){
  return el('div',{class:'field'},el('label',{class:'lbl',for:id},labelText),control,hint?el('div',{class:'hint'},hint):null);
}

/* ---------- janelas ---------- */
var stack=[];
function openSheet(o){
  var prev=document.activeElement,n=stack.length,hid='sh'+n+uid();
  var ov=el('div',{class:'overlay',style:'z-index:'+(100+n*2)});
  var sheet=el('div',{class:'sheet',role:'dialog','aria-modal':'true','aria-labelledby':hid,tabindex:'-1'});
  var api={ov:ov,sheet:sheet,close:function(){
    if(!ov.isConnected) return;
    ov.remove();
    var i=stack.indexOf(api);if(i>=0) stack.splice(i,1);
    if(!stack.length) document.documentElement.classList.remove('lock');
    if(o.onClose) o.onClose();
    if(prev&&prev.focus&&prev.isConnected) prev.focus();
  }};
  sheet.append(
    el('div',{class:'sheet-head'},el('h2',{id:hid},o.title),el('button',{class:'tb',type:'button','aria-label':'Fechar',onclick:function(){api.close();}},icon('x'))),
    el('div',{class:'sheet-body'},o.body)
  );
  if(o.footer) sheet.append(el('div',{class:'sheet-foot'},o.footer));
  ov.append(sheet);
  ov.addEventListener('mousedown',function(e){if(e.target===ov) api.close();});
  document.body.append(ov);
  document.documentElement.classList.add('lock');
  stack.push(api);
  setTimeout(function(){
    var f=sheet.querySelector('input:not([type=file]):not([type=color]):not([type=radio]),textarea,[contenteditable="true"]');
    (f||sheet).focus();
  },0);
  return api;
}
document.addEventListener('keydown',function(e){
  if(!stack.length) return;
  var top=stack[stack.length-1];
  if(e.key==='Escape'){top.close();return;}
  if(e.key==='Tab'){
    var f=Array.prototype.slice.call(top.sheet.querySelectorAll('button,input,textarea,[contenteditable="true"],[tabindex="0"]')).filter(function(x){return !x.disabled&&x.offsetParent!==null&&x.type!=='radio';});
    if(!f.length) return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
});

/* ---------- escolher filmes ---------- */
function openFilmPicker(o){
  var sel=new Set(o.selected||[]),q='';
  var grid=el('div',{class:'pick-grid'});
  var sid='pq'+uid();
  var search=el('input',{class:'in',type:'search',id:sid,placeholder:'Buscar pelo título ou ano','aria-label':'Buscar filme',autocomplete:'off'});
  var api;
  function paint(){
    grid.replaceChildren();
    var list=state.films.filter(function(f){return (f.title.toLowerCase()+' '+f.year).indexOf(q)>=0;});
    if(!list.length) grid.append(el('p',{class:'muted'},'Nenhum filme com esse nome. Adicione logo abaixo.'));
    list.forEach(function(f){
      var on=sel.has(f.id);
      var b=el('button',{type:'button',class:'pick','aria-pressed':on?'true':'false'},posterEl(f),el('span',{class:'cap'},f.title));
      b.addEventListener('click',function(){
        if(!o.multi){api.close();o.onDone([f.id]);return;}
        if(sel.has(f.id)){sel.delete(f.id);b.setAttribute('aria-pressed','false');}
        else{sel.add(f.id);b.setAttribute('aria-pressed','true');}
        count.textContent=sel.size?('Confirmar ('+sel.size+')'):'Confirmar';
      });
      grid.append(b);
    });
  }
  search.addEventListener('input',function(){q=search.value.trim().toLowerCase();paint();});

  var nid=uid(),tin=el('input',{class:'in',id:'nt'+nid,maxlength:'120',placeholder:'Ex.: O Hobbit'});
  var yin=el('input',{class:'in',id:'ny'+nid,type:'number',min:'1888',max:'2100',placeholder:'2012',inputmode:'numeric'});
  var gin=el('input',{class:'in',id:'ng'+nid,maxlength:'120',placeholder:'Ex.: Drama, Romance, Comédia'});
  var sin=el('textarea',{class:'in',id:'ns'+nid,rows:'3',maxlength:'600',placeholder:'Resumo da história do filme (opcional)'});
  var cover='',cname=el('span',{class:'muted sm'},'Sem pôster (uso uma capa colorida)');
  var nerr=el('div',{class:'err',role:'alert'});
  var form=el('div',{class:'newfilm',hidden:true},
    el('div',{class:'two'},field('Título',tin,'nt'+nid),field('Ano',yin,'ny'+nid)),
    field('Gênero(s)',gin,'ng'+nid,'Separe por vírgula se tiver mais de um.'),
    field('Sinopse',sin,'ns'+nid),
    el('div',{class:'imgrow'},
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){pickImage({w:300,h:450,crop:true,q:0.8},function(d){cover=d;cname.textContent='Pôster escolhido';});}},'Escolher pôster'),
      cname),
    nerr,
    el('div',{class:'sheet-foot inline'},
      el('button',{type:'button',class:'btn primary sm',onclick:async function(){
        var t=tin.value.trim();
        if(!t){nerr.textContent='Digite o título do filme.';tin.focus();return;}
        var yr=yin.value?parseInt(yin.value,10):null;
        var gen=gin.value.trim();
        var syn=sin.value.trim();
        var f={id:'f_'+uid(),title:t,year:yr,poster:cover,posters:[],synopsis:syn,genre:gen};
        var ins=await sb.from('films').insert({id:f.id,title:f.title,year:yr,poster:cover,synopsis:syn,genre:gen});
        if(ins.error){nerr.textContent='Erro ao salvar filme: '+ins.error.message;return;}
        state.films.push(f);
        tin.value='';yin.value='';gin.value='';sin.value='';cover='';cname.textContent='Sem pôster (uso uma capa colorida)';nerr.textContent='';form.hidden=true;
        if(!o.multi){api.close();o.onDone([f.id]);return;}
        sel.add(f.id);count.textContent='Confirmar ('+sel.size+')';paint();toast('Filme adicionado ao catálogo.');
      }},'Adicionar filme')));
  var toggle=el('button',{type:'button',class:'btn ghost sm mt16',onclick:function(){form.hidden=!form.hidden;if(!form.hidden)tin.focus();}},'Não achou? Adicionar um filme');
  var count=el('button',{type:'button',class:'btn primary',onclick:function(){api.close();o.onDone(Array.from(sel));}},sel.size?('Confirmar ('+sel.size+')'):'Confirmar');
  var foot=[el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar')];
  if(o.multi) foot.push(count);
  api=openSheet({title:o.title,body:el('div',null,search,grid,toggle,form),footer:foot});
  paint();
}

/* ---------- escolher o pôster do filme no seu perfil ---------- */
function openPosterPicker(f,current,onDone){
  var api,grid=el('div',{class:'pick-grid'});
  function tile(src,label){
    var shown={id:f.id,title:f.title,year:f.year,poster:src||f.poster};
    var b=el('button',{type:'button',class:'pick','aria-pressed':((current||'')===src)?'true':'false'},posterEl(shown),el('span',{class:'cap'},label));
    b.addEventListener('click',function(){api.close();onDone(src);});
    return b;
  }
  grid.append(tile('','Padrão'));
  (f.posters||[]).forEach(function(src,i){grid.append(tile(src,'Opção '+(i+1)));});
  var body=el('div',null,
    el('p',{class:'muted sm mb16'},'Escolha qual pôster de '+f.title+' aparece no seu perfil e nas suas resenhas.'),
    grid,
    el('button',{type:'button',class:'btn ghost sm mt16',onclick:function(){
      pickImage({w:300,h:450,crop:true,q:0.8},function(d){api.close();onDone(d);});
    }},'Enviar minha própria imagem'));
  api=openSheet({title:'Pôster do filme',body:body,footer:[el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar')]});
}

async function setCustomPoster(a,filmId,src){
  if(src){
    var up=await sb.from('film_posters').upsert({handle:a.id,film_id:filmId,poster:src});
    if(up.error){toast('Erro ao salvar pôster: '+up.error.message);return false;}
    a.posters[filmId]=src;
    var f=film(filmId);
    if(f){
      addPosterOption(f,src);
      if(!f.poster){
        var fupd=await sb.from('films').update({poster:src}).eq('id',filmId);
        if(!fupd.error) f.poster=src;
      }
    }
  }else{
    var del=await sb.from('film_posters').delete().eq('handle',a.id).eq('film_id',filmId);
    if(del.error){toast('Erro ao remover pôster: '+del.error.message);return false;}
    delete a.posters[filmId];
  }
  return true;
}

/* ---------- resenha ---------- */
function starInput(get,set){
  var wrap=el('div',{class:'sinput'}),read=el('span',{class:'sread'}),stars=[];
  function pick(v){set(get()===v?0:v);paint();}
  for(var i=1;i<=5;i++){
    (function(i){
      var s=el('span',{class:'si'},
        el('span',{class:'star','aria-hidden':'true'},'★'),
        el('button',{type:'button',class:'h l','aria-label':fmtRating(i-0.5)+' estrelas',onclick:function(){pick(i-0.5);}}),
        el('button',{type:'button',class:'h r','aria-label':i+(i===1?' estrela':' estrelas'),onclick:function(){pick(i);}}));
      stars.push(s);wrap.append(s);
    })(i);
  }
  function paint(){
    var r=get();
    stars.forEach(function(s,idx){var n=idx+1;s.firstChild.className='star'+(r>=n?' on':r>=n-0.5?' half':'');});
    read.textContent=r?fmtRating(r)+' de 5':'sem nota';
  }
  wrap.append(read);paint();
  return wrap;
}
function openReviewSheet(o){
  o=o||{};
  var a=cur(),rv=o.review||null;
  var draft={filmId:rv?rv.filmId:(o.filmId||null),rating:rv?rv.rating:0,poster:''};
  draft.poster=(draft.filmId&&a.posters[draft.filmId])||'';
  var filmBox=el('div',{class:'filmbox'});
  function paintFilm(){
    filmBox.replaceChildren();
    var f=film(draft.filmId);
    if(f) filmBox.append(el('div',{class:'mini'},posterEl(f)),el('div',null,el('strong',null,f.title),f.year?el('div',{class:'muted sm'},String(f.year)):null));
    else filmBox.append(el('span',{class:'muted'},'Nenhum filme escolhido'));
    filmBox.append(el('button',{type:'button',class:'btn ghost sm',onclick:function(){
      openFilmPicker({title:'Escolher filme',multi:false,onDone:function(ids){draft.filmId=ids[0];draft.poster=a.posters[draft.filmId]||'';paintFilm();paintPoster();}});
    }},f?'Trocar filme':'Escolher filme'));
  }
  paintFilm();
  var posterBox=el('div',{class:'filmbox'});
  function paintPoster(){
    posterBox.replaceChildren();
    var f=film(draft.filmId);
    if(!f){posterBox.append(el('span',{class:'muted sm'},'Escolha o filme primeiro.'));return;}
    var pf={id:f.id,title:f.title,year:f.year,poster:draft.poster||f.poster};
    posterBox.append(el('div',{class:'mini'},posterEl(pf)),
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){
        openPosterPicker(f,draft.poster,function(src){draft.poster=src;paintPoster();});
      }},'Escolher pôster'));
  }
  paintPoster();
  var did='rd'+uid(),dateIn=el('input',{class:'in',type:'date',id:did,value:rv?rv.date:today()});
  var ed=richEditor(rv?rv.textHTML:'',{label:'Texto da resenha',placeholder:'O que você achou? Selecione palavras e pinte com a cor que quiser.'});
  var err=el('div',{class:'err',role:'alert'});
  var api;
  async function submit(){
    if(!draft.filmId){err.textContent='Escolha o filme que você está resenhando.';return;}
    var d=dateIn.value||today();
    var html=ed.html();
    if(rv){
      var upd=await sb.from('reviews').update({film_id:draft.filmId,rating:draft.rating,watched_on:d,text_html:html}).eq('id',rv.id);
      if(upd.error){err.textContent='Erro ao atualizar: '+upd.error.message;return;}
      rv.filmId=draft.filmId;rv.rating=draft.rating;rv.date=d;rv.textHTML=html;
    }else{
      var nid='r_'+uid();
      var ins=await sb.from('reviews').insert({id:nid,handle:a.id,film_id:draft.filmId,rating:draft.rating,watched_on:d,text_html:html});
      if(ins.error){err.textContent='Erro ao publicar: '+ins.error.message;return;}
      a.reviews.push({id:nid,filmId:draft.filmId,rating:draft.rating,date:d,textHTML:html});
      var wi=a.watchlist.indexOf(draft.filmId);
      if(wi>=0){
        await sb.from('watchlist').delete().eq('handle',a.id).eq('film_id',draft.filmId);
        a.watchlist.splice(wi,1);
      }
    }
    await setCustomPoster(a,draft.filmId,draft.poster);
    api.close();
    if(ui.page==='perfil'){ui.viewId=a.id;ui.tab='resenhas';ui.openList=null;}
    render();
    toast(rv?'Resenha atualizada.':'Resenha publicada.');
  }
  var body=el('div',null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Filme'),filmBox),
    el('div',{class:'field'},el('span',{class:'lbl'},'Pôster no seu perfil'),posterBox,el('div',{class:'hint'},'O pôster escolhido aparece no seu perfil e nas suas resenhas.')),
    el('div',{class:'field'},el('span',{class:'lbl'},'Sua nota'),starInput(function(){return draft.rating;},function(v){draft.rating=v;})),
    field('Data em que assistiu',dateIn,did),
    el('div',{class:'field'},el('span',{class:'lbl'},'Resenha'),ed.node),
    err);
  api=openSheet({title:rv?'Editar resenha':'Nova resenha',body:body,footer:[
    el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
    el('button',{type:'button',class:'btn primary',onclick:submit},'Salvar resenha')]});
}

/* ---------- lista ---------- */
function openListSheet(list){
  var a=cur(),draft={items:list?list.items.slice():[],ranked:list?!!list.ranked:false};
  var tid='lt'+uid(),rid='lr'+uid();
  var tin=el('input',{class:'in',id:tid,maxlength:'80',value:list?list.title:'',placeholder:'Ex.: Filmes para uma noite de taverna'});
  var rankIn=el('input',{type:'checkbox',id:rid,checked:draft.ranked});
  rankIn.addEventListener('change',function(){draft.ranked=rankIn.checked;paint();});
  var ed=richEditor(list?list.descHTML:'',{label:'Descrição da lista',placeholder:'Conte do que se trata a lista.'});
  var box=el('div',{class:'pick-grid flush'});
  var err=el('div',{class:'err',role:'alert'});
  function move(idx,dir){
    var to=idx+dir;
    if(to<0||to>=draft.items.length) return;
    var tmp=draft.items[idx];draft.items[idx]=draft.items[to];draft.items[to]=tmp;
    paint();
  }
  function paint(){
    box.replaceChildren();
    if(!draft.items.length) box.append(el('p',{class:'muted span-all'},'Nenhum filme ainda.'));
    draft.items.forEach(function(id,i){
      var f=film(id);if(!f) return;
      var x=el('button',{type:'button',class:'xbtn','aria-label':'Tirar '+f.title+' da lista',onclick:function(){draft.items.splice(i,1);paint();}},icon('x'));
      var badge=draft.ranked?el('span',{class:'rank-badge'},String(i+1)):null;
      var ord=el('div',{class:'ord-row'},
        el('button',{type:'button',class:'tb sm','aria-label':'Mover para antes',disabled:i===0,onclick:function(){move(i,-1);}},'←'),
        el('button',{type:'button',class:'tb sm','aria-label':'Mover para depois',disabled:i===draft.items.length-1,onclick:function(){move(i,1);}},'→'));
      box.append(el('div',{class:'favcell'},posterEl(f,a),badge,x,ord));
    });
  }
  paint();
  var api;
  async function submit(){
    var t=tin.value.trim();
    if(!t){err.textContent='Dê um nome para a lista.';tin.focus();return;}
    var desc=ed.html();
    if(list){
      var upd=await sb.from('lists').update({title:t,desc_html:desc,items:draft.items,ranked:draft.ranked}).eq('id',list.id);
      if(upd.error){err.textContent='Erro ao salvar lista: '+upd.error.message;return;}
      list.title=t;list.descHTML=desc;list.items=draft.items;list.ranked=draft.ranked;
    }else{
      var lid='l_'+uid();
      var ins=await sb.from('lists').insert({id:lid,handle:a.id,title:t,desc_html:desc,items:draft.items,ranked:draft.ranked});
      if(ins.error){err.textContent='Erro ao criar lista: '+ins.error.message;return;}
      var l={id:lid,title:t,descHTML:desc,items:draft.items,ranked:draft.ranked};
      a.lists.unshift(l);ui.openList=l.id;
    }
    api.close();ui.page='perfil';ui.viewId=a.id;ui.tab='perfil';ui.openList=null;render();toast(list?'Lista atualizada.':'Lista criada e exibida no seu perfil.');
  }
  var body=el('div',null,
    field('Nome da lista',tin,tid),
    el('label',{class:'check-row',for:rid},rankIn,el('span',null,'Lista numerada (ranking 1, 2, 3… como no Letterboxd)')),
    el('div',{class:'field'},el('span',{class:'lbl'},'Descrição'),ed.node),
    el('div',{class:'field'},el('span',{class:'lbl'},'Filmes da lista'),box,
      el('div',null,el('button',{type:'button',class:'btn ghost sm mt12',onclick:function(){
        openFilmPicker({title:'Adicionar à lista',multi:true,selected:draft.items,onDone:function(ids){draft.items=ids;paint();}});
      }},'Adicionar ou trocar filmes'))),
    err);
  api=openSheet({title:list?'Editar lista':'Nova lista',body:body,footer:[
    el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
    el('button',{type:'button',class:'btn primary',onclick:submit},'Salvar lista')]});
}

/* ---------- editar perfil ---------- */
function openEditProfile(){
  var a=cur();
  var d={avatar:a.avatar,cover:a.cover,favs:a.favorites.slice()};
  while(d.favs.length<4) d.favs.push(null);
  var id=uid();
  var nameIn=el('input',{class:'in',id:'pn'+id,maxlength:'40',value:a.name});
  var handleIn=el('input',{class:'in',id:'ph'+id,maxlength:'24',value:a.handle,disabled:true});
  var locIn=el('input',{class:'in',id:'pl'+id,maxlength:'60',value:a.location,placeholder:'Ex.: Taverna do Corvo Azul, Reino de Aurádia, Nave Estrela-3'});
  var ed=richEditor(a.bioHTML,{label:'Bio',placeholder:'Escreva a bio do seu personagem. Selecione palavras e pinte com a cor que quiser.'});
  var avT=el('div',{class:'thumb'}),cvT=el('div',{class:'thumb wide'}),favBox=el('div',{class:'favs'});
  function paintImgs(){
    avT.replaceChildren();
    if(d.avatar) avT.append(el('img',{src:d.avatar,alt:''}));
    cvT.style.backgroundImage=d.cover?'url("'+d.cover+'")':'none';
  }
  function paintFavs(){
    favBox.replaceChildren();
    for(var i=0;i<4;i++){
      (function(i){
        var f=film(d.favs[i]);
        var cell=el('div',{class:'favcell'});
        cell.append(el('button',{type:'button',class:'slot'+(f?'':' empty'),'aria-label':f?'Favorito '+(i+1)+': '+f.title+'. Trocar':'Escolher favorito '+(i+1),onclick:function(){
          openFilmPicker({title:'Escolher favorito '+(i+1),multi:false,onDone:function(ids){
            d.favs[i]=ids[0];paintFavs();
          }});
        }},f?posterEl(f,a):icon('plus')));
        if(f) cell.append(el('button',{type:'button',class:'xbtn','aria-label':'Tirar '+f.title+' dos favoritos',onclick:function(){
          d.favs[i]=null;paintFavs();
        }},icon('x')));
        favBox.append(cell);
      })(i);
    }
  }
  paintImgs();
  paintFavs();
  var err=el('div',{class:'err',role:'alert'});
  var api;
  async function submit(){
    var n=nameIn.value.trim();
    if(!n){err.textContent='O nome não pode ficar vazio.';nameIn.focus();return;}
    var loc=locIn.value.trim(),bio=ed.html();
    var upd=await sb.from('profiles').update({name:n,location:loc,bio_html:bio,avatar:d.avatar,cover:d.cover,favorites:d.favs}).eq('id',a.id);
    if(upd.error){err.textContent='Erro ao salvar perfil: '+upd.error.message;return;}
    a.name=n;a.location=loc;a.bioHTML=bio;a.avatar=d.avatar;a.cover=d.cover;a.favorites=d.favs.slice();
    api.close();render();toast('Perfil salvo.');
  }
  var body=el('div',null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Foto do perfil'),el('div',{class:'imgrow'},avT,
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){pickImage({w:320,h:320,crop:true,q:0.85},function(x){d.avatar=x;paintImgs();});}},'Escolher foto'),
      d.avatar?el('button',{type:'button',class:'btn ghost sm',onclick:function(){d.avatar='';paintImgs();}},'Tirar foto'):null)),
    el('div',{class:'field'},el('span',{class:'lbl'},'Capa'),el('div',{class:'imgrow'},cvT,
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){pickImage({w:1500,h:900,q:0.78},function(x){d.cover=x;paintImgs();});}},'Escolher capa'),
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){d.cover='';paintImgs();}},'Usar capa padrão'))),
    el('div',{class:'field'},el('span',{class:'lbl'},'Filmes favoritos (até 4)'),favBox,el('div',{class:'hint'},'Toque em um espaço para escolher ou trocar, ou no × para remover.')),
    el('div',{class:'two'},field('Nome do personagem',nameIn,'pn'+id),field('@arroba',handleIn,'ph'+id,'O @arroba é fixo após criar o personagem.')),
    field('Localização do personagem',locIn,'pl'+id,'Pode ser qualquer lugar do seu RPG: uma taverna, um reino, uma nave.'),
    el('div',{class:'field'},el('span',{class:'lbl'},'Bio'),ed.node),
    err);
  api=openSheet({title:'Editar perfil',body:body,footer:[
    el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
    el('button',{type:'button',class:'btn primary',onclick:submit},'Salvar perfil')]});
}
function uniqueHandle(base){
  var b=(slug(base)||'viajante').slice(0,20),h=b,n=1;
  while(state.accounts.some(function(x){return x.id===h;})){n++;h=b+n;}
  return h;
}

/* ---------- cores e fonte ---------- */
function openCustomize(){
  var a=cur(),draft={bg:a.theme.bg,accent:a.theme.accent,font:a.font==='type'?'type':'cool'},saved=false;
  var id=uid();
  function preview(){applyTheme({theme:{bg:draft.bg,accent:draft.accent},font:draft.font});syncPresets();}
  var presetBtns=[];
  var presets=el('div',{class:'presets'});
  PRESETS.forEach(function(p){
    var b=el('button',{type:'button',class:'preset','aria-pressed':'false'},
      el('div',{class:'chip',style:'background:'+p.bg},el('i',{style:'background:'+p.accent})),el('span',null,p.n));
    b.addEventListener('click',function(){draft.bg=p.bg;draft.accent=p.accent;bgIn.value=p.bg;acIn.value=p.accent;preview();});
    presetBtns.push([b,p]);presets.append(b);
  });
  function syncPresets(){presetBtns.forEach(function(x){x[0].setAttribute('aria-pressed',(x[1].bg===draft.bg&&x[1].accent===draft.accent)?'true':'false');});}
  var bgIn=el('input',{type:'color',id:'cb'+id,value:draft.bg});
  var acIn=el('input',{type:'color',id:'ca'+id,value:draft.accent});
  bgIn.addEventListener('input',function(){draft.bg=bgIn.value;preview();});
  acIn.addEventListener('input',function(){draft.accent=acIn.value;preview();});
  function radio(val,title,sample,cls){
    var inp=el('input',{type:'radio',name:'ft'+id,value:val});
    if(draft.font===val) inp.checked=true;
    inp.addEventListener('change',function(){draft.font=val;preview();});
    return el('label',null,inp,el('span',{class:'s1 '+cls},title),el('span',{class:'muted sm '+cls},sample));
  }
  var body=el('div',null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Combinações prontas'),presets),
    el('div',{class:'pickers'},
      el('div',{class:'field'},el('label',{class:'lbl',for:'cb'+id},'Cor do fundo'),el('div',{class:'colorfield'},bgIn)),
      el('div',{class:'field'},el('label',{class:'lbl',for:'ca'+id},'Cor de destaque'),el('div',{class:'colorfield'},acIn))),
    el('div',{class:'field'},el('span',{class:'lbl'},'Fonte do site'),
      el('div',{class:'radio'},
        radio('cool','Coolvetica','Limpa e arredondada','f-cool'),
        radio('type','Typewriter','Máquina de escrever','f-type')),
      el('div',{class:'hint'},'A Coolvetica aparece se estiver instalada no seu aparelho. Sem ela, uso a Archivo, que é parecida.')),
    el('p',{class:'muted sm'},'Para pintar palavras da bio e das resenhas, selecione o trecho no editor e escolha a cor na barra acima do texto.'));
  syncPresets();
  var api=openSheet({title:'Cores e fonte',body:body,onClose:function(){if(!saved) applyTheme(themed());},footer:[
    el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
    el('button',{type:'button',class:'btn primary',onclick:async function(){
      var upd=await sb.from('profiles').update({theme_bg:draft.bg,theme_accent:draft.accent,font:draft.font}).eq('id',a.id);
      if(upd.error){toast('Erro ao salvar visual: '+upd.error.message);return;}
      a.theme={bg:draft.bg,accent:draft.accent};a.font=draft.font;saved=true;api.close();render();toast('Visual salvo.');
    }},'Salvar visual')]});
}

/* ---------- contas e personagens ---------- */
function switchTo(id){
  state.currentId=id;
  if(session) localStorage.setItem('letterauradon.cur.'+session.user.id,id);
  ui.page='inicio';ui.viewId=id;ui.tab='perfil';ui.openList=null;
  render();window.scrollTo({top:0});
}
async function createCharacter(name,rawHandle){
  var h=uniqueHandle(slug(rawHandle)||slug(name));
  var row={id:h,owner:session.user.id,name:name,bio_html:'',location:'',avatar:'',cover:'',theme_bg:DEF.bg,theme_accent:DEF.accent,font:'cool',favorites:[null,null,null,null]};
  var ins=await sb.from('profiles').insert(row);
  if(ins.error) return {error:ins.error.message};
  var acc={id:h,owner:session.user.id,name:name,handle:h,avatar:'',cover:'',location:'',bioHTML:'',font:'cool',theme:{bg:DEF.bg,accent:DEF.accent},following:[],favorites:[null,null,null,null],watchlist:[],lists:[],reviews:[],posters:{}};
  state.accounts.push(acc);
  return {acc:acc};
}
function openAccounts(){
  var id=uid(),api;
  var listBox=el('div');
  function paint(){
    listBox.replaceChildren();
    var mine=myAccounts();
    mine.forEach(function(a){
      var isCur=a.id===state.currentId;
      var row=el('div',{class:'acc-row'},avatarEl(a,44),
        el('div',{class:'pinfo'},el('strong',null,a.name,isCur?el('span',{class:'tag'},'ativa'):null),el('div',{class:'sub'},'@'+a.handle)));
      if(!isCur) row.append(el('button',{type:'button',class:'btn ghost sm',onclick:function(){api.close();switchTo(a.id);toast('Você está em '+a.name+'.');}},'Usar'));
      if(mine.length>1) row.append(dangerBtn('Remover','Confirmar',function(){removeAcc(a.id);}));
      listBox.append(row);
    });
  }
  async function removeAcc(rid){
    var del=await sb.from('profiles').delete().eq('id',rid);
    if(del.error){toast('Erro ao remover: '+del.error.message);return;}
    state.accounts=state.accounts.filter(function(x){return x.id!==rid;});
    state.accounts.forEach(function(x){x.following=x.following.filter(function(f){return f!==rid;});});
    var mine=myAccounts();
    if(state.currentId===rid) state.currentId=mine[0].id;
    if(ui.viewId===rid) ui.viewId=state.currentId;
    render();paint();toast('Personagem removido.');
  }
  var nameIn=el('input',{class:'in',id:'an'+id,maxlength:'40',placeholder:'Nome do personagem'});
  var handIn=el('input',{class:'in',id:'ah'+id,maxlength:'24',placeholder:'arroba',autocapitalize:'none'});
  var touched=false;
  handIn.addEventListener('input',function(){touched=true;});
  nameIn.addEventListener('input',function(){if(!touched) handIn.value=slug(nameIn.value);});
  var err=el('div',{class:'err',role:'alert'});
  async function create(){
    var n=nameIn.value.trim();
    if(!n){err.textContent='Digite o nome do personagem.';nameIn.focus();return;}
    var res=await createCharacter(n,handIn.value);
    if(res.error){err.textContent=res.error;return;}
    api.close();switchTo(res.acc.id);
    toast('Personagem criado. Toque em Editar perfil para personalizar.');
  }
  var body=el('div',null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Seus personagens nesta conta'),listBox),
    el('h3',{class:'subhead'},'Novo personagem'),
    el('div',{class:'two'},field('Nome do personagem',nameIn,'an'+id),field('@arroba',handIn,'ah'+id)),
    err,
    el('div',{class:'actions start'},
      el('button',{type:'button',class:'btn primary',onclick:create},'Criar personagem'),
      el('button',{type:'button',class:'btn ghost',onclick:async function(){
        api.close();
        await sb.auth.signOut();
        session=null;state.accounts=[];state.currentId=null;render();
      }},'Sair da conta')));
  api=openSheet({title:'Personagens e conta',body:body});
  paint();
}

/* ---------- ações ---------- */
async function toggleFollow(pid){
  var me=cur(),i=me.following.indexOf(pid);
  if(i>=0){
    var del=await sb.from('follows').delete().eq('from_handle',me.id).eq('to_handle',pid);
    if(del.error){toast('Erro: '+del.error.message);return;}
    me.following.splice(i,1);
  }else{
    var ins=await sb.from('follows').insert({from_handle:me.id,to_handle:pid});
    if(ins.error){toast('Erro: '+ins.error.message);return;}
    me.following.push(pid);
  }
  render();
}
function openInicio(){ui.page='inicio';ui.filmId=null;render();window.scrollTo({top:0});}
function openProfile(id){ui.page='perfil';ui.viewId=id;ui.tab='perfil';ui.openList=null;render();window.scrollTo({top:0});}
function setTab(t){ui.tab=t;ui.openList=null;renderMain();}
function followBtn(p){
  var on=cur().following.indexOf(p.id)>=0;
  return el('button',{type:'button',class:'btn sm '+(on?'ghost':'primary'),'aria-pressed':on?'true':'false',onclick:function(){toggleFollow(p.id);}},on?'Seguindo':'Seguir');
}

/* ---------- telas de login e primeiro personagem ---------- */
function renderAuth(){
  applyTheme({theme:DEF,font:'cool'});
  $('#topbar').replaceChildren();
  var m=$('#main');
  var id=uid(),mode=ui.authMode;
  var emailIn=el('input',{class:'in',type:'email',id:'em'+id,placeholder:'seuemail@exemplo.com',autocomplete:'email'});
  var passIn=el('input',{class:'in',type:'password',id:'pw'+id,placeholder:'Mínimo 6 caracteres',autocomplete:mode==='login'?'current-password':'new-password'});
  var err=el('div',{class:'err',role:'alert'});
  var subBtn=el('button',{type:'submit',class:'btn primary'},mode==='login'?'Entrar':'Criar conta');

  var form=el('form',{onsubmit:async function(e){
    e.preventDefault();
    err.textContent='';
    var em=emailIn.value.trim(),pw=passIn.value;
    if(!em||!pw){err.textContent='Preencha e-mail e senha.';return;}
    subBtn.disabled=true;
    subBtn.textContent=mode==='login'?'Entrando...':'Criando conta...';
    var res=mode==='login'
      ?await sb.auth.signInWithPassword({email:em,password:pw})
      :await sb.auth.signUp({email:em,password:pw});
    subBtn.disabled=false;
    subBtn.textContent=mode==='login'?'Entrar':'Criar conta';
    if(res.error){err.textContent=res.error.message;return;}
    if(!res.data.session){
      err.textContent='Conta criada! Verifique seu e-mail para confirmar antes de entrar.';
      return;
    }
    session=res.data.session;
    m.replaceChildren(el('div',{class:'loading-box'},'Carregando Letterauradon...'));
    await syncAll();
    render();
  }},
    field('E-mail',emailIn,'em'+id),
    field('Senha',passIn,'pw'+id),
    err,
    subBtn
  );

  var card=el('div',{class:'auth-card'},
    el('div',{class:'auth-brand'},el('span',{class:'ic brand-mark',html:BRAND_MARK}),el('span',null,'letter',el('b',null,'aura'),'don')),
    el('p',{class:'auth-sub'},'Rede de resenhas de filmes do Reino de Auradon'),
    el('div',{class:'auth-tabs'},
      el('button',{type:'button','aria-pressed':mode==='login'?'true':'false',onclick:function(){ui.authMode='login';renderAuth();}},'Entrar'),
      el('button',{type:'button','aria-pressed':mode==='signup'?'true':'false',onclick:function(){ui.authMode='signup';renderAuth();}},'Criar conta')),
    form
  );
  m.replaceChildren(el('div',{class:'auth-wrap'},card));
}

function renderOnboarding(){
  applyTheme({theme:DEF,font:'cool'});
  $('#topbar').replaceChildren();
  var m=$('#main'),id=uid();
  var nameIn=el('input',{class:'in',id:'obn'+id,maxlength:'40',placeholder:'Ex.: Kael Dourado'});
  var handIn=el('input',{class:'in',id:'obh'+id,maxlength:'24',placeholder:'kaeldourado',autocapitalize:'none'});
  var touched=false;
  handIn.addEventListener('input',function(){touched=true;});
  nameIn.addEventListener('input',function(){if(!touched) handIn.value=slug(nameIn.value);});
  var err=el('div',{class:'err',role:'alert'});
  var btn=el('button',{type:'submit',class:'btn primary'},'Começar no Letterauradon');

  var form=el('form',{onsubmit:async function(e){
    e.preventDefault();
    err.textContent='';
    var n=nameIn.value.trim();
    if(!n){err.textContent='Digite o nome do seu personagem.';nameIn.focus();return;}
    btn.disabled=true;btn.textContent='Criando...';
    var res=await createCharacter(n,handIn.value);
    btn.disabled=false;btn.textContent='Começar no Letterauradon';
    if(res.error){err.textContent=res.error;return;}
    switchTo(res.acc.id);
    toast('Bem-vindo ao Letterauradon!');
  }},
    field('Nome do primeiro personagem',nameIn,'obn'+id),
    field('@arroba',handIn,'obh'+id,'Letras minúsculas, números, ponto e sublinhado.'),
    err,
    btn
  );

  var card=el('div',{class:'auth-card'},
    el('div',{class:'auth-brand'},el('span',{class:'ic brand-mark',html:BRAND_MARK}),el('span',null,'letter',el('b',null,'aura'),'don')),
    el('p',{class:'auth-sub'},'Crie seu primeiro personagem para entrar na comunidade.'),
    form,
    el('div',{class:'actions mt16'},el('button',{type:'button',class:'btn ghost sm',onclick:async function(){
      await sb.auth.signOut();session=null;render();
    }},'Sair desta conta'))
  );
  m.replaceChildren(el('div',{class:'auth-wrap'},card));
}

/* ---------- telas principais ---------- */
function renderTop(){
  var me=cur(),bar=$('#topbar');
  bar.replaceChildren();
  var brand=el('button',{type:'button',class:'brand','aria-label':'Letterauradon, ir para o início',onclick:openInicio},
    el('span',{class:'ic brand-mark',html:BRAND_MARK}),
    el('span',null,'letter',el('b',null,'aura'),'don'));
  var inner=el('div',{class:'topbar-in wrap'},brand,el('span',{class:'spacer'}));
  if(ui.page!=='perfil'||isOwn()) inner.append(el('button',{type:'button',class:'btn ghost sm','aria-label':'Cores e fonte',onclick:openCustomize},'Cores'));
  inner.append(el('button',{type:'button',class:'acct-btn','aria-label':'Personagens e conta. Ativo: '+me.name,onclick:openAccounts},avatarEl(me,34),el('span',{class:'nm'},me.name)));
  var onIni=ui.page==='inicio',onFil=ui.page==='filmes',onPer=ui.page==='perfis';
  var nav=el('div',{class:'gut'},el('div',{class:'wrap subnav',role:'navigation','aria-label':'Seções do site'},
    el('button',{type:'button','aria-current':onIni?'page':null,onclick:openInicio},'Início'),
    el('button',{type:'button','aria-current':onFil?'page':null,onclick:function(){ui.page='filmes';ui.filmId=null;render();window.scrollTo({top:0});}},'Filmes'),
    el('button',{type:'button','aria-current':onPer?'page':null,onclick:function(){ui.page='perfis';render();window.scrollTo({top:0});}},'Perfis'),
    el('button',{type:'button','aria-current':(ui.page==='perfil'&&isOwn())?'page':null,onclick:function(){openProfile(me.id);}},'Meu perfil')));
  bar.append(el('div',{class:'gut'},inner),nav);
}

/* ---------- tela inicial (estilo Letterboxd) ---------- */
function renderInicio(){
  var me=cur(),m=$('#main');
  var sh=shell(),box=sh.firstChild;

  var greet=el('div',{class:'home-greet'},
    el('p',null,'Bem-vindo de volta, ',
      el('button',{type:'button',class:'link',onclick:function(){openProfile(me.id);}},me.name),
      '. Veja o que a comunidade anda assistindo…'),
    el('button',{type:'button',class:'btn primary sm',onclick:function(){openReviewSheet();}},'+ Registrar filme'));
  box.append(greet);

  /* Atividades recentes de outros usuários */
  var recent=[];
  state.accounts.forEach(function(p){
    if(p.id===me.id) return;
    p.reviews.forEach(function(r){
      var f=film(r.filmId);
      if(f) recent.push({p:p,r:r,f:f});
    });
  });
  recent.sort(function(x,y){return x.r.date<y.r.date?1:x.r.date>y.r.date?-1:0;});

  box.append(sec('Atividades recentes',el('button',{type:'button',class:'btn ghost sm',onclick:function(){ui.page='comunidade';render();window.scrollTo({top:0});}},'Ver tudo')));
  if(!recent.length){
    box.append(el('p',{class:'muted'},'Ainda não há atividades recentes de outros personagens.'));
  }else{
    var rgrid=el('div',{class:'lb-grid'});
    recent.slice(0,12).forEach(function(item){
      var pBtn=el('button',{type:'button',class:'slot','aria-label':item.f.title+' por '+item.p.name,onclick:function(){
        ui.page='filmes';ui.filmId=item.f.id;render();window.scrollTo({top:0});
      }},posterEl(item.f,item.p));
      var who=el('button',{type:'button',class:'lb-who',onclick:function(){openProfile(item.p.id);}},
        avatarEl(item.p,20),
        el('span',null,item.p.name));
      var meta=el('div',{class:'lb-meta'},
        item.r.rating?starsEl(item.r.rating):el('span',{class:'muted sm'},'assistido'),
        hasText(item.r.textHTML)?el('span',{class:'lb-note',title:'Tem resenha escrita'},icon('lines')):null);
      rgrid.append(el('article',{class:'lb-card'},pBtn,who,meta));
    });
    box.append(rgrid);
  }

  /* Filmes mais avaliados */
  var rated=state.films.map(function(f){
    var rt=filmRatings(f.id);
    return {f:f,n:rt.n,avg:rt.avg};
  }).filter(function(x){return x.n>0;});
  rated.sort(function(a,b){
    if(b.avg!==a.avg) return b.avg-a.avg;
    return b.n-a.n;
  });

  box.append(sec('Filmes mais avaliados',el('button',{type:'button',class:'btn ghost sm',onclick:function(){ui.page='filmes';ui.filmId=null;render();window.scrollTo({top:0});}},'Ver catálogo')));
  if(!rated.length){
    box.append(el('p',{class:'muted'},'Nenhum filme avaliado ainda. Dê a primeira nota no catálogo!'));
  }else{
    var fgrid=el('div',{class:'lb-grid'});
    rated.slice(0,12).forEach(function(item){
      var pBtn=el('button',{type:'button',class:'slot','aria-label':'Abrir '+item.f.title,onclick:function(){
        ui.page='filmes';ui.filmId=item.f.id;render();window.scrollTo({top:0});
      }},posterEl(item.f,me));
      var title=el('div',{class:'lb-ftitle'},item.f.title);
      var meta=el('div',{class:'lb-meta'},
        starsEl(Math.round(item.avg*2)/2),
        el('span',{class:'muted sm'},fmtRating(item.avg.toFixed(1))+' ('+item.n+')'));
      fgrid.append(el('article',{class:'lb-card'},pBtn,title,meta));
    });
    box.append(fgrid);
  }

  m.replaceChildren(sh);
}

/* ---------- aba Perfis ---------- */
function renderPerfis(){
  var me=cur(),m=$('#main');
  var sh=shell(),box=sh.firstChild;
  box.append(sec('Perfis'));
  box.append(el('p',{class:'muted mb16'},'Explore todos os personagens cadastrados no Letterauradon e siga quem você quiser.'));
  var sid='ps'+uid();
  var inp=el('input',{class:'in',type:'search',id:sid,value:ui.pq,placeholder:'Buscar por nome, @arroba ou localização','aria-label':'Buscar perfis',autocomplete:'off'});
  var count=el('p',{class:'muted sm count',role:'status'});
  var res=el('div',{class:'people mt14'});
  function paint(){
    res.replaceChildren();
    var q=ui.pq.trim().toLowerCase().replace(/^@/,'');
    var list=state.accounts.filter(function(p){
      return (p.name+' '+p.handle+' '+(p.location||'')).toLowerCase().indexOf(q)>=0;
    });
    count.textContent=list.length+(list.length===1?' perfil':' perfis');
    if(!list.length){
      res.append(el('p',{class:'muted'},'Nenhum personagem encontrado.'));
      return;
    }
    list.forEach(function(p){
      var row=personRow(p);
      if(p.id===me.id) row.append(el('span',{class:'tag'},'você'));
      res.append(row);
    });
  }
  inp.addEventListener('input',function(){ui.pq=inp.value;paint();});
  box.append(inp,count,res);
  paint();
  m.replaceChildren(sh);
}

function profileHead(a,own){
  var cover=el('div',{class:'cover'});
  if(a.cover) cover.style.backgroundImage='url("'+a.cover+'")';
  var cw=el('div',{class:'cover-wrap'},cover);

  var meta=a.location?el('div',{class:'meta-line'},el('span',null,icon('pin'),a.location)):null;
  var bio=hasText(a.bioHTML)?richEl(a.bioHTML,'bio'):null;

  var actions=el('div',{class:'actions start'});
  if(own) actions.append(
    el('button',{type:'button',class:'btn primary sm',onclick:openEditProfile},'Editar perfil')
  );
  else actions.append(followBtn(a));

  var identity=el('div',{class:'phead-id'},
    avatarEl(a,108),
    el('div',{class:'phead-info'},
      el('div',{class:'phead-namerow'},
        el('h1',{class:'pname'},a.name)),
      meta,
      bio,
      actions));

  var favList=a.favorites.map(film).filter(Boolean);
  var favBlock=null;
  if(favList.length){
    var favGrid=el('div',{class:'favs phead-favs'});
    favList.forEach(function(f){
      favGrid.append(el('div',{class:'favcell'},
        el('button',{type:'button',class:'slot','aria-label':'Abrir '+f.title,onclick:function(){
          ui.page='filmes';ui.filmId=f.id;render();window.scrollTo({top:0});
        }},posterEl(f,a))));
    });
    favBlock=el('div',{class:'phead-favwrap'},
      el('div',{class:'phead-favlbl'},'Favoritos'),
      favGrid);
  }

  var films=new Set(a.reviews.map(function(r){return r.filmId;})).size;
  function stat(n,l,fn){return el('button',{type:'button',class:'stat',onclick:fn},el('span',{class:'n'},String(n)),el('span',{class:'l'},l));}
  var stats=el('div',{class:'stats'},
    stat(films,'Filmes',function(){setTab('resenhas');}),
    stat(a.reviews.length,'Resenhas',function(){setTab('resenhas');}),
    stat(a.following.length,'Seguindo',function(){ui.friends='seguindo';setTab('amigos');}),
    stat(followers(a.id).length,'Seguidores',function(){ui.friends='seguidores';setTab('amigos');}));

  var topRow=el('div',{class:'phead-top'},identity);
  var head=el('div',{class:'gut'},el('div',{class:'wrap phead'},topRow,favBlock,stats));
  return el('div',null,cw,head);
}

function tabsEl(a){
  var defs=[['perfil','Perfil',null],['resenhas','Resenhas',a.reviews.length],['listas','Listas',a.lists.length],['watchlist','Watchlist',a.watchlist.length],['amigos','Amigos',a.following.length]];
  var t=el('div',{class:'tabs',role:'tablist','aria-label':'Seções do perfil'});
  defs.forEach(function(d){
    var b=el('button',{type:'button',class:'tab',role:'tab','aria-selected':ui.tab===d[0]?'true':'false',onclick:function(){setTab(d[0]);}},d[1],d[2]?el('sup',null,String(d[2])):null);
    t.append(b);
  });
  t.addEventListener('keydown',function(e){
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft') return;
    var i=defs.map(function(d){return d[0];}).indexOf(ui.tab);
    i=(i+(e.key==='ArrowRight'?1:-1)+defs.length)%defs.length;
    ui.tab=defs[i][0];ui.openList=null;renderMain();
    var nt=$('.tab[aria-selected="true"]');if(nt) nt.focus();
  });
  return el('div',{class:'tabs-wrap gut'},t);
}

function sec(title,right){return el('div',{class:'sec'},el('h2',null,title),right||null);}
function shell(){return el('div',{class:'gut'},el('div',{class:'wrap panel',role:'tabpanel'}));}

function reviewCard(r,acc,o){
  o=o||{};
  var f=film(r.filmId);if(!f) return null;
  var main=el('div',{class:'rev-main'});
  if(o.showAuthor){
    var by=el('div',{class:'by'},avatarEl(acc,24),el('button',{type:'button',class:'link',onclick:function(){openProfile(acc.id);}},acc.name),el('span',null,'resenhou'));
    if(acc.id!==cur().id) by.append(followBtn(acc));
    main.append(by);
  }
  main.append(el('h3',null,f.title,f.year?el('small',null,String(f.year)):null));
  main.append(el('div',{class:'meta'},starsEl(r.rating),el('span',null,fmtDate(r.date))));
  if(hasText(r.textHTML)) main.append(richEl(r.textHTML));
  if(o.own){
    main.append(el('div',{class:'row'},
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){openReviewSheet({review:r});}},'Editar'),
      dangerBtn('Excluir','Confirmar exclusão',async function(){
        var del=await sb.from('reviews').delete().eq('id',r.id);
        if(del.error){toast('Erro ao excluir: '+del.error.message);return;}
        acc.reviews=acc.reviews.filter(function(x){return x.id!==r.id;});render();toast('Resenha excluída.');
      })));
  }
  return el('article',{class:'rev'},posterEl(f,acc),main);
}
function sortedReviews(a){return a.reviews.slice().sort(function(x,y){return x.date<y.date?1:x.date>y.date?-1:0;});}

function listCard(a,l){
  var stack=el('div',{class:'stack'});
  l.items.slice(0,5).forEach(function(id,i){
    var f=film(id);if(!f) return;
    var p=posterEl(f,a);
    if(l.ranked) p.append(el('span',{class:'rank-badge'},String(i+1)));
    stack.append(p);
  });
  if(!stack.children.length) stack.append(el('span',{class:'muted sm'},'Lista vazia'));
  var card=el('article',{class:'lcard'},stack,
    el('h3',null,el('button',{type:'button',class:'link open',onclick:function(){ui.tab='listas';ui.openList=l.id;renderMain();}},l.title)),
    el('div',{class:'muted sm'},(l.ranked?'Ranking · ':'')+l.items.length+(l.items.length===1?' filme':' filmes')));
  if(hasText(l.descHTML)) card.append(el('div',{class:'clamp',html:clean(l.descHTML)}));
  return card;
}

function panelPerfil(a,own,box){
  var rs=sortedReviews(a);
  var revRight=el('div',{class:'row'});
  if(rs.length>3) revRight.append(el('button',{type:'button',class:'btn ghost sm',onclick:function(){setTab('resenhas');}},'Ver todas'));
  if(own) revRight.append(el('button',{type:'button',class:'btn primary sm',onclick:function(){openReviewSheet();}},'+ Nova resenha'));
  box.append(sec('Resenhas recentes',revRight.children.length?revRight:null));
  if(!rs.length) box.append(own?emptyBox('Você ainda não resenhou nenhum filme.','Escrever a primeira resenha',function(){openReviewSheet();}):el('p',{class:'muted'},'Ainda sem resenhas.'));
  rs.slice(0,3).forEach(function(r){var c=reviewCard(r,a,{own:own});if(c) box.append(c);});

  var listRight=el('div',{class:'row'});
  if(a.lists.length>2) listRight.append(el('button',{type:'button',class:'btn ghost sm',onclick:function(){setTab('listas');}},'Ver todas'));
  if(own) listRight.append(el('button',{type:'button',class:'btn primary sm',onclick:function(){openListSheet(null);}},'+ Nova lista'));
  box.append(sec('Listas',listRight.children.length?listRight:null));
  if(!a.lists.length){
    box.append(own?emptyBox('Crie listas temáticas ou rankings dos seus filmes favoritos para aparecerem aqui no seu perfil.','Criar primeira lista',function(){openListSheet(null);}):el('p',{class:'muted'},'Ainda sem listas.'));
  }else{
    var g=el('div',{class:'lists'});
    a.lists.slice(0,4).forEach(function(l){g.append(listCard(a,l));});
    box.append(g);
  }
}
function emptyBox(msg,label,fn){return el('div',{class:'empty-box'},el('p',null,msg),el('button',{type:'button',class:'btn primary',onclick:fn},label));}

function panelResenhas(a,own,box){
  box.append(sec('Resenhas',own?el('button',{type:'button',class:'btn primary sm',onclick:function(){openReviewSheet();}},'Nova resenha'):null));
  var rs=sortedReviews(a);
  if(!rs.length){box.append(own?emptyBox('Escolha um filme, dê a nota e escreva o que achou.','Escrever uma resenha',function(){openReviewSheet();}):el('p',{class:'muted'},'Ainda sem resenhas.'));return;}
  rs.forEach(function(r){var c=reviewCard(r,a,{own:own});if(c) box.append(c);});
}

function panelListas(a,own,box){
  var open=ui.openList?a.lists.filter(function(l){return l.id===ui.openList;})[0]:null;
  if(open){
    box.append(el('button',{type:'button',class:'btn ghost sm back',onclick:function(){ui.openList=null;renderMain();}},'← Listas'));
    box.append(el('h2',{class:'ltitle'},open.title));
    box.append(el('div',{class:'lby'},avatarEl(a,24),el('span',null,'por '+a.name),el('span',null,'· '+open.items.length+(open.items.length===1?' filme':' filmes'))));
    if(hasText(open.descHTML)) box.append(richEl(open.descHTML));
    if(own) box.append(el('div',{class:'actions start'},
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){openListSheet(open);}},'Editar lista'),
      dangerBtn('Excluir lista','Confirmar exclusão',async function(){
        var del=await sb.from('lists').delete().eq('id',open.id);
        if(del.error){toast('Erro ao excluir lista: '+del.error.message);return;}
        a.lists=a.lists.filter(function(l){return l.id!==open.id;});ui.openList=null;render();toast('Lista excluída.');
      })));
    box.append(sec('Filmes'));
    var g=el('div',{class:'grid'});
    open.items.forEach(function(id,i){
      var f=film(id);if(!f) return;
      var p=posterEl(f,a);
      if(open.ranked) p.append(el('span',{class:'rank-badge'},String(i+1)));
      g.append(el('div',{class:'cell'},p,el('div',{class:'cap'},f.title,f.year?el('small',null,String(f.year)):null)));
    });
    if(!g.children.length) box.append(el('p',{class:'muted'},'Esta lista ainda não tem filmes.'));else box.append(g);
    return;
  }
  box.append(sec('Listas',own?el('button',{type:'button',class:'btn primary sm',onclick:function(){openListSheet(null);}},'Nova lista'):null));
  if(!a.lists.length){box.append(own?emptyBox('Monte listas como “Filmes para a campanha de terror” ou “Para chorar na taverna”.','Criar uma lista',function(){openListSheet(null);}):el('p',{class:'muted'},'Ainda sem listas.'));return;}
  var g2=el('div',{class:'lists'});
  a.lists.forEach(function(l){g2.append(listCard(a,l));});
  box.append(g2);
}

async function syncWatchlist(a,ids){
  var toAdd=ids.filter(function(id){return a.watchlist.indexOf(id)<0;});
  var toDel=a.watchlist.filter(function(id){return ids.indexOf(id)<0;});
  if(toAdd.length){
    var ins=await sb.from('watchlist').insert(toAdd.map(function(id){return {handle:a.id,film_id:id};}));
    if(ins.error){toast('Erro na watchlist: '+ins.error.message);return;}
  }
  for(var i=0;i<toDel.length;i++){
    await sb.from('watchlist').delete().eq('handle',a.id).eq('film_id',toDel[i]);
  }
  a.watchlist=ids;
  renderMain();
}

function panelWatchlist(a,own,box){
  box.append(sec('Watchlist',own?el('button',{type:'button',class:'btn primary sm',onclick:function(){
    openFilmPicker({title:'Adicionar à watchlist',multi:true,selected:a.watchlist,onDone:function(ids){syncWatchlist(a,ids);}});
  }},'Adicionar filmes'):null));
  if(!a.watchlist.length){box.append(own?emptyBox('Guarde aqui os filmes que você quer ver depois.','Adicionar filmes',function(){
    openFilmPicker({title:'Adicionar à watchlist',multi:true,selected:[],onDone:function(ids){syncWatchlist(a,ids);}});
  }):el('p',{class:'muted'},'Watchlist vazia.'));return;}
  var g=el('div',{class:'grid'});
  a.watchlist.forEach(function(id){
    var f=film(id);if(!f) return;
    var cell=el('div',{class:'cell'},posterEl(f,a),el('div',{class:'cap'},f.title,f.year?el('small',null,String(f.year)):null));
    if(own) cell.append(el('div',{class:'row'},
      el('button',{type:'button',class:'btn primary sm',onclick:function(){openReviewSheet({filmId:id});}},'Já vi'),
      el('button',{type:'button',class:'btn ghost sm','aria-label':'Tirar '+f.title+' da watchlist',onclick:async function(){
        await sb.from('watchlist').delete().eq('handle',a.id).eq('film_id',id);
        a.watchlist=a.watchlist.filter(function(x){return x!==id;});renderMain();
      }},'Tirar')));
    g.append(cell);
  });
  box.append(g);
}

function personRow(p){
  var row=el('div',{class:'person'},avatarEl(p,48),
    el('div',{class:'pinfo'},
      el('div',null,el('button',{type:'button',class:'link open',onclick:function(){openProfile(p.id);}},p.name)),
      el('div',{class:'sub'},'@'+p.handle+(p.location?' · '+p.location:''))));
  if(p.id!==cur().id) row.append(followBtn(p));
  return row;
}
function panelAmigos(a,own,box){
  var me=cur();
  if(own){
    box.append(sec('Atividade dos amigos'));
    var feed=[];
    me.following.forEach(function(id){var p=getAcc(id);if(p) p.reviews.forEach(function(r){feed.push({p:p,r:r});});});
    feed.sort(function(x,y){return x.r.date<y.r.date?1:x.r.date>y.r.date?-1:0;});
    if(!feed.length) box.append(el('p',{class:'muted'},me.following.length?'Seus amigos ainda não resenharam nada.':'Siga alguém na aba Perfis para ver as resenhas aqui.'));
    feed.slice(0,8).forEach(function(x){var c=reviewCard(x.r,x.p,{showAuthor:true});if(c) box.append(c);});
  }
  var seg=el('div',{class:'seg',role:'group','aria-label':'Mostrar'},
    el('button',{type:'button','aria-pressed':ui.friends==='seguindo'?'true':'false',onclick:function(){ui.friends='seguindo';renderMain();}},'Seguindo'),
    el('button',{type:'button','aria-pressed':ui.friends==='seguidores'?'true':'false',onclick:function(){ui.friends='seguidores';renderMain();}},'Seguidores'));
  box.append(sec(own?'Seus amigos':'Amigos de '+a.name,seg));
  var ppl=ui.friends==='seguindo'?a.following.map(getAcc).filter(Boolean):followers(a.id);
  if(!ppl.length) box.append(el('p',{class:'muted'},ui.friends==='seguindo'?'Ninguém por aqui ainda.':'Ainda sem seguidores.'));
  else{var g=el('div',{class:'people'});ppl.forEach(function(p){g.append(personRow(p));});box.append(g);}
}

function renderMain(){
  var a=viewed(),own=isOwn(),m=$('#main');
  var sh=shell(),box=sh.firstChild;
  var fn={perfil:panelPerfil,resenhas:panelResenhas,listas:panelListas,watchlist:panelWatchlist,amigos:panelAmigos}[ui.tab]||panelPerfil;
  fn(a,own,box);
  m.replaceChildren(profileHead(a,own),tabsEl(a),sh);
}
function renderComunidade(){
  var me=cur(),m=$('#main');
  var sh=shell(),box=sh.firstChild;
  box.append(sec('Comunidade',el('button',{type:'button',class:'btn primary sm',onclick:function(){openReviewSheet();}},'Nova resenha')));
  box.append(el('p',{class:'muted mb16'},'As resenhas de todos os personagens. Toque num nome para ver o perfil e seguir.'));

  var sid='cq'+uid(),oid='co'+uid();
  var inp=el('input',{class:'in',type:'search',id:sid,value:ui.cq,placeholder:'Buscar por filme, personagem ou palavra da resenha','aria-label':'Buscar resenhas',autocomplete:'off'});
  var sort=el('select',{class:'in',id:oid,'aria-label':'Ordenar resenhas'},
    el('option',{value:'recentes',selected:ui.csort==='recentes'},'Mais recentes'),
    el('option',{value:'nota',selected:ui.csort==='nota'},'Melhor nota'));
  var seg=el('div',{class:'seg',role:'group','aria-label':'Quem mostrar'},
    el('button',{type:'button','aria-pressed':ui.cscope==='todos'?'true':'false',onclick:function(){ui.cscope='todos';renderComunidade();}},'Todos'),
    el('button',{type:'button','aria-pressed':ui.cscope==='seguindo'?'true':'false',onclick:function(){ui.cscope='seguindo';renderComunidade();}},'Quem eu sigo'));
  var count=el('p',{class:'muted sm count',role:'status'});
  var res=el('div');
  function paint(){
    res.replaceChildren();
    var q=ui.cq.trim().toLowerCase(),all=[];
    state.accounts.forEach(function(p){
      if(ui.cscope==='seguindo'&&me.following.indexOf(p.id)<0) return;
      p.reviews.forEach(function(r){
        var f=film(r.filmId);if(!f) return;
        if(q&&(f.title+' '+p.name+' '+p.handle+' '+textOf(r.textHTML)).toLowerCase().indexOf(q)<0) return;
        all.push({p:p,r:r});
      });
    });
    all.sort(function(x,y){
      if(ui.csort==='nota'&&x.r.rating!==y.r.rating) return y.r.rating-x.r.rating;
      return x.r.date<y.r.date?1:x.r.date>y.r.date?-1:0;
    });
    count.textContent=all.length+(all.length===1?' resenha':' resenhas');
    if(!all.length){
      res.append(el('p',{class:'muted mt14'},
        (ui.cscope==='seguindo'&&!q)?(me.following.length?'Quem você segue ainda não resenhou nada.':'Você ainda não segue ninguém. Mude para Todos e siga alguém.'):'Nenhuma resenha encontrada.'));
      return;
    }
    all.forEach(function(x){var c=reviewCard(x.r,x.p,{showAuthor:true,own:x.p.id===me.id});if(c) res.append(c);});
  }
  inp.addEventListener('input',function(){ui.cq=inp.value;paint();});
  sort.addEventListener('change',function(){ui.csort=sort.value;paint();});
  box.append(el('div',{class:'filters'},inp,sort),seg,count,res);
  paint();
  m.replaceChildren(sh);
}

/* ---------- aba Filmes ---------- */
function goFilm(id){ui.filmId=id;renderFilmes();window.scrollTo({top:0});}
function filmRatings(id){
  var n=0,sum=0;
  state.accounts.forEach(function(p){p.reviews.forEach(function(r){if(r.filmId===id&&r.rating){n++;sum+=r.rating;}});});
  return {n:n,avg:n?sum/n:0};
}
async function quickRate(f,v){
  var me=cur();
  var t=sortedReviews(me).filter(function(r){return r.filmId===f.id;})[0];
  if(t){
    if(!v&&!hasText(t.textHTML)){
      var del=await sb.from('reviews').delete().eq('id',t.id);
      if(del.error){toast('Erro: '+del.error.message);return;}
      me.reviews=me.reviews.filter(function(r){return r.id!==t.id;});
    }else{
      var upd=await sb.from('reviews').update({rating:v}).eq('id',t.id);
      if(upd.error){toast('Erro: '+upd.error.message);return;}
      t.rating=v;
    }
  }else if(v){
    var nid='r_'+uid(),d=today();
    var ins=await sb.from('reviews').insert({id:nid,handle:me.id,film_id:f.id,rating:v,watched_on:d,text_html:''});
    if(ins.error){toast('Erro: '+ins.error.message);return;}
    me.reviews.push({id:nid,filmId:f.id,rating:v,date:d,textHTML:''});
    var wi=me.watchlist.indexOf(f.id);
    if(wi>=0){
      await sb.from('watchlist').delete().eq('handle',me.id).eq('film_id',f.id);
      me.watchlist.splice(wi,1);
    }
  }
  renderFilmes();
}
async function toggleWatch(f){
  var me=cur(),i=me.watchlist.indexOf(f.id);
  if(i>=0){
    var del=await sb.from('watchlist').delete().eq('handle',me.id).eq('film_id',f.id);
    if(del.error){toast('Erro: '+del.error.message);return;}
    me.watchlist.splice(i,1);
  }else{
    var ins=await sb.from('watchlist').insert({handle:me.id,film_id:f.id});
    if(ins.error){toast('Erro: '+ins.error.message);return;}
    me.watchlist.push(f.id);
  }
  renderFilmes();
}
function openAddFilmSheet(prefill,onDone){
  var id=uid(),cover='',api;
  var tin=el('input',{class:'in',id:'ft'+id,maxlength:'120',value:prefill||''});
  var yin=el('input',{class:'in',id:'fy'+id,type:'number',min:'1888',max:'2100',placeholder:'2012',inputmode:'numeric'});
  var gin=el('input',{class:'in',id:'fg'+id,maxlength:'120',placeholder:'Ex.: Drama, Romance, Comédia'});
  var sin=el('textarea',{class:'in',id:'fs'+id,rows:'3',maxlength:'600',placeholder:'Resumo da história do filme (opcional)'});
  var cname=el('span',{class:'muted sm'},'Sem pôster (uso uma capa colorida)');
  var err=el('div',{class:'err',role:'alert'});
  async function submit(){
    var t=tin.value.trim();
    if(!t){err.textContent='Digite o título do filme.';tin.focus();return;}
    var yr=yin.value?parseInt(yin.value,10):null;
    var gen=gin.value.trim();
    var syn=sin.value.trim();
    var f={id:'f_'+uid(),title:t,year:yr,poster:cover,posters:[],synopsis:syn,genre:gen};
    var ins=await sb.from('films').insert({id:f.id,title:f.title,year:yr,poster:cover,synopsis:syn,genre:gen});
    if(ins.error){err.textContent='Erro ao adicionar: '+ins.error.message;return;}
    state.films.push(f);api.close();onDone(f.id);
  }
  var body=el('div',null,
    el('div',{class:'two'},field('Título',tin,'ft'+id),field('Ano',yin,'fy'+id)),
    field('Gênero(s)',gin,'fg'+id,'Separe por vírgula se tiver mais de um.'),
    field('Sinopse',sin,'fs'+id),
    el('div',{class:'imgrow'},
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){pickImage({w:300,h:450,crop:true,q:0.8},function(d){cover=d;cname.textContent='Pôster escolhido';});}},'Escolher pôster'),
      cname),
    err);
  api=openSheet({title:'Adicionar filme',body:body,footer:[
    el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
    el('button',{type:'button',class:'btn primary',onclick:submit},'Adicionar filme')]});
}
function openEditFilmSheet(f){
  var me=cur(),id=uid(),api;
  var draft={
    poster:f.poster||'',
    myPoster:me.posters[f.id]||'',
    synopsis:f.synopsis||'',
    genre:f.genre||''
  };

  function allPosters(){
    var list=[];
    var base=draft.poster||f.poster||'';
    if(base) list.push(base);
    [f.poster,draft.myPoster].concat(f.posters||[]).forEach(function(src){
      if(src&&list.indexOf(src)<0) list.push(src);
    });
    return list;
  }

  var catThumb=el('div',{class:'filmbox'});
  function paintCat(){
    catThumb.replaceChildren();
    var pf={id:f.id,title:f.title,year:f.year,poster:draft.poster};
    catThumb.append(el('div',{class:'mini'},posterEl(pf)),
      el('button',{type:'button',class:'btn ghost sm',onclick:function(){
        pickImage({w:300,h:450,crop:true,q:0.8},function(src){
          if(draft.poster) addPosterOption(f,draft.poster);
          draft.poster=src;
          paintCat();
          paintMine();
        });
      }},draft.poster?'Alterar capa':'Adicionar capa'));
  }

  var myBox=el('div');
  function paintMine(){
    myBox.replaceChildren();
    var grid=el('div',{class:'pick-grid flush'});
    var opts=allPosters();

    var defSelected=!draft.myPoster;
    grid.append(el('button',{
      type:'button',
      class:'pick',
      'aria-pressed':defSelected?'true':'false',
      onclick:function(){draft.myPoster='';paintMine();}
    },posterEl({id:f.id,title:f.title,year:f.year,poster:draft.poster||f.poster}),el('span',{class:'cap'},'Padrão')));

    opts.forEach(function(src,i){
      if(src===(draft.poster||f.poster)) return;
      grid.append(el('button',{
        type:'button',
        class:'pick',
        'aria-pressed':(draft.myPoster===src)?'true':'false',
        onclick:function(){draft.myPoster=src;paintMine();}
      },posterEl({id:f.id,title:f.title,year:f.year,poster:src}),el('span',{class:'cap'},'Opção '+(i+1))));
    });

    myBox.append(
      grid,
      el('button',{
        type:'button',
        class:'btn ghost sm mt12',
        onclick:function(){
          pickImage({w:300,h:450,crop:true,q:0.8},function(src){
            addPosterOption(f,src);
            draft.myPoster=src;
            paintMine();
          });
        }
      },'Enviar minha própria imagem')
    );
  }

  paintCat();
  paintMine();

  var gin=el('input',{class:'in',id:'eg'+id,maxlength:'120',value:draft.genre,placeholder:'Ex.: Drama, Romance, Comédia'});
  var sin=el('textarea',{class:'in',id:'ef'+id,rows:'5',maxlength:'600',placeholder:'Escreva a sinopse do filme...'},draft.synopsis);
  var err=el('div',{class:'err',role:'alert'});

  async function submit(){
    var txt=sin.value.trim();
    var gen=gin.value.trim();
    var oldPoster=f.poster;
    var upd=await sb.from('films').update({poster:draft.poster,synopsis:txt,genre:gen}).eq('id',f.id);
    if(upd.error){err.textContent='Erro ao salvar: '+upd.error.message;return;}
    if(draft.poster!==oldPoster){
      if(oldPoster) addPosterOption(f,oldPoster);
      f.poster=draft.poster;
    }
    f.synopsis=txt;
    f.genre=gen;
    if(draft.myPoster!==(me.posters[f.id]||'')){
      await setCustomPoster(me,f.id,draft.myPoster);
    }
    api.close();
    renderFilmes();
    toast('Filme atualizado!');
  }

  var body=el('div',null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Capa do catálogo (para todos)'),catThumb),
    el('div',{class:'field'},el('span',{class:'lbl'},'Seu pôster neste filme'),myBox,el('div',{class:'hint'},'Aparece apenas no seu perfil e nas suas resenhas.')),
    field('Gênero(s)',gin,'eg'+id,'Separe por vírgula se tiver mais de um.'),
    field('Sinopse',sin,'ef'+id),
    err);

  api=openSheet({
    title:'Editar filme',
    body:body,
    footer:[
      el('button',{type:'button',class:'btn ghost',onclick:function(){api.close();}},'Cancelar'),
      el('button',{type:'button',class:'btn primary',onclick:submit},'Salvar alterações')
    ]
  });
}
function filmSearch(box){
  var me=cur();
  box.append(sec('Filmes',el('button',{type:'button',class:'btn primary sm',onclick:function(){openAddFilmSheet(ui.fq.trim(),goFilm);}},'Adicionar filme')));
  box.append(el('p',{class:'muted mb16'},'Procure um filme pelo nome ou filtre por gênero, ano e nota.'));

  var sid='fq'+uid();
  var inp=el('input',{class:'in',type:'search',id:sid,value:ui.fq,placeholder:'Buscar filme pelo título ou ano','aria-label':'Buscar filme',autocomplete:'off'});

  var gSet={},ySet={};
  state.films.forEach(function(f){
    filmGenres(f).forEach(function(g){gSet[g]=true;});
    if(f.year) ySet[String(f.year)]=true;
  });
  var genres=Object.keys(gSet).sort(function(a,b){return a.localeCompare(b,'pt-BR');});
  var years=Object.keys(ySet).sort(function(a,b){return Number(b)-Number(a);});

  var gSel=el('select',{class:'in f-sel','aria-label':'Filtrar por gênero'},
    el('option',{value:''},'Gênero: Todos'),
    genres.map(function(g){return el('option',{value:g,selected:ui.fgenre===g},g);}));

  var ySel=el('select',{class:'in f-sel','aria-label':'Filtrar por ano'},
    el('option',{value:''},'Ano: Todos'),
    years.map(function(y){return el('option',{value:y,selected:ui.fyear===y},y);}));

  var rSel=el('select',{class:'in f-sel','aria-label':'Filtrar por nota'},
    el('option',{value:'',selected:ui.frating===''},'Nota: Todas'),
    el('option',{value:'4',selected:ui.frating==='4'},'4+ ★'),
    el('option',{value:'3',selected:ui.frating==='3'},'3+ ★'),
    el('option',{value:'2',selected:ui.frating==='2'},'2+ ★'),
    el('option',{value:'sem',selected:ui.frating==='sem'},'Sem nota'));

  var sSel=el('select',{class:'in f-sel','aria-label':'Ordenar filmes'},
    el('option',{value:'az',selected:ui.fsort==='az'},'Ordem: A–Z'),
    el('option',{value:'ano',selected:ui.fsort==='ano'},'Mais recentes'),
    el('option',{value:'nota',selected:ui.fsort==='nota'},'Melhor nota'));

  var clearBtn=el('button',{type:'button',class:'btn ghost sm',hidden:true,onclick:function(){
    ui.fq='';ui.fgenre='';ui.fyear='';ui.frating='';ui.fsort='az';
    inp.value='';gSel.value='';ySel.value='';rSel.value='';sSel.value='az';
    paint();
  }},'Limpar filtros');

  var count=el('p',{class:'muted sm count',role:'status'});
  var out=el('div');

  function paint(){
    out.replaceChildren();
    var q=ui.fq.trim().toLowerCase();
    var hasFilter=!!(q||ui.fgenre||ui.fyear||ui.frating||ui.fsort!=='az');
    clearBtn.hidden=!hasFilter;

    var list=state.films.map(function(f){
      return {f:f,rt:filmRatings(f.id),gs:filmGenres(f)};
    }).filter(function(item){
      var f=item.f;
      if(q&&(f.title+' '+f.year+' '+(f.genre||'')).toLowerCase().indexOf(q)<0) return false;
      if(ui.fgenre&&item.gs.indexOf(ui.fgenre)<0) return false;
      if(ui.fyear&&String(f.year)!==ui.fyear) return false;
      if(ui.frating==='sem'&&item.rt.n>0) return false;
      if(ui.frating&&ui.frating!=='sem'&&(item.rt.n===0||item.rt.avg<Number(ui.frating))) return false;
      return true;
    });

    list.sort(function(a,b){
      if(ui.fsort==='ano') return (Number(b.f.year)||0)-(Number(a.f.year)||0)||a.f.title.localeCompare(b.f.title,'pt-BR');
      if(ui.fsort==='nota') return (b.rt.avg-a.rt.avg)||(b.rt.n-a.rt.n)||a.f.title.localeCompare(b.f.title,'pt-BR');
      return a.f.title.localeCompare(b.f.title,'pt-BR');
    });

    count.textContent=list.length+(list.length===1?' filme':' filmes');
    if(!list.length){
      out.append(el('div',{class:'empty-box mt16'},
        el('p',null,'Nenhum filme encontrado com esses filtros.'),
        hasFilter
          ?el('button',{type:'button',class:'btn ghost',onclick:function(){clearBtn.click();}},'Limpar filtros')
          :el('button',{type:'button',class:'btn primary',onclick:function(){openAddFilmSheet(ui.fq.trim(),goFilm);}},'Adicionar este filme')));
      return;
    }
    var g=el('div',{class:'grid mt16'});
    list.forEach(function(item){
      var f=item.f;
      g.append(el('div',{class:'cell'},
        el('button',{type:'button',class:'slot','aria-label':'Abrir '+f.title,onclick:function(){goFilm(f.id);}},posterEl(f,me)),
        el('div',{class:'cap'},f.title,f.year?el('small',null,String(f.year)):null)));
    });
    out.append(g);
  }

  inp.addEventListener('input',function(){ui.fq=inp.value;paint();});
  gSel.addEventListener('change',function(){ui.fgenre=gSel.value;paint();});
  ySel.addEventListener('change',function(){ui.fyear=ySel.value;paint();});
  rSel.addEventListener('change',function(){ui.frating=rSel.value;paint();});
  sSel.addEventListener('change',function(){ui.fsort=sSel.value;paint();});

  var bar=el('div',{class:'f-filters'},gSel,ySel,rSel,sSel,clearBtn);
  box.append(inp,bar,count,out);
  paint();
}
function filmPage(f,box){
  var me=cur();
  box.append(el('button',{type:'button',class:'btn ghost sm back',onclick:function(){ui.filmId=null;renderFilmes();window.scrollTo({top:0});}},'← Filmes'));
  var mine=sortedReviews(me).filter(function(r){return r.filmId===f.id;});
  var myRating=0;
  mine.forEach(function(r){if(!myRating&&r.rating) myRating=r.rating;});
  var rt=filmRatings(f.id);
  var community=el('div',{class:'fcommunity'});
  if(rt.n) community.append(starsEl(Math.round(rt.avg*2)/2),el('span',null,fmtRating(rt.avg.toFixed(1))+' de 5 · '+rt.n+(rt.n===1?' nota':' notas')));
  else community.append(el('span',null,'Ainda sem notas'));
  var inWatch=me.watchlist.indexOf(f.id)>=0;
  var info=el('div',{class:'fbody'},
    el('h2',{class:'ftitle'},f.title,f.year?el('span',{class:'fyear'},String(f.year)):null),
    community,
    filmGenres(f).length?el('div',{class:'genre-tags'},filmGenres(f).map(function(g){return el('span',{class:'genre-tag'},g);})):null,
    f.synopsis?el('p',{class:'fsynopsis'},f.synopsis):null,
    el('div',{class:'field'},el('span',{class:'lbl'},'Sua nota'),starInput(function(){return myRating;},function(v){quickRate(f,v);})),
    el('div',{class:'actions start'},
      el('button',{type:'button',class:'btn primary',onclick:function(){openReviewSheet({filmId:f.id});}},'Escrever resenha'),
      el('button',{type:'button',class:'btn ghost'+(inWatch?' on':''),onclick:function(){toggleWatch(f);}},inWatch?'Na watchlist':'Quero ver'),
      el('button',{type:'button',class:'btn ghost',onclick:function(){openEditFilmSheet(f);}},'Editar filme')));
  var pClick=el('button',{
    type:'button',
    class:'slot',
    'aria-label':'Ampliar pôster de '+f.title,
    onclick:function(){openPosterZoom(f,me);}
  },posterEl(f,me));
  box.append(el('div',{class:'fhead'},pClick,info));
  if(mine.length){
    box.append(sec('Suas resenhas'));
    mine.forEach(function(r){var c=reviewCard(r,me,{own:true});if(c) box.append(c);});
  }
  var others=[];
  state.accounts.forEach(function(p){if(p.id!==me.id) p.reviews.forEach(function(r){if(r.filmId===f.id) others.push({p:p,r:r});});});
  others.sort(function(x,y){return x.r.date<y.r.date?1:x.r.date>y.r.date?-1:0;});
  box.append(sec('Resenhas da comunidade'));
  if(!others.length) box.append(el('p',{class:'muted'},'Ainda sem resenhas deste filme.'));
  others.forEach(function(x){var c=reviewCard(x.r,x.p,{showAuthor:true});if(c) box.append(c);});
}
function renderFilmes(){
  var m=$('#main'),sh=shell(),box=sh.firstChild;
  var f=ui.filmId?film(ui.filmId):null;
  if(f) filmPage(f,box);else{ui.filmId=null;filmSearch(box);}
  m.replaceChildren(sh);
}
function render(){
  if(!session){renderAuth();return;}
  if(!cur()){renderOnboarding();return;}
  applyTheme(themed());
  renderTop();
  if(ui.page==='inicio') renderInicio();
  else if(ui.page==='comunidade') renderComunidade();
  else if(ui.page==='filmes') renderFilmes();
  else if(ui.page==='perfis') renderPerfis();
  else renderMain();
}

/* ---------- inicialização ---------- */
(async function init(){
  $('#main').replaceChildren(el('div',{class:'loading-box'},'Carregando Letterauradon...'));
  var s=await sb.auth.getSession();
  session=s.data&&s.data.session;
  if(session) await syncAll();
  render();
})();
})();

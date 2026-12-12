(() => {
  'use strict';

  const KEY = 'libmag_library_v2';
  const oldBooks = JSON.parse(localStorage.getItem('libmag_books') || 'null');
  const colors = [
    ['#a46c52','#e7d5bd','#d7dfd0'], ['#475a50','#d6d9c5','#branch'],
    ['#687481','#d8c9a4','#moon'], ['#755b76','#e3d4e1','#flower'],
    ['#bd825e','#e8d8ba','#sun'], ['#687d72','#dfddd0','#leaf'],
    ['#43586b','#d9c89e','#star'], ['#a46b69','#ead7c8','#wave'],
    ['#7d704f','#e3d1ae','#sun'], ['#6d5d4b','#e6d9c4','#branch'],
    ['#557174','#d9d5bd','#wave'], ['#92765f','#e2d5bd','#flower']
  ];
  const demoBooks = [
    {title:'A vida invisível de Addie LaRue',author:'V. E. Schwab',genre:'Fantasia',year:2020,pages:504,status:'lendo',progress:38,rating:0,coverColor:3,notes:'Uma vida inteira tentando deixar uma marca.',started:isoDate(-12)},
    {title:'Torto arado',author:'Itamar Vieira Junior',genre:'Romance',year:2019,pages:264,status:'lido',progress:100,rating:5,coverColor:1,notes:'Uma história que continua depois da última página.',finished:isoDate(-17)},
    {title:'A ridícula ideia de nunca mais te ver',author:'Rosa Montero',genre:'Ensaio',year:2013,pages:208,status:'quero',progress:0,rating:0,coverColor:4},
    {title:'Kindred: laços de sangue',author:'Octavia E. Butler',genre:'Ficção científica',year:1979,pages:432,status:'lido',progress:100,rating:5,coverColor:6,finished:isoDate(-41)},
    {title:'O livro dos abraços',author:'Eduardo Galeano',genre:'Crônicas',year:1989,pages:272,status:'quero',progress:0,rating:0,coverColor:9},
    {title:'Tudo é rio',author:'Carla Madeira',genre:'Romance',year:2014,pages:210,status:'lido',progress:100,rating:4,coverColor:7,finished:isoDate(-65)},
    {title:'A bolsa amarela',author:'Lygia Bojunga',genre:'Infantojuvenil',year:1976,pages:160,status:'quero',progress:0,rating:0,coverColor:8},
    {title:'Pequeno manual antirracista',author:'Djamila Ribeiro',genre:'Ensaios',year:2019,pages:136,status:'lido',progress:100,rating:4,coverColor:5,finished:isoDate(-83)},
    {title:'O oceano no fim do caminho',author:'Neil Gaiman',genre:'Fantasia',year:2013,pages:208,status:'quero',progress:0,rating:0,coverColor:2},
    {title:'Ideias para adiar o fim do mundo',author:'Ailton Krenak',genre:'Ensaio',year:2019,pages:104,status:'lido',progress:100,rating:5,coverColor:10,finished:isoDate(-102)},
    {title:'A biblioteca da meia-noite',author:'Matt Haig',genre:'Ficção',year:2020,pages:308,status:'quero',progress:0,rating:0,coverColor:0},
    {title:'Mulheres que correm com os lobos',author:'Clarissa Pinkola Estés',genre:'Psicologia',year:1992,pages:576,status:'quero',progress:0,rating:0,coverColor:11}
  ].map((b,i)=>({...b,id:'sample-'+i,isbn:'',favorite:[1,5,9].includes(i),collection:'',format:'Físico',created:Date.now()-(i*86400000),readLog:[]}));

  const stored = JSON.parse(localStorage.getItem(KEY) || 'null');
  const state = {
    books: Array.isArray(stored?.books) ? stored.books : (oldBooks?.length ? oldBooks.map((b,i)=>({...b,id:b.id||'old-'+i,progress:b.progress||0,coverColor:b.color??i%colors.length,format:b.format||'Físico',readLog:b.readLog||[]})) : demoBooks),
    collections: Array.isArray(stored?.collections) ? stored.collections : ['Para reler','Clube do livro'],
    goal: Number(stored?.goal || localStorage.getItem('libmag_goal') || 20),
    activeView:'library', filter:'all', query:'', sort:'recent', layout:'grid', collection:'', filters:{genre:'',rating:0,format:''}, visible:30
  };
  const $ = (sel,root=document) => root.querySelector(sel);
  const $$ = (sel,root=document) => [...root.querySelectorAll(sel)];
  const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => new Date().toISOString().slice(0,10);
  const formatDate = value => value ? new Date(value+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'}) : '';
  const statusLabels = {lendo:'Lendo',quero:'Quero ler',lido:'Concluído'};
  const covers = ['❧','✳','◌','❀','☼','❧','✦','≈','☼','❧','≈','❀'];
  let toastTimer;

  function isoDate(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)}
  function save(){localStorage.setItem(KEY,JSON.stringify({books:state.books,collections:state.collections,goal:state.goal}));render()}
  function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2300)}
  function getBook(id){return state.books.find(b=>b.id===id)}
  function sumPages(){return state.books.reduce((n,b)=>n+(b.readLog||[]).reduce((a,s)=>a+Number(s.pages||0),0),0)}
  function finishedThisYear(){const year=new Date().getFullYear();return state.books.filter(b=>{if(b.status!=='lido')return false;const value=b.finished||b.created;const date=typeof value==='number'?new Date(value):new Date(value||0);return !Number.isNaN(date.getTime())&&date.getFullYear()===year}).length}
  function selectedBooks(){
    let list=[...state.books],q=state.query.trim().toLocaleLowerCase('pt-BR');
    if(state.collection)list=list.filter(b=>(b.collection||'')===state.collection);
    if(state.activeView==='currently')list=list.filter(b=>b.status==='lendo');
    else if(state.activeView==='wishlist')list=list.filter(b=>b.status==='quero');
    else if(state.activeView==='finished')list=list.filter(b=>b.status==='lido');
    else if(state.activeView==='favorites')list=list.filter(b=>b.favorite);
    else if(state.activeView==='collection')list=list.filter(b=>(b.collection||'')===state.collection);
    if(state.filter==='favorite')list=list.filter(b=>b.favorite);
    else if(state.filter!=='all')list=list.filter(b=>b.status===state.filter);
    if(q)list=list.filter(b=>[b.title,b.author,b.isbn,b.genre,b.notes].some(x=>(x||'').toLocaleLowerCase('pt-BR').includes(q)));
    if(state.filters.genre)list=list.filter(b=>b.genre===state.filters.genre);
    if(state.filters.rating)list=list.filter(b=>Number(b.rating||0)>=Number(state.filters.rating));
    if(state.filters.format)list=list.filter(b=>b.format===state.filters.format);
    list.sort((a,b)=>state.sort==='title'?a.title.localeCompare(b.title,'pt-BR'):state.sort==='author'?a.author.localeCompare(b.author,'pt-BR'):state.sort==='rating'?(b.rating||0)-(a.rating||0):state.sort==='year'?(b.year||0)-(a.year||0):(b.created||0)-(a.created||0));
    return list;
  }
  function coverMarkup(book,large=false){
    const color=colors[(Number(book.coverColor)||0)%colors.length],size=large?' large-cover':'';
    const image=book.cover?'<img class="cover-image" src="'+safe(book.cover)+'" alt="Capa de '+safe(book.title)+'" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'book-cover\',innerHTML:\'<span class=book-cover-title>'+safe(book.title)+'</span>\'}))">':'';
    return image||'<div class="book-cover'+size+'" style="--cover:'+color[0]+';--paper-cover:'+color[1]+'"><span class="book-cover-title">'+safe(book.title)+'</span><span class="book-cover-author">'+safe(book.author)+'</span><span class="cover-decoration">'+(covers[Number(book.coverColor)||0]||'❧')+'</span></div>';
  }
  function cardMarkup(book){
    const color=colors[(Number(book.coverColor)||0)%colors.length], status=statusLabels[book.status]||'Quero ler';
    return '<article class="book-card" data-book-card="'+safe(book.id)+'"><div class="book-cover-wrap" style="--wash:'+color[1]+'" data-detail="'+safe(book.id)+'"><span class="status-pill">'+status+'</span><button class="favorite-toggle '+(book.favorite?'is-favorite':'')+'" data-action="favorite" data-id="'+safe(book.id)+'" aria-label="'+(book.favorite?'Remover dos favoritos':'Adicionar aos favoritos')+'">'+(book.favorite?'♥':'♡')+'</button>'+coverMarkup(book)+'</div><div class="book-card-info"><h3 class="book-title" data-detail="'+safe(book.id)+'" title="'+safe(book.title)+'">'+safe(book.title)+'</h3><div class="book-author">'+safe(book.author)+'</div><div class="book-meta"><span class="book-rating" aria-label="Avaliação '+(book.rating||0)+' de 5">'+(book.rating?'★'.repeat(book.rating)+'<span style="color:#d9d7cc">'+'★'.repeat(5-book.rating)+'</span>':'')+'</span><span class="book-category">'+safe(book.genre||'Sem gênero')+'</span></div><div class="book-card-actions"><button data-action="edit" data-id="'+safe(book.id)+'">Editar</button><button data-action="status" data-id="'+safe(book.id)+'">'+(book.status==='lido'?'Ler novamente':'Atualizar leitura')+'</button><button data-action="remove" data-id="'+safe(book.id)+'">Remover</button></div></div></article>';
  }
  function renderBooks(){
    const list=selectedBooks(),shown=list.slice(0,state.visible),grid=$('#book-grid');
    grid.classList.toggle('list-layout',state.layout==='list');
    $('#result-count').textContent=list.length+' '+(list.length===1?'livro':'livros');
    $('#load-more-wrap').hidden=list.length<=state.visible;
    if(!list.length){grid.innerHTML='<div class="empty-state"><div class="empty-state-mark">⌑</div><h3>Este espaço ainda está livre.</h3><p>'+((state.query||state.filter!=='all'||state.collection)?'Tente mudar os filtros ou a busca para encontrar o que procura.':'Adicione um livro e comece a montar sua estante.')+'</p><button class="button button-outline" data-empty-add>Adicionar livro</button></div>';return}
    grid.innerHTML=shown.map(cardMarkup).join('');
    $$('.cover-image',grid).forEach(img=>img.addEventListener('error',()=>{const card=img.closest('.book-cover-wrap'),book=getBook(card?.dataset.detail);if(card&&book){const c=colors[(Number(book.coverColor)||0)%colors.length];card.insertAdjacentHTML('beforeend','<div class=\"book-cover\" style=\"--cover:'+c[0]+'\"><span class=\"book-cover-title\">'+safe(book.title)+'</span><span class=\"book-cover-author\">'+safe(book.author)+'</span></div>')}img.remove()},{once:true}));
  }
  function renderFeature(){
    const b=state.books.find(x=>x.status==='lendo');
    const feature=$('#reading-feature');
    if(!b){feature.classList.add('feature-empty');$('#feature-book-copy').innerHTML='<h2>Uma nova leitura está à sua espera.</h2><div class="feature-author">Escolha um livro da estante para começar quando quiser.</div><div class="feature-actions"><button class="button button-primary" id="start-reading">Escolher um livro</button><button class="feature-link" id="feature-add">Adicionar título</button></div>';$('#feature-art').style.display='none';$('#feature-progress').innerHTML='';$('#feature-next').hidden=true;return}
    feature.classList.remove('feature-empty');$('#feature-art').style.display='block';$('#feature-next').hidden=false;
    const c=colors[(Number(b.coverColor)||0)%colors.length],progress=Math.max(0,Math.min(100,Number(b.progress||0)));
    $('#feature-book-copy').innerHTML='<h2>'+safe(b.title)+'</h2><div class="feature-author">'+safe(b.author)+(b.pages?' · '+safe(b.pages)+' páginas':'')+'</div><div class="feature-actions"><button class="button button-primary" id="log-session">Registrar leitura</button><button class="feature-link" data-feature-detail="'+safe(b.id)+'">Ver detalhes ↗</button></div>';
    const art=$('#feature-art');art.style.display='block';art.querySelector('.art-paper').style.background=c[0];art.querySelector('.art-title').textContent=b.title;art.querySelector('.art-author').textContent=b.author;
    $('#feature-progress').innerHTML='<span>'+progress+'%</span><span class="feature-progress-bar"><span style="width:'+progress+'%"></span></span><span>'+(b.pages?Math.round(Number(b.pages)*progress/100)+' de '+safe(b.pages)+' págs.':'em andamento')+'</span>';
  }
  function renderStats(){
    const total=state.books.length,finished=finishedThisYear(),pages=sumPages();
    $('#stat-total').textContent=total;$('#nav-total').textContent=total;$('#stat-finished').textContent=finished;$('#stat-pages').textContent=pages.toLocaleString('pt-BR');
    const progress=Math.min(100,Math.round((finished/Math.max(1,state.goal))*100));$('#goal-ring').style.setProperty('--goal-progress',progress+'%');$('#goal-ring-number').textContent=progress+'%';$('#goal-summary').textContent=finished+' de '+state.goal+' livros';
    $('#today-line').textContent=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toLocaleUpperCase('pt-BR');
  }
  function renderCollections(){
    $('#collection-list').innerHTML=state.collections.map((name,i)=>'<button class="collection-item '+(state.collection===name?'current':'')+'" data-collection="'+safe(name)+'"><span class="collection-swatch" style="background:'+['#b08a65','#779088','#9a7790','#b4a26b'][i%4]+'"></span>'+safe(name)+'<span class="nav-count">'+state.books.filter(b=>b.collection===name).length+'</span></button>').join('');
    const select=$('#field-collection'),value=select.value;select.innerHTML='<option value="">Sem coleção</option>'+state.collections.map(c=>'<option>'+safe(c)+'</option>').join('');if(state.collections.includes(value))select.value=value;
  }
  function updateTitle(){
    const labels={library:['Minha estante','Sua estante, do seu jeito.','Cada livro guarda um lugar para voltar.'],currently:['Lendo agora','Um capítulo de cada vez.','Acompanhe o que está aberto na sua mesa.'],wishlist:['Quero ler','Histórias à espera.','Sua lista de próximas descobertas.'],finished:['Concluídos','Histórias que ficam.','Cada leitura deixa alguma coisa.'],favorites:['Favoritos','Os que moram por perto.','Livros especiais, sempre à mão.'],collection:['Coleção','Uma estante dentro da estante.','Organizada por você.']};const item=labels[state.activeView]||labels.library;
    $('#breadcrumb-current').textContent=state.collection||item[0];$('#page-title').innerHTML=state.activeView==='library'?'Sua estante, <span>do seu jeito.</span>':safe(state.collection||item[1]);$('#page-subtitle').textContent=item[2];$('#shelf-heading').innerHTML=safe(state.collection||item[0])+' <span id="result-count">0 livros</span>';
    $$('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===state.activeView));
  }
  function renderFilterOptions(){
    const genres=[...new Set(state.books.map(b=>b.genre).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const select=$('#filter-genre'),was=select.value;select.innerHTML='<option value="">Todos os gêneros</option>'+genres.map(g=>'<option>'+safe(g)+'</option>').join('');select.value=genres.includes(was)?was:'';
    const chips=[];if(state.filters.genre)chips.push(['genre',state.filters.genre]);if(state.filters.rating)chips.push(['rating',state.filters.rating+'+ estrelas']);if(state.filters.format)chips.push(['format',state.filters.format]);
    $('#active-filters').innerHTML=chips.map(([key,value])=>'<span class="filter-chip">'+safe(value)+' <button data-remove-filter="'+key+'" aria-label="Remover filtro">×</button></span>').join('');
    $('#filter-dot').style.display=chips.length?'block':'none';
  }
  function render(){renderCollections();updateTitle();renderStats();renderFeature();renderFilterOptions();renderBooks()}
  function showModal(id){const el=$('#'+id);el.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>el.querySelector('input:not([type=hidden]),button')?.focus(),40)}
  function closeModals(){$$('.modal-backdrop:not([hidden])').forEach(el=>el.hidden=true);document.body.style.overflow=''}
  function openBook(book=null){
    $('#book-form').reset();$('#form-message').textContent='';$('#book-id').value=book?.id||'';$('#modal-title').textContent=book?'Editar detalhes':'Adicionar à estante';
    $('#field-status').value=book?.status||'quero';$('#field-collection').value=book?.collection||'';$('#field-rating').value=book?.rating||0;$('#field-started').value=book?.started||'';
    if(book){$('#field-title').value=book.title||'';$('#field-author').value=book.author||'';$('#field-genre').value=book.genre||'';$('#field-isbn').value=book.isbn||'';$('#field-year').value=book.year||'';$('#field-pages').value=book.pages||'';$('#field-cover').value=book.cover||'';$('#field-notes').value=book.notes||'';$('#field-format').value=book.format||'Físico'}
    showModal('book-modal');
  }
  function makeBookFromForm(){
    const id=$('#book-id').value,old=id?getBook(id):null,status=$('#field-status').value;
    return {id:id||'book-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)),title:$('#field-title').value.trim(),author:$('#field-author').value.trim(),genre:$('#field-genre').value.trim()||'Sem gênero',isbn:$('#field-isbn').value.trim(),year:Number($('#field-year').value)||'',pages:Number($('#field-pages').value)||'',status,rating:Number($('#field-rating').value)||0,cover:$('#field-cover').value.trim(),notes:$('#field-notes').value.trim(),collection:$('#field-collection').value,started:$('#field-started').value||(status==='lendo'?today():(old?.started||'')),finished:status==='lido'?(old?.finished||today()):'',progress:status==='lido'?100:(old?.progress||0),favorite:old?.favorite||false,coverColor:old?.coverColor??Math.floor(Math.random()*colors.length),format:$('#field-format')?.value||old?.format||'Físico',created:old?.created||Date.now(),readLog:old?.readLog||[]};
  }
  function saveForm(event){event.preventDefault();const b=makeBookFromForm(),existing=state.books.find(x=>x.title.toLocaleLowerCase()===b.title.toLocaleLowerCase()&&x.author.toLocaleLowerCase()===b.author.toLocaleLowerCase()&&x.id!==b.id);if(existing&&!confirm('Este livro já aparece na estante. Deseja adicionar outra edição?'))return;const editing=Boolean($('#book-id').value);state.books=editing?state.books.map(x=>x.id===b.id?b:x):[b,...state.books];save();closeModals();toast(editing?'Alterações salvas':'Livro adicionado à estante')}
  function logSession(book){
    if(!book)return;let pages=prompt('Quantas páginas você leu nesta sessão?',book.pages?Math.max(1,Math.round(book.pages*.06)):'10');if(pages===null)return;pages=Math.max(0,Math.floor(Number(pages)||0));if(!pages){toast('Informe um número de páginas maior que zero');return}
    book.readLog=book.readLog||[];if(book.readBasePages===undefined)book.readBasePages=book.readLog.length?0:Math.round(Number(book.pages||0)*Number(book.progress||0)/100);book.readLog.push({date:today(),pages});const total=Number(book.readBasePages||0)+book.readLog.reduce((n,x)=>n+x.pages,0);if(book.pages&&total>=book.pages){book.progress=100;book.status='lido';book.finished=today()}else if(book.pages)book.progress=Math.min(99,Math.round(total/book.pages*100));save();toast(book.status==='lido'?'Leitura concluída! Parabéns.':pages+' páginas registradas. Boa leitura!');
  }
  function changeStatus(book){if(!book)return;const previous=book.status,order=['quero','lendo','lido'],next=order[(order.indexOf(previous)+1)%order.length];if(previous==='lido'&&next==='quero'){book.progress=0;book.finished='';book.readLog=[];book.readBasePages=0}book.status=next;if(next==='lendo')book.started=book.started||today();if(next==='lido'){book.progress=100;book.finished=today()}save();toast(previous==='lido'&&next==='quero'?'Nova leitura pronta para começar':'Status: '+statusLabels[next].toLocaleLowerCase('pt-BR'))}
  function showDetails(book){if(!book)return;const c=colors[(Number(book.coverColor)||0)%colors.length];$('#detail-content').innerHTML='<div class="detail-layout"><div class="detail-cover" style="background:'+c[1]+'">'+coverMarkup(book,true)+'</div><div class="detail-copy"><div class="section-eyebrow">'+safe(book.genre||'LIVRO')+' · '+safe(book.year||'')+'</div><h2 id="detail-title">'+safe(book.title)+'</h2><div class="detail-author">'+safe(book.author)+'</div><div class="detail-stars">'+(book.rating?'★'.repeat(book.rating)+'<span style="color:#d9d7cc">'+'★'.repeat(5-book.rating)+'</span>':'Ainda sem avaliação')+'</div><p class="detail-description">'+(book.notes?safe(book.notes):'Uma história esperando para ser descoberta. Adicione suas impressões para guardar este capítulo do seu jeito.')+'</p><div class="detail-facts"><div class="detail-fact"><span>STATUS</span><strong>'+safe(statusLabels[book.status])+'</strong></div><div class="detail-fact"><span>PÁGINAS</span><strong>'+safe(book.pages||'—')+'</strong></div><div class="detail-fact"><span>ISBN</span><strong>'+safe(book.isbn||'—')+'</strong></div><div class="detail-fact"><span>COLEÇÃO</span><strong>'+safe(book.collection||'Sem coleção')+'</strong></div></div><div class="detail-actions"><button class="button button-primary" data-action="edit" data-id="'+safe(book.id)+'">Editar livro</button><button class="button button-outline" data-action="status" data-id="'+safe(book.id)+'">Alterar status</button><button class="button button-outline" data-action="favorite" data-id="'+safe(book.id)+'">'+(book.favorite?'♥ Favorito':'♡ Favoritar')+'</button></div></div></div>';
    showModal('detail-modal');
  }
  async function lookupISBN(){const isbn=$('#field-isbn').value.replace(/[^0-9Xx]/g,'');if(!isbn){$('#form-message').textContent='Digite um ISBN para buscar.';return}const btn=$('#lookup-isbn');btn.disabled=true;btn.textContent='Buscando…';$('#form-message').textContent='Consultando catálogo público…';try{const response=await fetch('https://openlibrary.org/search.json?isbn='+encodeURIComponent(isbn)+'&fields=title,author_name,first_publish_year,number_of_pages_median,cover_i&limit=1');if(!response.ok)throw Error();const data=await response.json(),b=data.docs?.[0];if(!b)throw Error('missing');$('#field-title').value=$('#field-title').value||b.title||'';$('#field-author').value=$('#field-author').value||(b.author_name||[]).join(', ');$('#field-year').value=$('#field-year').value||b.first_publish_year||'';$('#field-pages').value=$('#field-pages').value||b.number_of_pages_median||'';if(b.cover_i&&!$('#field-cover').value)$('#field-cover').value='https://covers.openlibrary.org/b/id/'+b.cover_i+'-L.jpg';$('#form-message').textContent='Dados encontrados. Confira antes de salvar.'}catch{$('#form-message').textContent='Não encontramos esse ISBN agora. Você pode preencher os dados manualmente.'}finally{btn.disabled=false;btn.textContent='Buscar'}}
  function exportLibrary(){const data={schemaVersion:2,exportedAt:new Date().toISOString(),goal:state.goal,collections:state.collections,books:state.books};const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));link.download='libmag-backup-'+today()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);toast('Backup da biblioteca salvo')}
  async function importLibrary(file){try{const data=JSON.parse(await file.text()),books=Array.isArray(data)?data:data.books;if(!Array.isArray(books))throw Error();if(!confirm('Importar '+books.length+' livros? Os títulos existentes com o mesmo ID serão substituídos.'))return;const map=new Map(state.books.map(b=>[b.id,b]));books.forEach((b,i)=>{const id=b.id||'imported-'+Date.now()+'-'+i;map.set(id,{...b,id,readLog:b.readLog||[],coverColor:b.coverColor??b.color??i%colors.length,format:b.format||'Físico'})});state.books=[...map.values()];if(data.goal)state.goal=Number(data.goal);if(Array.isArray(data.collections))state.collections=[...new Set([...state.collections,...data.collections])];save();toast('Biblioteca importada')}catch{toast('Este arquivo não parece ser um backup Libmag válido')}}

  $('#add-book').addEventListener('click',()=>openBook());$('#book-form').addEventListener('submit',saveForm);
  $$('[data-close-modal]').forEach(b=>b.addEventListener('click',closeModals));$$('.modal-backdrop').forEach(b=>b.addEventListener('click',e=>{if(e.target===b)closeModals()}));
  $('#lookup-isbn').addEventListener('click',lookupISBN);$('#book-search').addEventListener('input',e=>{state.query=e.target.value;$('#clear-search').hidden=!state.query;state.visible=30;renderBooks()});$('#clear-search').addEventListener('click',()=>{$('#book-search').value='';state.query='';$('#clear-search').hidden=true;renderBooks()});$('#search-focus').addEventListener('click',()=>$('#book-search').focus());
  $('#sort-books').addEventListener('change',e=>{state.sort=e.target.value;renderBooks()});
  $('#filter-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;state.filter=b.dataset.filter;$$('.filter-tab').forEach(x=>x.classList.toggle('selected',x===b));renderBooks()});
  $$('.view-button').forEach(b=>b.addEventListener('click',()=>{state.layout=b.dataset.layout;$$('.view-button').forEach(x=>x.classList.toggle('selected',x===b));renderBooks()}));
  $('#open-filters').addEventListener('click',()=>{const f=state.filters;$('#filter-genre').value=f.genre;$('#filter-rating').value=f.rating;$('#filter-format').value=f.format;showModal('filter-modal')});
  $('#apply-filters').addEventListener('click',()=>{state.filters={genre:$('#filter-genre').value,rating:Number($('#filter-rating').value)||0,format:$('#filter-format').value};closeModals();renderFilterOptions();renderBooks()});
  $('#reset-filters').addEventListener('click',()=>{state.filters={genre:'',rating:0,format:''};$('#filter-genre').value='';$('#filter-rating').value='0';$('#filter-format').value='';renderFilterOptions();renderBooks()});
  $('#active-filters').addEventListener('click',e=>{const key=e.target.closest('[data-remove-filter]')?.dataset.removeFilter;if(!key)return;state.filters[key]=key==='rating'?0:'';renderFilterOptions();renderBooks()});
  $('#load-more').addEventListener('click',()=>{state.visible+=30;renderBooks()});
  $('#book-grid').addEventListener('click',e=>{
    if(e.target.closest('[data-empty-add]')){openBook();return}
    const action=e.target.closest('[data-action]'),detail=e.target.closest('[data-detail]');if(action){const b=getBook(action.dataset.id);if(!b)return;
      if(action.dataset.action==='favorite'){b.favorite=!b.favorite;save();toast(b.favorite?'Guardado nos favoritos':'Removido dos favoritos')}
      if(action.dataset.action==='edit'){openBook(b)}
      if(action.dataset.action==='remove'&&confirm('Remover “'+b.title+'” da sua estante?')){state.books=state.books.filter(x=>x.id!==b.id);save();toast('Livro removido')}
      if(action.dataset.action==='status'){changeStatus(b)}return}
    if(detail)showDetails(getBook(detail.dataset.detail));
  });
  $('#detail-content').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const book=getBook(b.dataset.id);if(b.dataset.action==='edit'){closeModals();openBook(book)}else if(b.dataset.action==='favorite'){book.favorite=!book.favorite;save();closeModals();toast(book.favorite?'Guardado nos favoritos':'Removido dos favoritos')}else if(b.dataset.action==='status'){changeStatus(book);closeModals()}});
  $('#feature-next').addEventListener('click',()=>logSession(state.books.find(b=>b.status==='lendo')));
  $('#feature-book-copy').addEventListener('click',e=>{if(e.target.closest('#log-session'))logSession(state.books.find(b=>b.status==='lendo'));if(e.target.closest('#start-reading')){const b=state.books.find(x=>x.status==='quero');if(b){b.status='lendo';b.started=today();save();toast('Começou a ler “'+b.title+'”')}else openBook()}if(e.target.closest('#feature-add'))openBook();const d=e.target.closest('[data-feature-detail]');if(d)showDetails(getBook(d.dataset.featureDetail))});
  $('#edit-goal').addEventListener('click',()=>{const value=prompt('Quantos livros você quer ler neste ano?',state.goal);if(value===null)return;const n=Number(value);if(Number.isInteger(n)&&n>0&&n<1000){state.goal=n;save()}else toast('Escolha um número entre 1 e 999')});
  $('#export-button').addEventListener('click',exportLibrary);$('#import-file').addEventListener('change',e=>{if(e.target.files[0])importLibrary(e.target.files[0]);e.target.value=''});
  $('#profile-menu').addEventListener('click',()=>{const choice=prompt('Digite “exportar” para criar um backup ou “importar” para restaurar um arquivo.');if(choice?.toLowerCase()==='exportar')exportLibrary();if(choice?.toLowerCase()==='importar')$('#import-file').click()});
  const toggleTheme=()=>{document.body.classList.toggle('dark');localStorage.setItem('libmag_dark',document.body.classList.contains('dark')?'true':'false')};$('#theme-toggle').addEventListener('click',toggleTheme);if(localStorage.getItem('libmag_dark')==='true')document.body.classList.add('dark');
  function createCollection(){const name=prompt('Qual será o nome da coleção?');if(!name?.trim())return;const cleaned=name.trim();if(state.collections.some(c=>c.toLowerCase()===cleaned.toLowerCase())){toast('Essa coleção já existe');return}state.collections.push(cleaned);save();toast('Coleção criada')}
  $('#new-collection').addEventListener('click',createCollection);$('#collection-create').addEventListener('click',createCollection);
  $('#collection-list').addEventListener('click',e=>{const b=e.target.closest('[data-collection]');if(!b)return;state.collection=b.dataset.collection;state.activeView='collection';state.filter='all';$$('.filter-tab').forEach(x=>x.classList.toggle('selected',x.dataset.filter==='all'));render()});
  $$('.nav-item[data-view]').forEach(b=>b.addEventListener('click',()=>{state.activeView=b.dataset.view;state.collection='';state.filter='all';$$('.filter-tab').forEach(x=>x.classList.toggle('selected',x.dataset.filter==='all'));render();$('#sidebar').classList.remove('mobile-open')}));
  $('#mobile-menu').addEventListener('click',()=>$('#sidebar').classList.toggle('mobile-open'));
  $('#settings-button').addEventListener('click',()=>{const choice=prompt('Preferências da biblioteca:\n1 — Alternar tema\n2 — Exportar backup\n3 — Importar backup');if(choice==='1')toggleTheme();if(choice==='2')exportLibrary();if(choice==='3')$('#import-file').click()});
  $('#shelf-heading').addEventListener('click',()=>{});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModals();if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();$('#book-search').focus()}if(e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){openBook()}});
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
  render();
})();

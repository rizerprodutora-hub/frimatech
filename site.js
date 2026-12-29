// Pedido em passos. Nada é guardado nem enviado: no fim vira um link do WhatsApp.
(()=>{
const D=window.DADOS,$=q=>document.querySelector(q),dl=$('#pedido'),tela=$('#tela'),lado=$('.lado');
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
let r={},passo='ap',editando=false,hist=false;
const ap=()=>r.ap==='outro'?{id:'outro',nome:r.qualap||D.outroAp,p:[]}:D.aparelhos.find(a=>a.id===r.ap);
const nomes={ap:'Aparelho',qualap:'Qual aparelho',p:'Problema',conta:'Explicação',tempo:'Começou',marca:'Marca',qualmarca:'Qual marca',cidade:'Cidade',bairro:'Bairro',periodo:'Período',nome:'Nome'};
const ordem=()=>['ap',r.ap==='outro'?'qualap':'p',...(r.p===D.outro?['conta']:[]),...(r.p===D.revisao?[]:['tempo']),'marca',...(r.marca===D.outraMarca?['qualmarca']:[]),'cidade','bairro','periodo','nome','fim'];
const el=(t,p={},...f)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...f);return e};

function limpa(){// problema de um aparelho não vale para outro
 if(r.p&&r.p!==D.outro&&r.p!==D.revisao&&!ap().p.includes(r.p)){delete r.p}
}
function vai(p){passo=p;desenha()}
function segue(){const o=ordem();if(editando&&o.slice(0,-1).every(k=>k in r)){editando=false;return vai('fim')}editando=false;let n=o[o.indexOf(passo)+1];if(n==='p'&&r.p===D.revisao)n=o[2];vai(n)}
function responde(k,v){
 if(k==='ap'){if(r.ap==='outro'&&v!=='outro'&&r.p===D.outro){delete r.p;delete r.conta}if(v!=='outro')delete r.qualap;r.ap=v;if(v==='outro'){if(r.p!==D.revisao&&r.p!==D.outro){r.p=D.outro;delete r.conta}}else limpa()}else if(k==='cidade'&&r.cidade!==v){r.cidade=v;delete r.bairro}else r[k]=v;
 if(k==='p'&&v===D.revisao)delete r.tempo;
 if(k==='p'&&v!==D.outro)delete r.conta;
 if(k==='marca'&&v!==D.outraMarca)delete r.qualmarca;
 // na edição, volta só para o que ficou faltando
 const falta=ordem().slice(0,-1).find(x=>!(x in r));
 if(editando&&falta){passo=falta;return desenha()}
 segue();
}
function opcoes(k,lista,um){
 const c=el('div',{className:'ops'+(um?' um':'')});
 lista.forEach(v=>{const b=el('button',{type:'button',textContent:v});b.setAttribute('aria-pressed',r[k]===v);b.onclick=()=>{c.querySelectorAll('button').forEach(x=>{x.setAttribute('aria-pressed',x===b);x.disabled=true});setTimeout(()=>responde(k,v),calmo?0:170)};c.append(b)});
 return c;
}
const pula=(t,k,v)=>{const b=el('button',{type:'button',className:'leve',textContent:t});b.onclick=()=>responde(k,v);return b};
// a pessoa não achou na lista: explica com as palavras dela
const explica=(k,t,rotulo,falta,nota,longo)=>{const i=el(longo?'textarea':'input',{id:k,value:r['_'+k]??r[k]??'',maxLength:longo?400:60}),e=el('p',{className:'erro',role:'alert'}),f=el('form',{noValidate:true});if(!longo)i.type='text';
 f.append(el('label',{htmlFor:k,textContent:rotulo}),i,e,el('button',{className:'bt',textContent:'Continuar'}));i.oninput=()=>r['_'+k]=i.value;
 f.onsubmit=x=>{x.preventDefault();const v=i.value.trim();if(!v){e.textContent=falta;return i.focus()}delete r['_'+k];responde(k,v)};return[t,f,...(nota?[el('p',{className:'nota',textContent:nota})]:[])]};
const telas={
 qualap:()=>explica('qualap','Qual é o aparelho?','Nome do aparelho','Escreva qual é o aparelho.','A Frimatech confirma na conversa se atende esse aparelho.'),
 conta:()=>explica('conta','Explique o que está acontecendo.','Conte do seu jeito','Escreva o que está acontecendo com o aparelho.','Vale dizer quando começou, que barulho faz ou o que aparece no painel.',1),
 qualmarca:()=>explica('qualmarca','Qual é a marca?','Nome da marca','Escreva a marca do aparelho.'),
 ap(){const c=el('div',{className:'ops fotos'});D.aparelhos.forEach(a=>{const b=el('button',{type:'button'},el('img',{src:`img/${a.id}.webp`,alt:''}),a.nome);b.setAttribute('aria-pressed',r.ap===a.id);b.onclick=()=>responde('ap',a.id);c.append(b)});const x=el('button',{type:'button',className:'outro',textContent:D.outroAp});x.setAttribute('aria-pressed',r.ap==='outro');x.onclick=()=>responde('ap','outro');c.append(x);return['Qual é o aparelho?',c]},
 p(){const n=el('p',{className:'nota'});n.append(el('b',{textContent:'Choque, faísca ou cheiro de queimado? '}),'Pare de usar o aparelho e não tente abrir. Com fumaça ou fogo, saia de perto e ligue 193.');
  return['O que está acontecendo?',opcoes('p',[...ap().p,D.outro,D.revisao]),n]},
 tempo:()=>['Há quanto tempo?',opcoes('tempo',D.tempo,1)],
 marca:()=>['Qual é a marca do aparelho?',opcoes('marca',D.marcas),pula('Não sei, pular','marca','')],
 cidade:()=>['Em que cidade você está?',opcoes('cidade',D.cidades,1)],
 bairro(){const fora=r.cidade==='Outra cidade',i=el('input',{id:'bairro',type:'text',value:r.bairro||'',maxLength:80,autocomplete:'address-level3',enterKeyHint:'next'}),e=el('p',{className:'erro',role:'alert'}),f=el('form',{noValidate:true});
  const l=el('datalist',{id:'lista'});(D.bairros[r.cidade]||[]).forEach(b=>l.append(el('option',{value:b})));i.setAttribute('list','lista');
  f.append(el('label',{htmlFor:'bairro',textContent:fora?'Cidade e bairro':'Nome do bairro'}),i,l,e,el('button',{className:'bt',textContent:'Continuar'}));
  f.onsubmit=x=>{x.preventDefault();const v=i.value.trim();if(!v){e.textContent=fora?'Escreva a cidade e o bairro, ou toque em pular.':'Escreva o bairro, ou toque em pular.';return i.focus()}responde('bairro',v)};
  return[fora?'Onde você está?':'Qual é o bairro?',...(fora?[el('p',{textContent:'A Frimatech atende Salvador, Camaçari e Lauro de Freitas. Para outra cidade, pergunte na conversa.'})]:[]),f,pula('Prefiro dizer na conversa, pular','bairro','')]},
 periodo:()=>['Qual é o melhor período para a visita?',opcoes('periodo',D.periodo,1),el('p',{className:'nota',textContent:'É só uma preferência. O dia e a hora vocês combinam no WhatsApp.'})],
 nome(){const i=el('input',{id:'nome',type:'text',value:r._n??r.nome??'',maxLength:60,autocomplete:'given-name'}),o=el('textarea',{id:'obs',value:r.obs||'',maxLength:400}),e=el('p',{className:'erro',role:'alert'}),f=el('form',{noValidate:true});
  f.append(el('label',{htmlFor:'nome',textContent:'Seu nome'}),i,e,el('label',{htmlFor:'obs',textContent:'Quer contar mais alguma coisa? (opcional)'}),o,el('button',{className:'bt',textContent:'Ver o resumo'}));
  i.oninput=()=>r._n=i.value;o.oninput=()=>r.obs=o.value;
  f.onsubmit=x=>{x.preventDefault();const v=i.value.trim();if(!v){e.textContent='Escreva seu nome para a Frimatech saber com quem fala.';return i.focus()}r.obs=o.value.trim();responde('nome',v)};return['Como você se chama?',f]},
 fim(){const d=el('dl',{className:'resumo'});ordem().slice(0,-1).forEach(k=>{const b=el('button',{type:'button',textContent:'Mudar'});b.setAttribute('aria-label','Mudar '+nomes[k].toLowerCase());b.onclick=()=>{editando=true;vai(k)};d.append(el('div',{},el('dt',{textContent:k==='bairro'&&r.cidade==='Outra cidade'?'Onde':nomes[k]}),el('dd',{textContent:(k==='ap'?(r.ap==='outro'?D.outroAp:ap().nome):r[k])||'Não informado'}),b))});
  if(r.obs)d.append(el('div',{},el('dt',{textContent:'Observação'}),el('dd',{textContent:r.obs}),el('span')));
  return['Confira e abra o WhatsApp.',d,el('a',{className:'bt',id:'enviar',href:link(),target:'_blank',rel:'noopener',textContent:'Abrir a conversa no WhatsApp'}),el('p',{className:'nota',textContent:'A mensagem já vai escrita. Você aperta enviar e, se puder, manda junto uma foto ou um vídeo do defeito. Este site não guarda suas respostas.'})]}
};
function mensagem(){
 const l=['Olá, Frimatech! '+(r.p===D.revisao?'Quero uma revisão no meu aparelho.':'Preciso de atendimento.'),'',`*Aparelho:* ${ap().nome}`];
 l.push(r.p===D.revisao?'*Pedido:* Revisão (manutenção preventiva)':`*Problema:* ${r.conta||r.p}`);
 if(r.tempo)l.push(`*Começou:* ${r.tempo}`);
 if(r.marca)l.push(`*Marca:* ${r.qualmarca||r.marca}`);
 l.push(r.cidade==='Outra cidade'?`*Local:* ${r.bairro||'Outra cidade'}`:`*Local:* ${r.bairro?r.bairro+', ':''}${r.cidade}`);
 l.push(`*Melhor período:* ${r.periodo}`,`*Nome:* ${r.nome}`);
 if(r.obs)l.push(`*Observação:* ${r.obs}`);
 l.push('','Posso mandar foto ou vídeo do defeito por aqui.');
 if(r.p===D.revisao)l.splice(-2);
 return l.join('\n');
}
const link=()=>`https://wa.me/${D.zap}?text=${encodeURIComponent(mensagem())}`;
function desenha(){
 const o=ordem(),i=o.indexOf(passo),[t,...c]=telas[passo](),h=el('h2',{id:'pergunta',tabIndex:-1,textContent:t});
 tela.replaceChildren(h,...c);tela.scrollTop=0;
 $('#passo').textContent=passo==='fim'?'Resumo':`Pergunta ${i+1} de ${o.length-1}`;
 $('.prog i').style.setProperty('--p',(i+1)/o.length);$('#volta').style.visibility=i?'visible':'hidden';
 const a=ap();lado.classList.toggle('vazio',!a||a.id==='outro');$('#qual').textContent=a?a.nome:'Vamos lá';
 if(a&&a.id!=='outro'){const f=$('#foto');if(!f.src.endsWith(a.id+'.webp')||!lado.classList.contains('on')){f.src=`img/${a.id}.webp`;f.width=a.w;f.height=a.H;lado.classList.remove('on');void lado.offsetWidth;lado.classList.add('on')}}
 h.focus({preventScroll:true});
}
function volta(){editando=false;const o=ordem(),i=o.indexOf(passo);if(i<=0)return fecha();vai(o[i-1])}
function abre(n){
 const guarda={marca:undefined,cidade:r.cidade,bairro:r.bairro,periodo:r.periodo,nome:r.nome};// se trocar de aparelho, aproveita os dados da pessoa
 if(n.ap&&n.ap!==r.ap){r={};for(const k in guarda)if(guarda[k]!==undefined)r[k]=guarda[k]}
 Object.assign(r,n);if(r.ap==='outro'&&r.p!==D.revisao)r.p=D.outro;if(n.p&&n.p===D.revisao)delete r.tempo;
 editando=false;passo=!r.ap?'ap':ordem()[n.p?2:1];
 if(!dl.open){dl.showModal();document.documentElement.style.overflow='hidden';try{history.pushState({f:1},'');hist=true}catch{}}
 desenha();
}
function fecha(){if(dl.open)dl.close()}
dl.addEventListener('close',()=>{document.documentElement.style.overflow='';lado.classList.remove('on');if(hist){hist=false;try{history.back()}catch{}}});
addEventListener('popstate',()=>{if(!dl.open||!hist)return;if(ordem().indexOf(passo)>1){try{history.pushState({f:1},'')}catch{}volta()}else{hist=false;dl.close()}});
$('#volta').onclick=volta;$('#fecha').onclick=fecha;
document.addEventListener('click',e=>{const a=e.target.closest('[data-ap],[data-rev]');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();
 if(a.hasAttribute('data-rev')){r={p:D.revisao};return abre({p:D.revisao,ap:undefined})}
 abre(a.dataset.p?{ap:a.dataset.ap,p:a.dataset.p}:{ap:a.dataset.ap})});
// no computador as prateleiras ficam todas abertas
const largo=matchMedia('(min-width:900px)'),pr=()=>document.querySelectorAll('.defeitos details').forEach((d,i)=>{if(largo.matches){d.removeAttribute('name');d.open=true}else{d.setAttribute('name','def');d.open=!i}});pr();largo.addEventListener('change',pr);
const barra=$('.barra');new IntersectionObserver(x=>{const v=!x[0].isIntersecting;barra.classList.toggle('on',v);barra.setAttribute('aria-hidden',!v);barra.querySelectorAll('a').forEach(a=>a.tabIndex=v?0:-1)}).observe($('.linha'));
// dentro do artefato: não perder as respostas se a página for atualizada
const h=self.claude?.hot;h?.snapshot?.(()=>({r,passo,aberto:dl.open}));h?.ready?.(d=>{if(d?.aberto){r=d.r;dl.showModal();vai(d.passo)}});
})();

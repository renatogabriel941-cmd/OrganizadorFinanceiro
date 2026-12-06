let promptInstalar=null;
window.addEventListener('beforeinstallprompt',(e)=>{e.preventDefault();promptInstalar=e;document.getElementById('textoInstalar').innerText="Pronto! Clica no botão pra instalar."});
async function instalarApp(){if(promptInstalar){promptInstalar.prompt();await promptInstalar.userChoice;promptInstalar=null}else{alert("No Android: menu > Instalar app\nNo iPhone: Compartilhar > Adicionar à Tela de Início")}}
function mostrarLogin(){document.getElementById('telaBoasVindas').style.display='none';if(uidAtual){mostrarApp()}else{document.getElementById('telaLogin').style.display='block'}}
function mostrarApp(){document.getElementById('telaBoasVindas').style.display='none';document.getElementById('telaLogin').style.display='none';document.getElementById('telaApp').style.display='block';document.getElementById('btnIA').style.display='block'}
function esqueciSenha(){let e=prompt("Digite seu e-mail pra recuperar:");if(e){firebase.auth().sendPasswordResetEmail(e).then(()=>alert("Link enviado!")).catch(()=>alert("E-mail não encontrado"))}}

// COLA SUA CHAVE NOVA DO GROQ AQUI
const GROQ_KEY = "SUA_CHAVE_AQUI";
const firebaseConfig = {
  apiKey: "AIzaSyApo_KV8-V7udeyo1dvseJNM5gcnixwaN8",
  authDomain: "organizador-financeiro-ia.firebaseapp.com",
  projectId: "organizador-financeiro-ia",
  storageBucket: "organizador-financeiro-ia.firebasestorage.app",
  messagingSenderId: "777469234588",
  appId: "1:777469234588:web:d86d95b1e5e13e7d128c59"
};
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(); const db=firebase.firestore();
let transacoes=[]; let unsubscribe=null; let uidAtual=null;
let meusCofrinhos=[
  {nome:'Fundo de Emergência',meta:1000,emoji:'🚨',valor:0},
  {nome:'Investimentos',meta:2000,emoji:'📈',valor:0},
  {nome:'Cofrinho Geral',meta:500,emoji:'🐷',valor:0}
];
function el(id){return document.getElementById(id)}
function setText(id,t){const e=el(id);if(e)e.innerText=t}
function setHTML(id,h){const e=el(id);if(e)e.innerHTML=h}
function normalizar(t){return (t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}
function gerarDica(){const d=["Tente guardar 10% do que você ganha antes de gastar.","Cozinhar 3x na semana pode economizar mais de R$ 300 por mês em iFood.","Revise suas assinaturas: cancele o que você não usou nos últimos 15 dias.","Use a regra 50-30-20: 50% contas, 30% lazer, 20% guardar.","Antes de comprar por impulso, espera 24h. 80% das vezes você desiste.","Anotar todo gasto, mesmo de R$ 2, faz você economizar até 20% no mês."];setText("dicaTexto",d[Math.floor(Math.random()*d.length)])}

function detectarCategoria(texto){const t=normalizar(texto);if(t.includes("salario"))return "Salário";if(t.includes("freela")||t.includes("freelancer"))return "Freelancer";if(t.includes("ifood")||t.includes("mcdonald")||t.includes("pizza")||t.includes("lanche")||t.includes("padaria")||t.includes("restaurante"))return "Alimentação";if(t.includes("mercado")||t.includes("supermercado"))return "Mercado";if(t.includes("uber")||t.includes("99")||t.includes("gasolina")||t.includes("onibus")||t.includes("metro"))return "Transporte";if(t.includes("aluguel")||t.includes("luz")||t.includes("agua")||t.includes("internet")||t.includes("condominio"))return "Moradia";if(t.includes("netflix")||t.includes("spotify")||t.includes("cinema")||t.includes("show")||t.includes("jogo"))return "Lazer";if(t.includes("farmacia")||t.includes("medico")||t.includes("dentista"))return "Saúde";return ""}
function autoCategorizar(){const d=el("desc"),c=el("categoria");if(!d||!c)return;const cat=detectarCategoria(d.value);if(cat)c.value=cat}
function lerValorDeTexto(id){const e=el(id);if(!e)return 0;return parseFloat((e.textContent||"").replace(/[^0-9,.-]/g,"").replace(",","."))||0}
function verificarAlerta(){const a=el("alerta");if(!a)return;const e=lerValorDeTexto("entradas"),s=lerValorDeTexto("saidas");if(e>0&&s>=e*0.8){a.style.display="block";a.textContent="Atenção! Você já gastou "+Math.round(s/e*100)+"% do que ganhou esse mês!"}else{a.style.display="none"}}
function preverSaldo(){const p=el("previsao");if(!p)return;const e=lerValorDeTexto("entradas"),s=lerValorDeTexto("saidas");const hoje=new Date();const dia=hoje.getDate();const dias=new Date(hoje.getFullYear(),hoje.getMonth()+1,0).getDate();if(s<=0){p.style.display="none";return}const media=s/dia;const previsto=media*dias;p.style.display="block";p.textContent="Previsão: Nesse ritmo, você vai gastar R$ "+previsto.toFixed(2)+" até o fim do mês e terminar com R$ "+(e-previsto).toFixed(2)+" de saldo."}

auth.onAuthStateChanged((user)=>{
  if(user){
    uidAtual=user.uid;
    let nomeSalvo=localStorage.getItem('levelup_nome')||'Renato Gabriel';
    setText("nomeUsuario",nomeSalvo);
    if(unsubscribe)unsubscribe();
    unsubscribe=db.collection("usuarios").doc(uidAtual).onSnapshot((doc)=>{
      if(doc.exists){transacoes=doc.data().lista||[]; if(doc.data().cofrinhos) meusCofrinhos=doc.data().cofrinhos;}
      const st=el("status");if(st){st.innerText="Nuvem ligada";st.className="status online"}
      render(); salvarERenderizar(false);
    },()=>{setText("status","Erro nuvem")});
  } else {
    uidAtual=null;transacoes=[];
    if(unsubscribe)unsubscribe();
    document.getElementById('telaApp').style.display='none';
    document.getElementById('btnIA').style.display='none';
    document.getElementById('telaBoasVindas').style.display='block';
  }
});
async function entrar(){const n=el("nomeInput")?.value.trim()||"";const s=el("sobrenomeInput")?.value.trim()||"";if(n){const c=(n+' '+s).trim();localStorage.setItem('levelup_nome',c);setText("nomeUsuario",c)}const email=(el("email")?.value||"").trim();const senha=el("senha")?.value||"";try{await auth.signInWithEmailAndPassword(email,senha);mostrarApp()}catch(e){setText("erroLogin","E-mail ou senha errados. Se não tem conta, clica em Criar conta nova.")}}
async function criarConta(){const n=el("nomeInput")?.value.trim()||"";const s=el("sobrenomeInput")?.value.trim()||"";if(n){const c=(n+' '+s).trim();localStorage.setItem('levelup_nome',c);setText("nomeUsuario",c)}const email=(el("email")?.value||"").trim();const senha=el("senha")?.value||"";if(senha.length<6){setText("erroLogin","A senha precisa ter no mínimo 6 dígitos.");return}try{await auth.createUserWithEmailAndPassword(email,senha);mostrarApp()}catch(e){setText("erroLogin","Não deu pra criar. Esse e-mail já pode existir ou está inválido.")}}
function sair(){auth.signOut()}
function salvar(){if(!uidAtual)return;db.collection("usuarios").doc(uidAtual).set({lista:transacoes,cofrinhos:meusCofrinhos});render()}
function adicionar(){
  const desc=el("desc")?.value||"";const valor=parseFloat(el("valor")?.value||"");const categoria=el("categoria")?.value||"";const tipo=el("tipo")?.value||"saida";if(!desc||!valor||!categoria){alert("Preencha tudo!");return}
  let dataEscolhida = el("dataLancamento")?.value;
  let hoje=new Date();
  let dataHoje = dataEscolhida || hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  let forma=el("forma-pag")?.value||"pix";
  let numParcelas=forma==="credito"?parseInt(el("parcelas")?.value||1):1;
  let valorParcela=valor/numParcelas;
  let dataBase=new Date(dataHoje+"T12:00:00");
  for(let i=0;i<numParcelas;i++){
    let d=new Date(dataBase);d.setMonth(d.getMonth()+i);
    let dataParcela=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
    transacoes.push({desc:numParcelas>1?`${desc} (${i+1}/${numParcelas}) 💳`:desc,valor:valorParcela,categoria:forma==="credito"?"Cartão de Crédito":categoria,tipo,data:dataParcela});
  }
  const mapa={"Fundo de Emergência":["Fundo de Emergência"],"Porquinho":["Porquinho","Cofrinho Geral"],"Investimento":["Investimento","Investimentos"]};
  let nomes=mapa[categoria]||[categoria];
  let cof=meusCofrinhos.find(c=>nomes.includes(c.nome));
  if(cof){if(tipo==='saida')cof.valor=(Number(cof.valor)||0)+valor;else cof.valor=(Number(cof.valor)||0)-valor}
  if(el("desc"))el("desc").value="";if(el("valor"))el("valor").value="";if(el("dataLancamento"))el("dataLancamento").value="";
  salvar();salvarERenderizar(false);atualizarGrafico();
}
function limpar(){if(confirm("Apagar tudo?")){transacoes=[];salvar()}}
function excluir(i){let t=transacoes[i];if(!confirm("Excluir "+t.desc+"?"))return;transacoes.splice(i,1);salvar()}
function editar(i){let t=transacoes[i];el("desc").value=t.desc;el("valor").value=t.valor;el("categoria").value=t.categoria;el("tipo").value=t.tipo;transacoes.splice(i,1);salvar();window.scrollTo({top:0,behavior:"smooth"});alert("Agora edite e salve de novo!")}
function exportarCSV(){let busca=normalizar(el("busca")?.value||"");let mes=el("filtroMes")?.value||"todos";let tipo=el("filtroTipo")?.value||"todos";let linhas=[["Descricao","Valor","Categoria","Tipo","Data"]];for(let t of transacoes){if(tipo!=="todos"&&t.tipo!==tipo)continue;if(busca&&!normalizar(t.desc).includes(busca)&&!normalizar(t.categoria).includes(busca))continue;if(mes!=="todos"&&!(t.data||"").startsWith(mes))continue;linhas.push([t.desc,Number(t.valor).toFixed(2),t.categoria,t.tipo,t.data||""])}if(linhas.length===1){alert("Nada pra exportar!");return}let csv="\uFEFF"+linhas.map(l=>l.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(";")).join("\n");let blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="extrato-financeiro.csv";a.click()}
function importarCSV(event){let arquivo=event.target.files[0];if(!arquivo)return;let leitor=new FileReader();leitor.onload=function(e){let texto=e.target.result.replace(/^\uFEFF/,"");let linhas=texto.split("\n").filter(l=>l.trim()!=="");let novas=[];for(let i=1;i<linhas.length;i++){let partes=linhas[i].match(/(".*?"|[^";]+)(?=\s*;|\s*$)/g)||[];let limpar=(s)=>(s||"").replace(/^"|"$/g,"").replace(/""/g,'"').trim();let desc=limpar(partes[0]);let valor=parseFloat(limpar(partes[1]).replace(",","."));let categoria=limpar(partes[2])||"Outros";let tipo=limpar(partes[3])||"saida";let data=limpar(partes[4]);if(desc&&valor)novas.push({desc,valor,categoria,tipo,data})}if(novas.length===0){alert("Nenhuma transação válida!");return}if(confirm("Importar "+novas.length+" transações?")){transacoes=transacoes.concat(novas);salvar();alert("Importado! "+novas.length+" adicionadas.")}event.target.value=""};leitor.readAsText(arquivo,"utf-8")}

async function perguntar(){
  const input=el("pergunta");const chat=el("chat");if(!input||!chat)return;
  const pergunta=input.value.trim();if(!pergunta)return;
  chat.innerHTML+='<div class="msg msg-user">'+pergunta.replace(/</g,"&lt;")+'</div>';input.value="";
  chat.innerHTML+='<div class="msg msg-ia" id="pensando">IA pensando...</div>';chat.scrollTop=chat.scrollHeight;
  let resumo=transacoes.map(t=>t.tipo+": "+t.desc+" - R$ "+t.valor+" - "+t.categoria).join("\n");
  let entradas=transacoes.filter(t=>t.tipo==="entrada").reduce((a,b)=>a+b.valor,0);
  let saidas=transacoes.filter(t=>t.tipo==="saida").reduce((a,b)=>a+b.valor,0);
  let prompt="Você é um assistente financeiro brasileiro, direto, em português, máx 5 linhas. Entradas R$ "+entradas+". Saídas R$ "+saidas+". Saldo R$ "+(entradas-saidas)+". Transações:\n"+resumo+"\nPergunta: "+pergunta;
  let textoFinal="";
  try{
    const resp=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+GROQ_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:"openai/gpt-oss-120b",messages:[{role:"user",content:prompt}],temperature:0.3})});
    const data=await resp.json();if(data?.choices?.[0]?.message?.content)textoFinal=data.choices[0].message.content;
  }catch(e){}
  textoFinal=(textoFinal||"").replace(/\*\*/g,"").replace(/\*/g,"");
  if(!textoFinal)textoFinal="A IA tá lotada agora. Espera 30 seg e pergunta de novo!";
  const p=el("pensando");if(p)p.remove();
  chat.innerHTML+='<div class="msg msg-ia">'+textoFinal.replace(/</g,"&lt;")+'</div>';chat.scrollTop=chat.scrollHeight;
}
function abrirIA(){const b=el("boxIA");b.style.display=(b.style.display==='none'||b.style.display==='')?'block':'none'}

let meuGrafico=null;const CORES=["#00D4FF","#3B82F6","#F59E0B","#EF4444","#A855F7","#EC4899","#14B8A6","#F97316","#22C55E","#EAB308","#06B6D4","#F43F5E","#8B5CF6","#10B981","#F97316","#64748B"];
function corCategoria(cat){
  const mapa={"Salário":"#00D4FF","Freelancer":"#22C55E","Alimentação":"#F59E0B","Lazer":"#EC4899","Mercado":"#22C55E","Transporte":"#3B82F6","Moradia":"#00D4FF","Saúde":"#EF4444","Educação":"#A855F7","Investimento":"#10B981","Fundo de Emergência":"#EAB308","Porquinho":"#F97316","Cartão de Crédito":"#8B5CF6","Outros":"#64748B"};
  return mapa[cat] || CORES[cat.length % CORES.length];
}
function atualizarGrafico(){
  let porCat={};for(let t of transacoes){if(t.tipo==="saida"){porCat[t.categoria]=(porCat[t.categoria]||0)+(Number(t.valor)||0)}}
  let labels=Object.keys(porCat);let valores=Object.values(porCat);
  let canvas=el("grafico");const sem=el("semDados");if(sem)sem.style.display=labels.length?"none":"block";
  if(canvas)canvas.style.display=labels.length?"block":"none";
  if(meuGrafico){meuGrafico.destroy();meuGrafico=null}
  const leg=el("legenda");if(leg)leg.innerHTML="";
  if(!canvas||labels.length===0)return;
  meuGrafico=new Chart(canvas,{type:"doughnut",data:{labels:labels,datasets:[{data:valores,backgroundColor:labels.map(corCategoria),borderColor:"#111",borderWidth:2}]},options:{responsive:true,plugins:{legend:{display:false}}}});
  let total=valores.reduce((a,b)=>a+b,0);let html="";
  for(let i=0;i<labels.length;i++){let pct=total>0?((valores[i]/total)*100).toFixed(0):0;html+='<span><i class="bolinha" style="background:'+corCategoria(labels[i])+'"></i>'+labels[i]+' - R$ '+Number(valores[i]).toFixed(0)+' ('+pct+'%)</span>'}  if(leg)leg.innerHTML=html;verificarAlerta();
}
function render(){
  let e=0,s=0,g=0;for(let t of transacoes){if(t.tipo=="entrada")e+=Number(t.valor)||0;else if(t.tipo=="guardado")g+=Number(t.valor)||0;else s+=Number(t.valor)||0}
  setText("saldo","R$ "+(e-s-g).toFixed(2));setText("entradas","R$ "+e.toFixed(2));setText("saidas","R$ "+s.toFixed(2));
  let busca=normalizar(el("busca")?.value||"");let mes=el("filtroMes")?.value||"todos";let tipo=el("filtroTipo")?.value||"todos";
  let html="";let qtd=0,totalFiltro=0;
  for(let idx=transacoes.length-1;idx>=0;idx--){let t=transacoes[idx];if(tipo!=="todos"&&t.tipo!==tipo)continue;if(busca&&!normalizar(t.desc).includes(busca)&&!normalizar(t.categoria).includes(busca))continue;if(mes!=="todos"&&!(t.data||"").startsWith(mes))continue;qtd++;totalFiltro+= t.tipo==='guardado' ? -(Number(t.valor)||0) : t.tipo==='saida' && tipo==='todos' ? -(Number(t.valor)||0) : (Number(t.valor)||0);let dataMostra=t.data?" • "+t.data.split("-").reverse().join("/"):"";html+='<div class="item"><span>'+String(t.desc).replace(/</g,"&lt;")+'<br><small style="color:#94A3B8">'+String(t.categoria).replace(/</g,"&lt;")+dataMostra+'</small></span><div style="text-align:right"><b style="color:'+(t.tipo==='guardado'?'#3B82F6':t.tipo==='entrada'?'#22C55E':'#EF4444')+'">'+(t.tipo==='guardado'||t.tipo==='entrada'?'+':'-')+' R$ '+Math.abs(Number(t.valor)).toFixed(2)+'</b><br><button onclick="editar('+idx+')" style="width:auto;padding:4px 8px;font-size:12px;margin-top:6px;background:#3B82F6;color:#fff">Editar</button> <button onclick="excluir('+idx+')" style="width:auto;padding:4px 8px;font-size:12px;margin-top:6px;background:#EF4444;color:#fff">X</button></div></div>'}
  setHTML("lista",html);setText("totalFiltrado",qtd+" resultado(s) • Total: R$ "+totalFiltro.toFixed(2));
  atualizarGrafico();verificarAlerta();atualizarMeta();preverSaldo();desenharCalendario();
}
function salvarMeta(){let v=Number(el("inputMeta").value);if(!v)return;localStorage.setItem("metaMes",v);atualizarMeta()}
function atualizarMeta(){
  let meta=Number(localStorage.getItem("metaMes")||0);let total=0;transacoes.forEach(t=>{if(t.tipo==="saida")total+=Number(t.valor||0)});
  if(!meta){setText("textoMeta","Defina sua meta do mês acima.");return}
  let perc=Math.round((total/meta)*100);setText("textoMeta","Você gastou R$ "+total.toFixed(2)+" de R$ "+meta.toFixed(2)+" ("+perc+"%)");
  el("barraMeta").style.width=Math.min(perc,100)+"%";let alerta=el("alertaMeta");let barra=el("barraMeta");
  if(perc>=100){alerta.innerText="Você atingiu 100% da sua meta!";alerta.style.color="#FF4D6D";barra.style.background="#FF4D6D"}
  else if(perc>=70){alerta.innerText="Atenção: você já atingiu "+perc+"% da sua meta!";alerta.style.color="#F59E0B";barra.style.background="#F59E0B"}
  else{alerta.innerText="Dentro da meta";alerta.style.color="#00D4FF";barra.style.background="#00D4FF"}
  el("inputMeta").value=meta;
}
atualizarMeta();
function criarCofrinho(){let nome=el("nome-cofrinho").value;let meta=parseFloat(el("meta-cofrinho").value);let emoji=el("emoji-cofrinho").value||'🐷';if(!nome||!meta){alert('Preenche o nome e a meta!');return}meusCofrinhos.push({nome,meta,emoji,valor:0});salvarERenderizar(true);el("nome-cofrinho").value='';el("meta-cofrinho").value='';el("emoji-cofrinho").value=''}
function adicionarValor(index){
  let valor=parseFloat(prompt('Quanto quer guardar?'));if(!valor||valor<=0)return;
  meusCofrinhos[index].valor+=valor;
  let nome=meusCofrinhos[index].nome;let cat=nome;if(nome==='Cofrinho Geral')cat='Porquinho';if(nome==='Investimentos')cat='Investimento';
  let dataDigitada = prompt('Qual a data? Pode digitar 05/11/2026 ou 2026-11-05. Vazio = hoje:');
  if(dataDigitada && dataDigitada.includes('/')){let p = dataDigitada.split('/');dataDigitada = p[2]+'-'+p[1].padStart(2,'0')+'-'+p[0].padStart(2,'0');}
  let hoje=new Date();let data = dataDigitada || hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  transacoes.push({desc:'Guardar em '+nome,valor:valor,categoria:cat,tipo:'guardado',data:data});
  salvarERenderizar(true);salvar();atualizarGrafico();
}
function tirarValor(index){
  let valor=parseFloat(prompt('Quanto quer resgatar?'));if(!valor||valor<=0)return;
  meusCofrinhos[index].valor-=valor;if(meusCofrinhos[index].valor<0)meusCofrinhos[index].valor=0;
  let nome=meusCofrinhos[index].nome;let cat=nome;if(nome==='Cofrinho Geral')cat='Porquinho';if(nome==='Investimentos')cat='Investimento';
  let dataDigitada = prompt('Qual a data? Pode digitar 05/11/2026 ou 2026-11-05. Vazio = hoje:');
  if(dataDigitada && dataDigitada.includes('/')){let p = dataDigitada.split('/');dataDigitada = p[2]+'-'+p[1].padStart(2,'0')+'-'+p[0].padStart(2,'0');}
  let hoje=new Date();let data = dataDigitada || hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  transacoes.push({desc:'Resgatar de '+nome,valor:valor,categoria:cat,tipo:'entrada',data:data});
  salvarERenderizar(true);salvar();atualizarGrafico();
}
function excluirCofrinho(index){if(confirm('Excluir esse cofrinho?')){meusCofrinhos.splice(index,1);salvarERenderizar(true)}}
function mostrarParcelas(){el('box-parcelas').style.display = el('forma-pag').value === 'credito' ? 'block' : 'none';}
function atualizarFatura(){
  let hoje = new Date(); let mes = hoje.getMonth(), ano = hoje.getFullYear();
  let fatura = transacoes.filter(t=>{
    if(t.tipo !== 'saida') return false;
    if(t.categoria !== 'Cartão de Crédito' && t.forma !== 'credito') return false;
    let d = new Date(t.data + 'T12:00:00');
    return d.getMonth() === mes && d.getFullYear() === ano;
  });
  let total = fatura.reduce((s,t)=> s + Number(t.valor||0), 0);
  setText("fatura", "R$ " + total.toFixed(2));
  setText("fatura-info", `Este mês • ${fatura.length} parcela(s)`);
}
function atualizarResumoCofrinhos(){
  let emerg = meusCofrinhos.find(c => c.nome === 'Fundo de Emergência');
  let invest = meusCofrinhos.find(c => c.nome === 'Investimentos');
  let porq = meusCofrinhos.find(c => c.nome === 'Cofrinho Geral');
  let v1 = emerg ? Number(emerg.valor)||0 : 0;
  let v2 = invest ? Number(invest.valor)||0 : 0;
  let v3 = porq ? Number(porq.valor)||0 : 0;
  let s1 = 0, s2 = 0, s3 = 0;
  transacoes.forEach(t=>{
    let val = Number(t.valor)||0;let d = String(t.desc||'');let sinal = 0;
    if(t.tipo==='guardado') sinal = 1;
    if(d.startsWith('Resgatar de')) sinal = -1;
    if(sinal===0) return;
    if(d.includes('Fundo de Emergência')) s1 += sinal*val;
    else if(d.includes('Investimentos')) s2 += sinal*val;
    else if(d.includes('Porquinho') || d.includes('Cofrinho Geral')) s3 += sinal*val;
  });
  if(s1 > v1) v1 = s1;if(s2 > v2) v2 = s2;if(s3 > v3) v3 = s3;
  let total = v1+v2+v3;
  setText("resumo-emergencia", "R$ " + v1.toFixed(2));
  setText("resumo-investimentos", "R$ " + v2.toFixed(2));
  setText("resumo-porquinho", "R$ " + v3.toFixed(2));
  setText("resumo-total", "R$ " + total.toFixed(2));
}
function salvarERenderizar(salvarNuvem=true){
  localStorage.setItem('meusCofrinhos',JSON.stringify(meusCofrinhos));
  if(salvarNuvem&&uidAtual){db.collection("usuarios").doc(uidAtual).set({lista:transacoes,cofrinhos:meusCofrinhos},{merge:true})}
  atualizarResumoCofrinhos();atualizarFatura();
  let lista=el('lista-cofrinhos');if(!lista)return;lista.innerHTML='';
  meusCofrinhos.forEach((c,i)=>{
    let pct=Math.min((c.valor/c.meta)*100,100);
    lista.innerHTML+=`<div style="background:#111;padding:15px;border-radius:12px;margin-bottom:12px;border:1px solid #222"><div style="display:flex;justify-content:space-between"><b>${c.emoji} ${c.nome}</b><span style="color:#FF4D6D;cursor:pointer" onclick="excluirCofrinho(${i})">X</span></div><div style="font-size:13px;margin:5px 0">R$ ${c.valor.toFixed(2)} de R$ ${c.meta.toFixed(2)} - ${pct.toFixed(0)}%</div><div style="background:#333;height:14px;border-radius:10px;margin:8px 0;overflow:hidden"><div style="background:${pct>=100?'#22C55E':pct>=70?'#F59E0B':'#00D4FF'};height:100%;width:${pct}%;border-radius:10px;transition:.5s"></div></div><div style="font-size:12px;color:#94A3B8">Falta R$ ${(c.meta - c.valor).toFixed(2)} pra bater a meta ${pct>=100?'🎉 Meta batida!':''}</div><div style="display:flex;gap:8px"><button onclick="adicionarValor(${i})" style="flex:1">+ Guardar</button><button onclick="tirarValor(${i})" style="flex:1;background:#333;color:#fff">- Resgatar</button></div></div>`;
  });
}
let fixas = JSON.parse(localStorage.getItem('fixas')||'[]');
function adicionarFixa(){
  let nome = document.getElementById('fixa-nome').value;
  let valor = parseFloat(document.getElementById('fixa-valor').value);
  let dia = parseInt(document.getElementById('fixa-dia').value);
  if(!nome || !valor || !dia) return alert('Preenche tudo!');
  fixas.push({id:Date.now(), nome, valor, dia, pagoMes:''});
  localStorage.setItem('fixas', JSON.stringify(fixas));
  document.getElementById('fixa-nome').value='';
  document.getElementById('fixa-valor').value='';
  document.getElementById('fixa-dia').value='';
  renderFixas();
}
function renderFixas(){
  let hoje = new Date();let mesAtual = (hoje.getMonth()+1) + '/' + hoje.getFullYear();
  const pendentes = fixas.filter(f => f.pagoMes !== mesAtual);
  const totalPendente = pendentes.reduce((s,f)=>s+Number(f.valor||0),0);
  const resumo = document.getElementById("resumoFixas");
  if(resumo){
    if(pendentes.length === 0){resumo.innerHTML = `🎉 Tudo pago em ${mesAtual}! Nenhuma conta pendente.`;resumo.style.borderColor = "#16A34A";resumo.style.color = "#D1FAE5";}
    else {resumo.innerHTML = `⏳ ${pendentes.length} conta(s) pra pagar em ${mesAtual} - <span style="color:#FF4D6D">R$ ${totalPendente.toFixed(2)}</span>`;resumo.style.borderColor = "#F59E0B";resumo.style.color = "#fff";}
  }
  let html = ''; let total = 0;
  fixas.forEach(f=>{
    let pago = f.pagoMes === mesAtual;total += f.valor;
    html += `<div style="border:1px solid #333;padding:10px;margin:5px;border-radius:8px;display:flex;justify-content:space-between"><span><b>${f.nome}</b><br>Vence dia ${f.dia} - R$ ${f.valor.toFixed(2)} - ${pago ? '✅ Pago' : '⏳ A pagar'}</span><span>${!pago ? `<button onclick="pagarFixa(${f.id})" style="width:auto;padding:6px 10px">Pagar</button>` : ''} <button onclick="excluirFixa(${f.id})" style="width:auto;padding:6px 10px;background:#333;color:#fff">X</button></span></div>`;
  });
  document.getElementById('lista-fixas').innerHTML = html || 'Nenhuma conta fixa ainda';
  document.getElementById('total-fixas').innerText = 'Total fixo do mês: R$ ' + total.toFixed(2);
}
function pagarFixa(id){
  let f = fixas.find(x=>x.id===id);let hoje = new Date();let mesAtual = (hoje.getMonth()+1) + '/' + hoje.getFullYear();
  let data = hoje.getFullYear() + '-' + String(hoje.getMonth()+1).padStart(2,'0') + '-' + String(f.dia).padStart(2,'0');
  transacoes.push({desc: f.nome + ' (Conta Fixa)', valor: f.valor, categoria: 'Moradia', tipo:'saida', data: data});
  localStorage.setItem('fixas', JSON.stringify(fixas));f.pagoMes = mesAtual;localStorage.setItem('fixas', JSON.stringify(fixas));
  renderFixas(); salvar();desenharCalendario();alert('Pago! Já foi pro extrato.');
}
function excluirFixa(id){fixas = fixas.filter(x=>x.id!==id);localStorage.setItem('fixas', JSON.stringify(fixas));renderFixas();}
renderFixas();
let mesCal = new Date().getMonth(), anoCal = new Date().getFullYear();
function mudarMes(d){ mesCal+=d; if(mesCal<0){mesCal=11;anoCal--} if(mesCal>11){mesCal=0;anoCal++} desenharCalendario(); }
function desenharCalendario(){
  const nomes=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  setText("tituloCalendario", nomes[mesCal]+" "+anoCal);
  const cal = el("calendario"); if(!cal) return;
  cal.innerHTML = ["D","S","T","Q","Q","S","S"].map(d=>`<div style="color:#94A3B8;font-weight:700">${d}</div>`).join("");
  const primeiro = new Date(anoCal, mesCal, 1).getDay();
  const dias = new Date(anoCal, mesCal+1, 0).getDate();
  for(let i=0;i<primeiro;i++) cal.innerHTML += `<div></div>`;
  const hoje = new Date();const mesChave = (mesCal+1)+"/"+anoCal;
  const listaFixas = (typeof fixas !== 'undefined' ? fixas : []) || [];
  for(let dia=1;dia<=dias;dia++){
    const chave = anoCal+"-"+String(mesCal+1).padStart(2,"0")+"-"+String(dia).padStart(2,"0");
    const doDia = transacoes.filter(t=>t.data===chave);
    const fixasDoDia = listaFixas.filter(f=>Number(f.dia)===dia);
    const fixasPagas = fixasDoDia.filter(f=>f.pagoMes===mesChave);
    const fixasPendentes = fixasDoDia.filter(f=>f.pagoMes!==mesChave);
    const doDiaNormais = doDia.filter(t=>t.tipo==="saida" && !String(t.desc||"").includes("(Conta Fixa)"));
    const totalPendente = doDiaNormais.reduce((s,t)=>s+Number(t.valor||0),0) + fixasPendentes.reduce((s,f)=>s+Number(f.valor||0),0);
    const temAlgo = doDia.length || fixasDoDia.length;
    const todasPagas = fixasDoDia.length>0 && fixasPendentes.length===0 && doDiaNormais.length===0;
    const parcialmentePago = fixasDoDia.length>0 && fixasPagas.length>0 && fixasPendentes.length>0;
    const ehHoje = dia===hoje.getDate() && mesCal===hoje.getMonth() && anoCal===hoje.getFullYear();
    let bg='transparent', borda='#222', corTexto='#fff', etiqueta='';
    if(todasPagas){ bg='#16A34A'; borda='#16A34A'; etiqueta='<div style="font-size:9px;color:#D1FAE5">✅ Pago</div>'; }
    else if(parcialmentePago){ bg='#1A1A1A'; borda='#F59E0B'; etiqueta='<div style="font-size:9px;color:#F59E0B">R$ '+totalPendente.toFixed(0)+' falta</div>'; }
    else if(temAlgo){ bg = ehHoje ? '#00D4FF' : '#1A1A1A'; borda='#00D4FF'; corTexto = ehHoje ? '#000' : '#fff'; etiqueta='<div style="font-size:9px;color:'+(ehHoje?'#000':'#FF4D6D')+'">R$ '+totalPendente.toFixed(0)+'</div>'; }
    else if(ehHoje){ bg='#00D4FF'; corTexto='#000'; }
    cal.innerHTML += `<div onclick="mostrarDia('${chave}')" style="padding:8px 2px;border-radius:10px;cursor:pointer;background:${bg};color:${corTexto};border:1px solid ${borda}">${dia}${etiqueta}</div>`;
  }
}
function mostrarDia(data){
  const doDia = transacoes.filter(t=>t.data===data);
  const diaNum = Number(data.split("-")[2]);
  const mesChave = Number(data.split("-")[1])+"/"+Number(data.split("-")[0]);
  const listaFixas = (typeof fixas !== 'undefined' ? fixas : []) || [];
  const fixasDoDia = listaFixas.filter(f=>Number(f.dia)===diaNum);
  if(!doDia.length && !fixasDoDia.length){ setHTML("detalheDia","Dia "+data.split("-").reverse().join("/")+" - Nada aqui 🎉"); return; }
  let html = "<b style='color:#fff'>"+data.split("-").reverse().join("/")+"</b><br>";
  html += doDia.map(t=>`${t.desc} - R$ ${Number(t.valor).toFixed(2)} (${t.categoria})`).join("<br>");
  if(fixasDoDia.length) html += "<br><b style='color:#F59E0B'>📌 Contas Fixas:</b><br>" + fixasDoDia.map(f=>`${f.pagoMes===mesChave?'✅ Pago':'⏳ A pagar'} - ${f.nome||f.desc} - R$ ${Number(f.valor).toFixed(2)} (venc. dia ${f.dia})`).join("<br>");
  setHTML("detalheDia", html);
}
salvarERenderizar(false);
desenharCalendario();
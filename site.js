(function(){
  const btn = document.querySelector("[data-menu-btn]");
  const menu = document.querySelector("[data-mobile-menu]");
  if (btn && menu){
    btn.addEventListener("click", () => menu.classList.toggle("isOpen"));
  }

  // Listing filters (page /imoveis/)
  const root = document.querySelector("[data-imoveis-root]");
  if (!root) return;

  const dataUrl = root.getAttribute("data-json");
  const wha = root.getAttribute("data-wa");
  const template = document.querySelector("#cardTpl");

  const els = {
    finalidade: document.querySelector("[name=finalidade]"),
    tipo: document.querySelector("[name=tipo]"),
    bairro: document.querySelector("[name=bairro]"),
    qmin: document.querySelector("[name=qmin]"),
    vmin: document.querySelector("[name=vmin]"),
    pmin: document.querySelector("[name=pmin]"),
    pmax: document.querySelector("[name=pmax]"),
    ordenar: document.querySelector("[name=ordenar]"),
    out: document.querySelector("[data-imoveis-out]"),
    count: document.querySelector("[data-imoveis-count]"),
    reset: document.querySelector("[data-reset]")
  };

  function brl(n){
    if (n === null || n === undefined || n === "") return "";
    const v = Number(n);
    if (Number.isNaN(v)) return String(n);
    return v.toLocaleString("pt-BR", { style:"currency", currency:"BRL", maximumFractionDigits:0 });
  }

  function getPrice(item, finalidade){
    // pick relevant price; for "ambos" show venda if exists else aluguel
    if (finalidade === "alugar") return item.preco_aluguel ?? null;
    if (finalidade === "comprar") return item.preco_venda ?? null;
    return item.preco_venda ?? item.preco_aluguel ?? null;
  }

  function matches(item){
    const fin = els.finalidade?.value || "";
    const tipo = els.tipo?.value || "";
    const bairro = els.bairro?.value || "";
    const qmin = Number(els.qmin?.value || 0);
    const vmin = Number(els.vmin?.value || 0);
    const pmin = Number(els.pmin?.value || 0);
    const pmax = Number(els.pmax?.value || 0);

    if (fin && fin !== "todos"){
      if (item.finalidade !== fin && item.finalidade !== "ambos") return false;
    }
    if (tipo && tipo !== "todos" && item.tipo !== tipo) return false;
    if (bairro && bairro !== "todos" && item.bairro !== bairro) return false;
    if ((item.quartos ?? 0) < qmin) return false;
    if ((item.vagas ?? 0) < vmin) return false;

    const price = getPrice(item, fin === "todos" ? "ambos" : fin);
    if (pmin && price !== null && Number(price) < pmin) return false;
    if (pmax && price !== null && Number(price) > pmax) return false;

    return item.status === "disponivel";
  }

  function sortItems(items){
    const ord = els.ordenar?.value || "recentes";
    const copy = [...items];
    if (ord === "maior_preco"){
      copy.sort((a,b)=> (getPrice(b, "ambos")||0) - (getPrice(a, "ambos")||0));
    } else if (ord === "menor_preco"){
      copy.sort((a,b)=> (getPrice(a, "ambos")||0) - (getPrice(b, "ambos")||0));
    } else {
      copy.sort((a,b)=> new Date(b.updated||b.date||0) - new Date(a.updated||a.date||0));
    }
    return copy;
  }

  function render(items){
    els.out.innerHTML = "";
    els.count.textContent = `${items.length} imóvel${items.length===1?"":"eis"} encontrado${items.length===1?"":"s"}`;
    const frag = document.createDocumentFragment();

    items.forEach(item=>{
      const node = template.content.cloneNode(true);
      const a = node.querySelector("[data-link]");
      const img = node.querySelector("img");
      const price = node.querySelector("[data-price]");
      const title = node.querySelector("[data-title]");
      const meta = node.querySelector("[data-meta]");
      const wa = node.querySelector("[data-wa]");
      const code = node.querySelector("[data-code]");

      a.href = item.url;
      img.src = item.cover || "/assets/placeholder.jpg";
      img.alt = item.titulo || "Imóvel em Santos";
      title.textContent = item.titulo || "Imóvel selecionado";
      code.textContent = item.codigo ? `Código: ${item.codigo}` : "";

      const fin = (els.finalidade?.value && els.finalidade.value!=="todos") ? els.finalidade.value : "ambos";
      const p = getPrice(item, fin);
      price.textContent = p ? brl(p) : "Sob consulta";

      meta.textContent = `${item.bairro} · ${item.area_m2||"--"} m² · ${item.quartos||0} qtos · ${item.vagas||0} vagas`;

      const msg = `Olá! Tenho interesse no imóvel código ${item.codigo||""} no bairro ${item.bairro}. Gostaria de mais informações e agendar uma visita.`;
      wa.href = `${wha}?text=${encodeURIComponent(msg)}`;

      frag.appendChild(node);
    });

    els.out.appendChild(frag);
  }

  let all = [];
  fetch(dataUrl)
    .then(r=>r.json())
    .then(json=>{
      all = json;
      updateBairros(all);
      apply();
    })
    .catch(()=>{
      els.out.innerHTML = `<div class="box">Não foi possível carregar os imóveis agora.</div>`;
    });

  function updateBairros(items){
    const bset = new Set(items.map(i=>i.bairro).filter(Boolean));
    const opts = ["<option value='todos'>Todos os bairros</option>"].concat(
      Array.from(bset).sort((a,b)=>a.localeCompare(b)).map(b=>`<option value="${b}">${b}</option>`)
    ).join("");
    if (els.bairro) els.bairro.innerHTML = opts;
  }

  function apply(){
    const filtered = sortItems(all.filter(matches));
    render(filtered);
  }

  Object.values(els).forEach(el=>{
    if (!el || !el.addEventListener) return;
    el.addEventListener("change", apply);
    el.addEventListener("input", apply);
  });

  if (els.reset){
    els.reset.addEventListener("click", ()=>{
      ["finalidade","tipo","bairro","qmin","vmin","pmin","pmax","ordenar"].forEach(n=>{
        const el = document.querySelector(`[name=${n}]`);
        if (!el) return;
        if (el.tagName === "SELECT") el.value = el.querySelector("option")?.value || "";
        else el.value = "";
      });
      apply();
    });
  }
})();

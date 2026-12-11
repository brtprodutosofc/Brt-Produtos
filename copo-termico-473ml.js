// ——— 🌍 CONFIGURAÇÕES GLOBAIS ——— 🌍 //
document.addEventListener("DOMContentLoaded", () => {
  // Impede clique direito / menu de contexto na tela
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });
  
  // Bloqueia arrastar elementos e imagens para fora ou salvar
  document.addEventListener("dragstart", (e) => {
    e.preventDefault();
  });
  
  // Bloqueia copiar, recortar e colar via eventos do navegador
  ["copy", "cut", "paste"].forEach((evento) => {
    document.addEventListener(evento, (e) => {
      e.preventDefault();
    });
  });
  
  // Bloqueia gesto de pinça com dois ou mais dedos no celular/tablet
  document.addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });
  
  // Bloqueia zoom por duplo toque rápido na tela
  let ultimoToque = 0;
  document.addEventListener("touchend", (e) => {
    const agora = Date.now();
    if (agora - ultimoToque <= 300) {
      e.preventDefault();
    }
    ultimoToque = agora;
  }, { passive: false });
  
  // Bloqueia atalhos de teclado comuns para inspeção, código-fonte, cópia e zoom
  document.addEventListener("keydown", (e) => {
    const tecla = e.key.toLowerCase();
    const ctrlOuCmd = e.ctrlKey || e.metaKey;
    
    if (
      e.key === "F12" ||
      (ctrlOuCmd && e.shiftKey && ["i", "j", "c"].includes(tecla)) ||
      (ctrlOuCmd && ["u", "s", "c", "x", "a", "p", "+", "-", "=", "0"].includes(tecla))
    ) {
      e.preventDefault();
    }
  });
  
  // Evita que erros não tratados quebrem o fluxo padrão do script na tela
  window.addEventListener("error", (e) => {
    e.preventDefault();
  });
  
  window.addEventListener("unhandledrejection", (e) => {
    e.preventDefault();
  });
});

// Carrossel automático de frases no topo
document.addEventListener("DOMContentLoaded", () => {
  const frases = document.querySelectorAll(".frase-topo");
  if (frases.length <= 1) return;
  
  let indiceAtual = 0;
  const tempoTroca = 5000; // 5 segundos por frase
  
  setInterval(() => {
    const fraseAtual = frases[indiceAtual];
    const proximoIndice = (indiceAtual + 1) % frases.length;
    const proximaFrase = frases[proximoIndice];
    
    fraseAtual.classList.remove("ativa");
    fraseAtual.classList.add("saindo");
    
    proximaFrase.classList.remove("saindo");
    proximaFrase.classList.add("ativa");
    
    setTimeout(() => {
      fraseAtual.classList.remove("saindo");
    }, 700);
    
    indiceAtual = proximoIndice;
  }, tempoTroca);
});

// Sincroniza a bolinha vermelha do carrinho conforme os produtos salvos no localStorage
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const bolinhas = document.querySelectorAll(".bolinha-carrinho-aviso");
  
  function lerItensSalvos() {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const dados = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(dados) ? dados : [];
    } catch (_) {
      return [];
    }
  }
  
  function atualizarBolinhaCarrinho() {
    const itens = lerItensSalvos();
    const temProduto = itens.some((item) => Number(item && item.quantidade ? item.quantidade : 0) > 0);
    
    bolinhas.forEach((bolinha) => {
      bolinha.hidden = !temProduto;
    });
  }
  
  atualizarBolinhaCarrinho();
  window.addEventListener("brt:carrinho-atualizado", atualizarBolinhaCarrinho);
  window.addEventListener("storage", atualizarBolinhaCarrinho);
  window.addEventListener("pageshow", atualizarBolinhaCarrinho);
});

// Copo Térmico: quantidade mínima 1, cálculo do valor (R$ 89,90) e botão de adicionar ao carrinho
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const btnDiminuir = document.getElementById("btn-diminuir-copo");
  const btnAumentar = document.getElementById("btn-aumentar-copo");
  const spanQtd = document.getElementById("qtd-copo");
  const elTotal = document.getElementById("valor-total-copo");
  const elTextoBotao = document.getElementById("texto-botao-copo");
  const btnAdicionarCarrinho = document.getElementById("btn-adicionar-copo");
  const cardInformacoes = document.querySelector(".card-informacoes-produto");
  const imgDestaque = document.querySelector(".imagem-destaque-produto");
  
  if (!btnDiminuir || !btnAumentar || !spanQtd || !elTotal || !elTextoBotao || !btnAdicionarCarrinho) return;
  
  const PRECO_UNITARIO = 89.90;
  let quantidade = 1;
  let estaCarregando = false;
  
  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }
  
  function salvarCopoNoCarrinho(qtdEscolhida) {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const listaAtual = bruto ? JSON.parse(bruto) : [];
      const itens = Array.isArray(listaAtual) ? listaAtual.slice() : [];
      
      const idItem = "copo-termico-01";
      const qtdNova = Math.max(1, Number(qtdEscolhida || 1));
      const indiceExistente = itens.findIndex((item) => item && item.id === idItem);
      
      if (indiceExistente >= 0) {
        const qtdSomada = Number(itens[indiceExistente].quantidade || 0) + qtdNova;
        itens[indiceExistente].quantidade = qtdSomada;
        itens[indiceExistente].precoUnitario = PRECO_UNITARIO;
        itens[indiceExistente].subtotal = Number((qtdSomada * PRECO_UNITARIO).toFixed(2));
        if (imgDestaque && imgDestaque.src) {
          itens[indiceExistente].imagem = imgDestaque.src;
        }
      } else {
        itens.push({
          id: idItem,
          nome: "Copo Térmico 473ML Com Abridor",
          variacao: "Padrão",
          quantidade: qtdNova,
          precoUnitario: PRECO_UNITARIO,
          subtotal: Number((qtdNova * PRECO_UNITARIO).toFixed(2)),
          imagem: imgDestaque && imgDestaque.src ? imgDestaque.src : ""
        });
      }
      
      localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
      window.dispatchEvent(new Event("brt:carrinho-atualizado"));
    } catch (_) {}
  }
  
  function atualizarCalculo() {
    if (quantidade < 1) {
      quantidade = 1;
    }
    
    const total = quantidade * PRECO_UNITARIO;
    const totalFormatado = formatarMoeda(total);
    
    spanQtd.textContent = String(quantidade);
    elTotal.textContent = totalFormatado;
    elTextoBotao.textContent = `Adicionar ao carrinho — ${totalFormatado}`;
    btnDiminuir.style.opacity = quantidade <= 1 ? "0.45" : "1";
  }
  
  function vincularToqueRapido(elemento, acao) {
    if (!elemento) return;
    let disparouTouch = false;
    
    elemento.addEventListener("touchend", (e) => {
      e.preventDefault();
      disparouTouch = true;
      if (estaCarregando) return;
      acao();
      setTimeout(() => {
        disparouTouch = false;
      }, 250);
    }, { passive: false });
    
    elemento.addEventListener("click", (e) => {
      if (disparouTouch) return;
      e.preventDefault();
      if (estaCarregando) return;
      acao();
    });
  }
  
  vincularToqueRapido(btnDiminuir, () => {
    if (estaCarregando) return;
    if (quantidade > 1) {
      quantidade -= 1;
      atualizarCalculo();
    }
  });
  
  vincularToqueRapido(btnAumentar, () => {
    if (estaCarregando) return;
    quantidade += 1;
    atualizarCalculo();
  });
  
  const popupCarrinho = document.getElementById("popup-carrinho-produto");
  const textoPopup = document.getElementById("texto-popup-carrinho");
  const iconeBotao = btnAdicionarCarrinho.querySelector(".icone-carrinho-produto");
  const TEMPO_CARREGAMENTO = 4000;
  
  let timerCarregamento = null;
  let timerPopup = null;
  
  function mostrarPopupSuave(mensagem) {
    if (!popupCarrinho || !textoPopup) return;
    textoPopup.textContent = mensagem;
    popupCarrinho.setAttribute("aria-hidden", "false");
    popupCarrinho.classList.add("visivel");
    
    clearTimeout(timerPopup);
    timerPopup = setTimeout(() => {
      popupCarrinho.classList.remove("visivel");
      popupCarrinho.setAttribute("aria-hidden", "true");
    }, 3200);
  }
  
  vincularToqueRapido(btnAdicionarCarrinho, () => {
    if (estaCarregando) return;
    estaCarregando = true;
    
    const qtdParaSalvar = quantidade;
    
    if (cardInformacoes) {
      cardInformacoes.classList.add("em-carregamento-carrinho");
    }
    btnAdicionarCarrinho.classList.add("carregando");
    btnAdicionarCarrinho.setAttribute("disabled", "true");
    btnAdicionarCarrinho.setAttribute("aria-disabled", "true");
    if (iconeBotao) {
      iconeBotao.textContent = "progress_activity";
    }
    elTextoBotao.textContent = "Carregando...";
    
    clearTimeout(timerCarregamento);
    timerCarregamento = setTimeout(() => {
      salvarCopoNoCarrinho(qtdParaSalvar);
      
      estaCarregando = false;
      if (cardInformacoes) {
        cardInformacoes.classList.remove("em-carregamento-carrinho");
      }
      btnAdicionarCarrinho.classList.remove("carregando");
      btnAdicionarCarrinho.removeAttribute("disabled");
      btnAdicionarCarrinho.removeAttribute("aria-disabled");
      if (iconeBotao) {
        iconeBotao.textContent = "add_shopping_cart";
      }
      
      quantidade = 1;
      atualizarCalculo();
      
      mostrarPopupSuave("Seu pedido já foi para o carrinho!");
    }, TEMPO_CARREGAMENTO);
  });
  
  atualizarCalculo();
});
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

// Efeito escrevendo sozinha a cada 10s e abrir/fechar explicação com transição suave
document.addEventListener("DOMContentLoaded", () => {
  const elementoPergunta = document.querySelector(".pergunta-digitando");
  if (elementoPergunta) {
    const textoCompleto = elementoPergunta.getAttribute("data-texto") || "Como divulgar na página?";
    const intervaloEspera = 10000; // 10 segundos após terminar de digitar
    let timeoutDigitacao = null;
    let timeoutRepeticao = null;
    
    function iniciarCicloDigitacao() {
      clearTimeout(timeoutDigitacao);
      clearTimeout(timeoutRepeticao);
      
      let indiceLetra = 0;
      elementoPergunta.textContent = "";
      elementoPergunta.classList.add("digitando");
      
      function escreverProximaLetra() {
        if (indiceLetra < textoCompleto.length) {
          elementoPergunta.textContent += textoCompleto.charAt(indiceLetra);
          indiceLetra += 1;
          timeoutDigitacao = setTimeout(escreverProximaLetra, 65);
        } else {
          timeoutRepeticao = setTimeout(() => {
            elementoPergunta.classList.remove("digitando");
            iniciarCicloDigitacao();
          }, intervaloEspera);
        }
      }
      
      timeoutDigitacao = setTimeout(escreverProximaLetra, 250);
    }
    
    iniciarCicloDigitacao();
  }
  
  const gatilho = document.querySelector(".gatilho-explicacao");
  const painel = document.getElementById("conteudo-explicacao-divulgar");
  
  if (gatilho && painel) {
    let timeoutFechar = null;
    painel.hidden = true;
    painel.classList.remove("aberto");
    
    gatilho.addEventListener("click", () => {
      const estaAberto = gatilho.getAttribute("aria-expanded") === "true";
      clearTimeout(timeoutFechar);
      
      if (estaAberto) {
        gatilho.setAttribute("aria-expanded", "false");
        painel.classList.remove("aberto");
        timeoutFechar = setTimeout(() => {
          if (gatilho.getAttribute("aria-expanded") === "false") {
            painel.hidden = true;
          }
        }, 450);
      } else {
        gatilho.setAttribute("aria-expanded", "true");
        painel.hidden = false;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            painel.classList.add("aberto");
          });
        });
      }
    });
  }
});

// ——— 🔚 FIM DO CÓDIGO 🔚 ——— //

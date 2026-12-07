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

  // Bloqueia copiar, recortar e colar apenas fora do campo de nome da camiseta
  ["copy", "cut", "paste"].forEach((evento) => {
    document.addEventListener(evento, (e) => {
      if (e.target && e.target.id === "input-nome-camiseta") return;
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

    // Faz a frase atual subir, desfocar e desaparecer
    fraseAtual.classList.remove("ativa");
    fraseAtual.classList.add("saindo");

    // Prepara a próxima frase para entrar desembaçando
    proximaFrase.classList.remove("saindo");
    proximaFrase.classList.add("ativa");

    // Limpa a classe de saída após a animação terminar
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

// Gênero (Masculino/Feminino), Tamanho (P, M, G, GG), quantidade mínima 1, nome na camiseta, cálculo do valor (R$ 69,00) e botão de adicionar ao carrinho
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const botoesGenero = document.querySelectorAll("[data-genero]");
  const botoesTamanho = document.querySelectorAll("[data-tamanho]");
  const textoTamanho = document.getElementById("tamanho-selecionado-texto");
  const btnDiminuir = document.getElementById("btn-diminuir-camiseta");
  const btnAumentar = document.getElementById("btn-aumentar-camiseta");
  const spanQtd = document.getElementById("qtd-camiseta");
  const inputNome = document.getElementById("input-nome-camiseta");
  const caixaNome = inputNome ? inputNome.closest(".caixa-input-nome-camiseta") : null;
  const erroNome = document.getElementById("erro-nome-camiseta");
  const elTotal = document.getElementById("valor-total-camiseta");
  const elTextoBotao = document.getElementById("texto-botao-carrinho");
  const btnAdicionarCarrinho = document.getElementById("btn-adicionar-carrinho");
  const cardInformacoes = document.querySelector(".card-informacoes-camiseta");
  const imgDestaque = document.querySelector(".imagem-destaque-camiseta");

  if (!btnDiminuir || !btnAumentar || !spanQtd || !elTotal || !elTextoBotao || !btnAdicionarCarrinho) return;

  const PRECO_UNITARIO = 69.00;
  const IMAGENS_GENERO = {
    Masculino: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/model.1.png",
    Feminino: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/fem-model1.png"
  };

  let generoAtual = "Masculino";
  let tamanhoAtual = "P";
  let quantidade = 1;
  let estaCarregando = false;

  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function limparErroNome() {
    if (erroNome) {
      erroNome.textContent = "";
    }
    if (caixaNome) {
      caixaNome.classList.remove("invalido");
    }
  }

  function mostrarErroNome(mensagem) {
    if (erroNome) {
      erroNome.textContent = mensagem;
    }
    if (caixaNome) {
      caixaNome.classList.add("invalido");
    }
  }

  function atualizarImagemGenero() {
    if (!imgDestaque) return;
    const novaImagem = IMAGENS_GENERO[generoAtual] || IMAGENS_GENERO.Masculino;
    if (imgDestaque.src !== novaImagem) {
      imgDestaque.src = novaImagem;
    }
  }

  function salvarCamisetaNoCarrinho(generoEscolhido, tamanhoEscolhido, qtdEscolhida, nomePersonalizado) {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const listaAtual = bruto ? JSON.parse(bruto) : [];
      const itens = Array.isArray(listaAtual) ? listaAtual.slice() : [];

      const nomeLimpo = String(nomePersonalizado || "").trim();
      const sufixoGenero = String(generoEscolhido || "Masculino").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const sufixoNome = nomeLimpo.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const idItem = `camiseta-01-${sufixoGenero}-${tamanhoEscolhido}-${sufixoNome}`;
      const qtdNova = Math.max(1, Number(qtdEscolhida || 1));
      const indiceExistente = itens.findIndex((item) => item && item.id === idItem);
      const imagemSalva = IMAGENS_GENERO[generoEscolhido] || (imgDestaque && imgDestaque.src ? imgDestaque.src : "");

      if (indiceExistente >= 0) {
        const qtdSomada = Number(itens[indiceExistente].quantidade || 0) + qtdNova;
        itens[indiceExistente].quantidade = qtdSomada;
        itens[indiceExistente].precoUnitario = PRECO_UNITARIO;
        itens[indiceExistente].subtotal = Number((qtdSomada * PRECO_UNITARIO).toFixed(2));
        itens[indiceExistente].imagem = imagemSalva;
      } else {
        itens.push({
          id: idItem,
          nome: "Camiseta Brota Tchuca Preta",
          variacao: `${generoEscolhido} • Tamanho ${tamanhoEscolhido} • Nome: ${nomeLimpo}`,
          nomeCamiseta: nomeLimpo,
          quantidade: qtdNova,
          precoUnitario: PRECO_UNITARIO,
          subtotal: Number((qtdNova * PRECO_UNITARIO).toFixed(2)),
          imagem: imagemSalva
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

    botoesGenero.forEach((btn) => {
      const ativo = btn.dataset.genero === generoAtual;
      btn.classList.toggle("ativo", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    botoesTamanho.forEach((btn) => {
      const ativo = btn.dataset.tamanho === tamanhoAtual;
      btn.classList.toggle("ativo", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    atualizarImagemGenero();

    if (textoTamanho) {
      textoTamanho.textContent = `${generoAtual} • Tamanho: ${tamanhoAtual}`;
    }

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

  botoesGenero.forEach((btn) => {
    vincularToqueRapido(btn, () => {
      if (estaCarregando) return;
      generoAtual = btn.dataset.genero || "Masculino";
      atualizarCalculo();
    });
  });

  botoesTamanho.forEach((btn) => {
    vincularToqueRapido(btn, () => {
      if (estaCarregando) return;
      tamanhoAtual = btn.dataset.tamanho || "P";
      atualizarCalculo();
    });
  });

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

  if (inputNome) {
    inputNome.addEventListener("input", () => {
      if (inputNome.value.trim().length > 0) {
        limparErroNome();
      }
    });
  }

  const popupCarrinho = document.getElementById("popup-carrinho-camiseta");
  const textoPopup = document.getElementById("texto-popup-carrinho");
  const iconeBotao = btnAdicionarCarrinho.querySelector(".icone-carrinho-camiseta");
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

  // Animação de carregando por 4s bloqueando cliques em gênero/tamanho/quantidade/nome, com rolagem livre
  vincularToqueRapido(btnAdicionarCarrinho, () => {
    if (estaCarregando) return;

    const nomeEscolhido = inputNome ? inputNome.value.trim() : "";
    if (!nomeEscolhido) {
      mostrarErroNome("Digite o nome que você quer na camiseta.");
      if (inputNome) {
        inputNome.focus();
      }
      return;
    }

    limparErroNome();
    estaCarregando = true;

    const generoParaSalvar = generoAtual;
    const tamanhoParaSalvar = tamanhoAtual;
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
      salvarCamisetaNoCarrinho(generoParaSalvar, tamanhoParaSalvar, qtdParaSalvar, nomeEscolhido);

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

      generoAtual = "Masculino";
      tamanhoAtual = "P";
      quantidade = 1;
      if (inputNome) {
        inputNome.value = "";
      }
      limparErroNome();
      atualizarCalculo();

      mostrarPopupSuave("Seu pedido já foi para o carrinho!");
    }, TEMPO_CARREGAMENTO);
  });

  atualizarCalculo();
});

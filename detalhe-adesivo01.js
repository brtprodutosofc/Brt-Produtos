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

// Estilo (normal/holografico), tamanho (pequeno/grande), laminação (sem/com), quantidade mínima 1, cálculo do valor e botão de adicionar ao carrinho
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const botoesEstilo = document.querySelectorAll("[data-estilo]");
  const botoesTamanho = document.querySelectorAll("[data-tamanho]");
  const botoesLaminacao = document.querySelectorAll("[data-laminacao]");
  const tituloAdesivo = document.getElementById("nome-adesivo-detalhe");
  const badgeDestaque = document.getElementById("badge-destaque-adesivo");
  const resumoVariacao = document.getElementById("resumo-variacao-adesivo");
  const precoOpcaoSem = document.getElementById("preco-opcao-sem");
  const precoOpcaoCom = document.getElementById("preco-opcao-com");
  const elValorUnitario = document.getElementById("valor-unitario-adesivo");
  const btnDiminuir = document.getElementById("btn-diminuir-adesivo");
  const btnAumentar = document.getElementById("btn-aumentar-adesivo");
  const spanQtd = document.getElementById("qtd-adesivo");
  const elTotal = document.getElementById("valor-total-adesivo");
  const elTextoBotao = document.getElementById("texto-botao-carrinho-adesivo");
  const btnAdicionarCarrinho = document.getElementById("btn-adicionar-carrinho-adesivo");
  const cardInformacoes = document.querySelector(".card-informacoes-adesivo");
  const caixaDestaque = document.querySelector(".caixa-destaque-adesivo");
  const imgDestaque = document.querySelector(".imagem-destaque-adesivo");

  if (!btnDiminuir || !btnAumentar || !spanQtd || !elTotal || !elTextoBotao || !btnAdicionarCarrinho) return;

  const IMAGENS_ESTILO = {
    normal: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/ads-brota-tchuca-oficial.png",
    holografico: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/ads-brota-tchuca-holografico.png"
  };

  const TABELA_PRECOS = {
    normal: {
      nomeProduto: "Adesivo Brota Tchuca Oficial",
      rotuloEstilo: "Normal",
      badge: "ADESIVO OFICIAL",
      pequeno: {
        medida: "18x7 cm",
        sem: 15.00,
        com: 20.00
      },
      grande: {
        medida: "70x30 cm",
        sem: 50.00,
        com: 60.00
      }
    },
    holografico: {
      nomeProduto: "Adesivo Brota Tchuca Holográfico",
      rotuloEstilo: "Holográfico",
      badge: "HOLOGRÁFICO",
      pequeno: {
        medida: "18x7 cm",
        sem: 25.00,
        com: 30.00
      },
      grande: {
        medida: "70x30 cm",
        sem: 70.00,
        com: 80.00
      }
    }
  };

  let estiloAtual = "normal";
  let tamanhoAtual = "pequeno";
  let laminacaoAtual = "sem";
  let quantidade = 1;
  let estaCarregando = false;
  let timerImagem = null;

  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function atualizarImagemEstilo(novoEstilo) {
    const destinoSrc = IMAGENS_ESTILO[novoEstilo] || IMAGENS_ESTILO.normal;
    const ehHolografico = novoEstilo === "holografico";

    if (caixaDestaque) {
      caixaDestaque.classList.toggle("modo-holografico", ehHolografico);
    }

    if (badgeDestaque) {
      const configEstilo = TABELA_PRECOS[novoEstilo] || TABELA_PRECOS.normal;
      badgeDestaque.textContent = configEstilo.badge;
    }

    if (!imgDestaque || imgDestaque.getAttribute("src") === destinoSrc) return;

    clearTimeout(timerImagem);
    imgDestaque.classList.add("trocando-imagem");

    timerImagem = setTimeout(() => {
      imgDestaque.alt = ehHolografico
        ? "Imagem destaque do Adesivo Brota Tchuca Holográfico"
        : "Imagem destaque do Adesivo Brota Tchuca";
      imgDestaque.setAttribute("src", destinoSrc);

      const concluirTransicao = () => {
        imgDestaque.classList.remove("trocando-imagem");
      };

      if (imgDestaque.complete) {
        requestAnimationFrame(concluirTransicao);
      } else {
        imgDestaque.addEventListener("load", concluirTransicao, { once: true });
        imgDestaque.addEventListener("error", concluirTransicao, { once: true });
      }
    }, 180);
  }

  function obterDadosVariacao(est, tam, lam) {
    const configEstilo = TABELA_PRECOS[est] || TABELA_PRECOS.normal;
    const configTamanho = configEstilo[tam] || configEstilo.pequeno;
    const precoUnitario = configTamanho[lam] ?? configTamanho.sem;
    const textoLaminacao = lam === "com" ? "Com laminação" : "Sem laminação";
    return {
      nomeProduto: configEstilo.nomeProduto,
      rotuloEstilo: configEstilo.rotuloEstilo,
      medida: configTamanho.medida,
      precoUnitario: precoUnitario,
      textoLaminacao: textoLaminacao,
      imagem: IMAGENS_ESTILO[est] || IMAGENS_ESTILO.normal
    };
  }

  function salvarAdesivoNoCarrinho(estEscolhido, tamEscolhido, lamEscolhida, qtdEscolhida) {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const listaAtual = bruto ? JSON.parse(bruto) : [];
      const itens = Array.isArray(listaAtual) ? listaAtual.slice() : [];

      const variacaoInfo = obterDadosVariacao(estEscolhido, tamEscolhido, lamEscolhida);
      const idItem = `adesivo-01-${estEscolhido}-${tamEscolhido}-${lamEscolhida}`;
      const qtdNova = Math.max(1, Number(qtdEscolhida || 1));
      const indiceExistente = itens.findIndex((item) => item && item.id === idItem);

      if (indiceExistente >= 0) {
        const qtdSomada = Number(itens[indiceExistente].quantidade || 0) + qtdNova;
        itens[indiceExistente].quantidade = qtdSomada;
        itens[indiceExistente].precoUnitario = variacaoInfo.precoUnitario;
        itens[indiceExistente].subtotal = Number((qtdSomada * variacaoInfo.precoUnitario).toFixed(2));
      } else {
        itens.push({
          id: idItem,
          nome: variacaoInfo.nomeProduto,
          variacao: `${variacaoInfo.rotuloEstilo} • ${variacaoInfo.medida} • ${variacaoInfo.textoLaminacao}`,
          quantidade: qtdNova,
          precoUnitario: variacaoInfo.precoUnitario,
          subtotal: Number((qtdNova * variacaoInfo.precoUnitario).toFixed(2)),
          imagem: variacaoInfo.imagem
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

    const configEstilo = TABELA_PRECOS[estiloAtual] || TABELA_PRECOS.normal;
    const configTamanho = configEstilo[tamanhoAtual] || configEstilo.pequeno;
    const variacaoInfo = obterDadosVariacao(estiloAtual, tamanhoAtual, laminacaoAtual);
    const total = quantidade * variacaoInfo.precoUnitario;
    const totalFormatado = formatarMoeda(total);
    const unitarioFormatado = formatarMoeda(variacaoInfo.precoUnitario);

    botoesEstilo.forEach((btn) => {
      const ativo = btn.dataset.estilo === estiloAtual;
      btn.classList.toggle("ativo", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    botoesTamanho.forEach((btn) => {
      const ativo = btn.dataset.tamanho === tamanhoAtual;
      btn.classList.toggle("ativo", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    botoesLaminacao.forEach((btn) => {
      const ativo = btn.dataset.laminacao === laminacaoAtual;
      btn.classList.toggle("ativo", ativo);
      btn.setAttribute("aria-pressed", String(ativo));
    });

    if (tituloAdesivo) {
      tituloAdesivo.textContent = variacaoInfo.nomeProduto;
    }

    if (precoOpcaoSem) {
      precoOpcaoSem.textContent = formatarMoeda(configTamanho.sem);
    }

    if (precoOpcaoCom) {
      precoOpcaoCom.textContent = formatarMoeda(configTamanho.com);
    }

    if (resumoVariacao) {
      resumoVariacao.textContent = `${variacaoInfo.rotuloEstilo} • ${variacaoInfo.medida} • ${variacaoInfo.textoLaminacao}`;
    }

    if (elValorUnitario) {
      elValorUnitario.textContent = `Unitário: ${unitarioFormatado}`;
    }

    spanQtd.textContent = String(quantidade);
    elTotal.textContent = totalFormatado;
    elTextoBotao.textContent = `Adicionar ao carrinho — ${totalFormatado}`;

    btnDiminuir.style.opacity = quantidade <= 1 ? "0.45" : "1";

    atualizarImagemEstilo(estiloAtual);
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

  botoesEstilo.forEach((btn) => {
    vincularToqueRapido(btn, () => {
      if (estaCarregando) return;
      estiloAtual = btn.dataset.estilo || "normal";
      atualizarCalculo();
    });
  });

  botoesTamanho.forEach((btn) => {
    vincularToqueRapido(btn, () => {
      if (estaCarregando) return;
      tamanhoAtual = btn.dataset.tamanho || "pequeno";
      atualizarCalculo();
    });
  });

  botoesLaminacao.forEach((btn) => {
    vincularToqueRapido(btn, () => {
      if (estaCarregando) return;
      laminacaoAtual = btn.dataset.laminacao || "sem";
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

  const popupCarrinho = document.getElementById("popup-carrinho-adesivo");
  const textoPopup = document.getElementById("texto-popup-carrinho-adesivo");
  const iconeBotao = btnAdicionarCarrinho.querySelector(".icone-carrinho-adesivo");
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

  // Animação de carregando por 4s bloqueando cliques em estilo/tamanho/laminação/quantidade, com rolagem livre
  vincularToqueRapido(btnAdicionarCarrinho, () => {
    if (estaCarregando) return;
    estaCarregando = true;

    const estParaSalvar = estiloAtual;
    const tamParaSalvar = tamanhoAtual;
    const lamParaSalvar = laminacaoAtual;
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
      salvarAdesivoNoCarrinho(estParaSalvar, tamParaSalvar, lamParaSalvar, qtdParaSalvar);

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

      estiloAtual = "normal";
      tamanhoAtual = "pequeno";
      laminacaoAtual = "sem";
      quantidade = 1;
      atualizarCalculo();

      mostrarPopupSuave("Seu pedido já foi para o carrinho!");
    }, TEMPO_CARREGAMENTO);
  });

  atualizarCalculo();
});

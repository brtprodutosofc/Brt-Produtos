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

// Gerenciamento do carrinho com localStorage e bolinha vermelha
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const listaItens = document.getElementById("lista-itens-carrinho");
  const estadoVazio = document.getElementById("estado-carrinho-vazio");
  const resumoCarrinho = document.getElementById("resumo-carrinho");
  const subtituloCarrinho = document.getElementById("subtitulo-carrinho");
  const quantidadeTotalEl = document.getElementById("quantidade-total-carrinho");
  const subtotalEl = document.getElementById("subtotal-carrinho");
  const btnLimparCarrinho = document.getElementById("btn-limpar-carrinho");
  const bolinhas = document.querySelectorAll(".bolinha-carrinho-aviso");

  if (!listaItens || !estadoVazio || !resumoCarrinho) return;

  function parsePreco(valor) {
    if (typeof valor === "number") {
      return Number.isFinite(valor) ? valor : 0;
    }
    if (typeof valor === "string") {
      const limpo = valor.replace(/[^\d.,-]/g, "").trim();
      if (!limpo) return 0;

      if (limpo.includes(",") && limpo.includes(".")) {
        const normalizado = limpo.replace(/\./g, "").replace(",", ".");
        const num = parseFloat(normalizado);
        return Number.isFinite(num) ? num : 0;
      }

      if (limpo.includes(",")) {
        const num = parseFloat(limpo.replace(",", "."));
        return Number.isFinite(num) ? num : 0;
      }

      const num = parseFloat(limpo);
      return Number.isFinite(num) ? num : 0;
    }
    return 0;
  }

  function inferirPrecoCatalogo(nome, id) {
    const base = `${nome} ${id}`.toLowerCase();
    if (base.includes("preta") || base.includes("camiseta01")) return 69;
    if (base.includes("branca") || base.includes("camiseta02")) return 60.9;
    if (base.includes("adesivo")) return 15;
    if (base.includes("repertorio") || base.includes("repertório")) return 7.99;
    return 0;
  }

  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function lerItens() {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const dados = bruto ? JSON.parse(bruto) : [];
      if (!Array.isArray(dados)) return [];

      return dados
        .filter((item) => item && typeof item === "object")
        .map((item, idx) => {
          const id = String(item.id || `item-${idx}`);
          const nome = String(item.nome || item.titulo || "Produto brtprodutos");
          const precoBruto =
            item.preco ??
            item.valor ??
            item.precoUnitario ??
            item.preco_unitario ??
            item.total ??
            0;

          let preco = parsePreco(precoBruto);
          if (preco <= 0) {
            preco = inferirPrecoCatalogo(nome, id);
          }

          return {
            id,
            nome,
            variacao: String(item.variacao || item.detalhe || item.tamanho || ""),
            preco,
            quantidade: Math.max(1, parseInt(item.quantidade, 10) || 1),
            imagem: String(item.imagem || "")
          };
        });
    } catch (_) {
      return [];
    }
  }

  function salvarItens(itens) {
    try {
      localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
      window.dispatchEvent(new CustomEvent("brt:carrinho-atualizado", { detail: { itens } }));
    } catch (_) {}
  }

  function atualizarBolinhaCarrinho(itens) {
    const temProduto = itens.some((item) => Number(item.quantidade || 0) > 0);
    bolinhas.forEach((bolinha) => {
      bolinha.hidden = !temProduto;
    });
  }

  function renderizarCarrinho() {
    const itens = lerItens();
    atualizarBolinhaCarrinho(itens);

    const totalQuantidade = itens.reduce((acc, item) => acc + item.quantidade, 0);
    const totalValor = itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

    if (subtituloCarrinho) {
      subtituloCarrinho.textContent =
        totalQuantidade === 1 ? "1 item adicionado" : `${totalQuantidade} itens adicionados`;
    }

    if (itens.length === 0) {
      listaItens.innerHTML = "";
      estadoVazio.hidden = false;
      resumoCarrinho.hidden = true;
      return;
    }

    estadoVazio.hidden = true;
    resumoCarrinho.hidden = false;

    if (quantidadeTotalEl) quantidadeTotalEl.textContent = String(totalQuantidade);
    if (subtotalEl) subtotalEl.textContent = formatarMoeda(totalValor);

    listaItens.innerHTML = itens
      .map((item) => {
        const thumbHtml = item.imagem
          ? `<img src="${item.imagem}" alt="${item.nome}" class="img-item-carrinho" />`
          : `<span class="material-symbols-outlined icone-thumb-item" aria-hidden="true">shopping_bag</span>`;

        const variacaoHtml = item.variacao
          ? `<p class="variacao-item-carrinho">${item.variacao}</p>`
          : "";

        const totalItem = item.preco * item.quantidade;
        const precoTexto =
          totalItem > 0
            ? `${formatarMoeda(totalItem)}${item.quantidade > 1 ? ` (${formatarMoeda(item.preco)} un.)` : ""}`
            : "Valor não informado";

        return `
          <article class="card-item-carrinho" data-id="${item.id}">
            <div class="thumb-item-carrinho">
              ${thumbHtml}
            </div>
            <div class="info-item-carrinho">
              <h2 class="nome-item-carrinho">${item.nome}</h2>
              ${variacaoHtml}
              <p class="preco-item-carrinho">${precoTexto}</p>
              <div class="controles-item-carrinho">
                <div class="caixa-quantidade">
                  <button type="button" class="btn-qtd" data-acao="diminuir" data-id="${item.id}" aria-label="Diminuir quantidade">−</button>
                  <span class="valor-qtd">${item.quantidade}</span>
                  <button type="button" class="btn-qtd" data-acao="aumentar" data-id="${item.id}" aria-label="Aumentar quantidade">+</button>
                </div>
                <button type="button" class="btn-remover-item" data-acao="remover" data-id="${item.id}" aria-label="Remover item">
                  <span class="material-symbols-outlined icone-lixeira" aria-hidden="true">delete</span>
                  <span>Remover</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  listaItens.addEventListener("click", (e) => {
    const botao = e.target.closest("button[data-acao][data-id]");
    if (!botao) return;

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;
    let itens = lerItens();

    if (acao === "aumentar") {
      itens = itens.map((item) =>
        item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item
      );
    } else if (acao === "diminuir") {
      itens = itens
        .map((item) =>
          item.id === id ? { ...item, quantidade: item.quantidade - 1 } : item
        )
        .filter((item) => item.quantidade > 0);
    } else if (acao === "remover") {
      itens = itens.filter((item) => item.id !== id);
    }

    salvarItens(itens);
    renderizarCarrinho();
  });

  if (btnLimparCarrinho) {
    btnLimparCarrinho.addEventListener("click", () => {
      salvarItens([]);
      renderizarCarrinho();
    });
  }

  renderizarCarrinho();
  window.addEventListener("brt:carrinho-atualizado", renderizarCarrinho);
  window.addEventListener("storage", renderizarCarrinho);
  window.addEventListener("pageshow", renderizarCarrinho);
});

// ——— 🔚 FIM DO CÓDIGO 🔚 ——— //
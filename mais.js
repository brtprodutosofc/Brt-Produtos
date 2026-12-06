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

// Histórico de Compras salvo no localStorage
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_HISTORICO = "brt_historico_pedidos";
  const WHATSAPP_NUMERO = "5598988755520";

  const conteudoPrincipalMais = document.getElementById("conteudo-principal-mais");
  const secaoHistorico = document.getElementById("secao-historico-compras");
  const btnAbrirHistorico = document.getElementById("btn-abrir-historico");
  const btnVoltarMais = document.getElementById("btn-voltar-mais");
  const btnLimparHistorico = document.getElementById("btn-limpar-historico");
  const badgeQtdHistorico = document.getElementById("badge-qtd-historico");
  const subtituloHistorico = document.getElementById("subtitulo-historico-compras");
  const listaHistorico = document.getElementById("lista-historico-pedidos");
  const estadoVazioHistorico = document.getElementById("estado-historico-vazio");

  if (!conteudoPrincipalMais || !secaoHistorico || !btnAbrirHistorico || !btnVoltarMais || !listaHistorico || !estadoVazioHistorico) {
    return;
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function formatarDataHora(isoString) {
    try {
      const data = isoString ? new Date(isoString) : new Date();
      if (Number.isNaN(data.getTime())) return "Data não informada";
      return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_) {
      return "Data não informada";
    }
  }

  function lerHistorico() {
    try {
      const bruto = localStorage.getItem(CHAVE_HISTORICO);
      const dados = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(dados) ? dados : [];
    } catch (_) {
      return [];
    }
  }

  function salvarHistorico(pedidos) {
    try {
      localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(pedidos));
      window.dispatchEvent(new CustomEvent("brt:historico-atualizado", { detail: { pedidos } }));
    } catch (_) {}
  }

  function atualizarBadgeHistorico(pedidos) {
    const qtd = pedidos.length;
    if (badgeQtdHistorico) {
      badgeQtdHistorico.textContent = String(qtd);
      badgeQtdHistorico.hidden = qtd === 0;
    }
  }

  function renderizarHistorico() {
    const pedidos = lerHistorico();
    atualizarBadgeHistorico(pedidos);

    if (subtituloHistorico) {
      subtituloHistorico.textContent =
        pedidos.length === 1 ? "1 pedido registrado" : `${pedidos.length} pedidos registrados`;
    }

    if (btnLimparHistorico) {
      btnLimparHistorico.hidden = pedidos.length === 0;
    }

    if (pedidos.length === 0) {
      listaHistorico.innerHTML = "";
      estadoVazioHistorico.hidden = false;
      return;
    }

    estadoVazioHistorico.hidden = true;

    listaHistorico.innerHTML = pedidos
      .map((pedido, index) => {
        const codigo = pedido.codigo || `#${String(pedidos.length - index).padStart(3, "0")}`;
        const dataFormatada = formatarDataHora(pedido.dataHora);
        const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
        const subtotal = Number(pedido.subtotal || 0);
        const pagamento = pedido.pagamento || "Pix";
        const enderecoResumo = pedido.enderecoResumo || "Endereço não informado";
        const linkWhatsApp =
          pedido.whatsappUrl ||
          `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
            `Olá! Gostaria de confirmar meu pedido ${codigo} na *brtprodutos – Brota Tchuca Oficial*.`
          )}`;

        const itensHtml =
          itens.length > 0
            ? itens
                .map((item) => {
                  const qtd = Math.max(1, parseInt(item.quantidade, 10) || 1);
                  const nome = item.nome || "Produto";
                  const variacao = item.variacao ? `<span class="item-variacao-historico">${item.variacao}</span>` : "";
                  const subItem = formatarMoeda(Number(item.subtotal || 0));
                  return `
                    <li class="item-linha-historico">
                      <div class="item-nome-detalhe-historico">
                        <span>${qtd}x ${nome}</span>
                        ${variacao}
                      </div>
                      <span class="item-subtotal-historico">${subItem}</span>
                    </li>
                  `;
                })
                .join("")
            : `<li class="item-linha-historico"><span class="item-variacao-historico">Itens não listados</span></li>`;

        return `
          <article class="card-pedido-historico">
            <div class="topo-pedido-historico">
              <strong class="codigo-pedido-historico">Pedido ${codigo}</strong>
              <span class="data-pedido-historico">${dataFormatada}</span>
            </div>

            <ul class="itens-pedido-historico">
              ${itensHtml}
            </ul>

            <div class="rodape-financeiro-historico">
              <div class="linha-fin-historico">
                <span>Pagamento</span>
                <strong>${pagamento}</strong>
              </div>
              <div class="linha-fin-historico">
                <span>Subtotal</span>
                <strong class="subtotal-historico-destaque">${formatarMoeda(subtotal)}</strong>
              </div>
            </div>

            <p class="endereco-pedido-historico">${enderecoResumo}</p>

            <a
              href="${linkWhatsApp}"
              target="_blank"
              rel="noopener noreferrer"
              class="botao-reenviar-whatsapp"
            >
              <i class="bi bi-whatsapp" aria-hidden="true"></i>
              <span>Reenviar no WhatsApp</span>
            </a>
          </article>
        `;
      })
      .join("");
  }

  function abrirTelaHistorico() {
    renderizarHistorico();
    conteudoPrincipalMais.hidden = true;
    secaoHistorico.hidden = false;
    btnAbrirHistorico.setAttribute("aria-expanded", "true");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fecharTelaHistorico() {
    secaoHistorico.hidden = true;
    conteudoPrincipalMais.hidden = false;
    btnAbrirHistorico.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  btnAbrirHistorico.addEventListener("click", abrirTelaHistorico);
  btnVoltarMais.addEventListener("click", fecharTelaHistorico);

  if (btnLimparHistorico) {
    btnLimparHistorico.addEventListener("click", () => {
      salvarHistorico([]);
      renderizarHistorico();
    });
  }

  renderizarHistorico();
  window.addEventListener("brt:historico-atualizado", renderizarHistorico);
  window.addEventListener("storage", renderizarHistorico);
  window.addEventListener("pageshow", renderizarHistorico);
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

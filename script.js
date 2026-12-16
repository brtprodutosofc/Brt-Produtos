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

// Registro do Service Worker (PWA) e banner suave com botão fechar + intervalo de 2 dias
(() => {
  const CHAVE_FECHADO_EM = "brt_pwa_banner_fechado_em";
  const CHAVE_INSTALADO = "brt_pwa_instalado";
  const DOIS_DIAS_MS = 2 * 24 * 60 * 60 * 1000; // 48 horas em milissegundos
  const ATRASO_EXIBICAO_MS = 3500; // Aparece suavemente após 3,5 segundos

  let eventoInstalacaoDiferido = null;
  let timerExibicao = null;
  let bannerVisivel = false;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  function jaEstaInstalado() {
    try {
      const modoStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches ||
        window.navigator.standalone === true;

      if (modoStandalone) {
        localStorage.setItem(CHAVE_INSTALADO, "true");
        return true;
      }

      return localStorage.getItem(CHAVE_INSTALADO) === "true";
    } catch (_) {
      return false;
    }
  }

  function dentroDoCooldownDoisDias() {
    try {
      const bruto = localStorage.getItem(CHAVE_FECHADO_EM);
      if (!bruto) return false;
      const fechadoEm = Number(bruto);
      if (!Number.isFinite(fechadoEm) || fechadoEm <= 0) return false;
      return (Date.now() - fechadoEm) < DOIS_DIAS_MS;
    } catch (_) {
      return false;
    }
  }

  function registrarFechamentoDoisDias() {
    try {
      localStorage.setItem(CHAVE_FECHADO_EM, String(Date.now()));
    } catch (_) {}
  }

  function marcarComoInstalado() {
    try {
      localStorage.setItem(CHAVE_INSTALADO, "true");
      localStorage.removeItem(CHAVE_FECHADO_EM);
    } catch (_) {}
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    eventoInstalacaoDiferido = e;
  });

  window.addEventListener("appinstalled", () => {
    marcarComoInstalado();
    eventoInstalacaoDiferido = null;
    const banner = document.getElementById("banner-instalar-pwa");
    if (banner) {
      banner.classList.remove("visivel");
      banner.setAttribute("aria-hidden", "true");
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    const banner = document.getElementById("banner-instalar-pwa");
    const btnFechar = document.getElementById("btn-fechar-banner-pwa");
    const btnInstalar = document.getElementById("btn-instalar-pwa");
    const textoBotaoInstalar = document.getElementById("texto-botao-instalar-pwa");
    const descBanner = document.getElementById("desc-banner-pwa");

    if (!banner || !btnFechar || !btnInstalar) return;
    if (jaEstaInstalado() || dentroDoCooldownDoisDias()) return;

    function esconderBanner(salvarCooldown) {
      clearTimeout(timerExibicao);
      bannerVisivel = false;
      banner.classList.remove("visivel");
      banner.setAttribute("aria-hidden", "true");
      if (salvarCooldown) {
        registrarFechamentoDoisDias();
      }
    }

    function mostrarBannerSuave() {
      if (bannerVisivel || jaEstaInstalado() || dentroDoCooldownDoisDias()) return;
      bannerVisivel = true;
      banner.setAttribute("aria-hidden", "false");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          banner.classList.add("visivel");
        });
      });
    }

    timerExibicao = setTimeout(mostrarBannerSuave, ATRASO_EXIBICAO_MS);

    btnFechar.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      esconderBanner(true);
    });

    btnInstalar.addEventListener("click", async (e) => {
      e.preventDefault();

      if (eventoInstalacaoDiferido) {
        const promptAtual = eventoInstalacaoDiferido;
        eventoInstalacaoDiferido = null;
        promptAtual.prompt();

        try {
          const escolha = await promptAtual.userChoice;
          if (escolha && escolha.outcome === "accepted") {
            marcarComoInstalado();
            esconderBanner(false);
          } else {
            registrarFechamentoDoisDias();
            esconderBanner(false);
          }
        } catch (_) {
          esconderBanner(false);
        }
        return;
      }

      if (textoBotaoInstalar) {
        textoBotaoInstalar.textContent = "Ver como instalar";
      }
      if (descBanner) {
        descBanner.textContent =
          "Toque nos 3 pontinhos (⋮) do navegador e escolha 'Instalar aplicativo' ou 'Adicionar à tela inicial'.";
      }
    });
  });
})();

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

// Animação dos contadores (+5 Anos, +15 Milhões): sobe rápido no início e desacelera suavemente no final
document.addEventListener("DOMContentLoaded", () => {
  const contadores = document.querySelectorAll(".numero-estatistica[data-alvo]");
  if (!contadores.length) return;

  function formatarContador(valor, prefixo, sufixo) {
    const numero = Math.round(valor).toLocaleString("pt-BR");
    return `${prefixo}${numero}${sufixo}`;
  }

  function iniciarContagem(el) {
    if (el.dataset.animado === "true") return;
    el.dataset.animado = "true";

    const alvo = Number(el.dataset.alvo);
    if (!Number.isFinite(alvo)) return;

    const prefixo = el.dataset.prefixo || "";
    const sufixo = el.dataset.sufixo || "";
    const duracao = Number(el.dataset.duracao) || 3400; // 3.4s para ficar bem visível
    const atrasoInicial = 350;

    el.textContent = formatarContador(0, prefixo, sufixo);

    setTimeout(() => {
      const inicio = performance.now();

      function atualizarQuadro(agora) {
        const decorrido = agora - inicio;
        const progresso = Math.min(decorrido / duracao, 1);

        // Curva ease-out cúbica: dispara rápido no começo e freia devagarinho no final
        const easeOut = 1 - Math.pow(1 - progresso, 3);
        const valorAtual = alvo * easeOut;

        el.textContent = formatarContador(valorAtual, prefixo, sufixo);

        if (progresso < 1) {
          requestAnimationFrame(atualizarQuadro);
        } else {
          el.textContent = formatarContador(alvo, prefixo, sufixo);
        }
      }

      requestAnimationFrame(atualizarQuadro);
    }, atrasoInicial);
  }

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            iniciarContagem(entrada.target);
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    contadores.forEach((el) => observador.observe(el));
  } else {
    contadores.forEach((el) => iniciarContagem(el));
  }
});

// Faixa de parceiros em loop contínuo e perfeito
document.addEventListener("DOMContentLoaded", () => {
  const faixa = document.querySelector(".faixa-parceiros");
  const trilha = document.querySelector(".trilha-parceiros");

  if (!faixa || !trilha || faixa.dataset.loopPronto) return;

  const itensOriginais = Array.from(trilha.children);
  if (itensOriginais.length === 0) return;

  // Clona os itens dentro da mesma trilha para formar a segunda metade idêntica
  itensOriginais.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    trilha.appendChild(clone);
  });

  function atualizarDistanciaLoop() {
    // Aguarda fontes carregarem para medir a largura real em pixels
    const larguraTotal = trilha.scrollWidth;
    if (larguraTotal > 0) {
      const metade = larguraTotal / 2;
      trilha.style.setProperty("--distancia-loop", `${metade}px`);
    }
  }

  atualizarDistanciaLoop();
  window.addEventListener("resize", atualizarDistanciaLoop);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(atualizarDistanciaLoop);
  }

  faixa.dataset.loopPronto = "true";
});

// Cálculo de quantidade, extra do perfil (R$ 23,00), bônus + 600 MegaFunk, validação de e-mail e envio para o WhatsApp
document.addEventListener("DOMContentLoaded", () => {
  const btnDiminuir = document.getElementById("btn-diminuir-repertorio");
  const btnAumentar = document.getElementById("btn-aumentar-repertorio");
  const spanQtd = document.getElementById("qtd-repertorio");
  const checkExtraPerfil = document.getElementById("check-musicas-perfil");
  const caixaBonusMegafunk = document.getElementById("bonus-megafunk");
  const statusBonusMegafunk = document.getElementById("status-bonus-megafunk");
  const elTotal = document.getElementById("total-repertorio");
  const elTextoBotao = document.getElementById("texto-botao-repertorio");
  const btnComprar = document.getElementById("btn-comprar-repertorio");
  const inputEmail = document.getElementById("email-repertorio");
  const caixaEmail = inputEmail ? inputEmail.closest(".caixa-input-email") : null;
  const erroEmail = document.getElementById("erro-email-repertorio");

  if (!spanQtd || !checkExtraPerfil || !elTotal || !elTextoBotao || !btnComprar || !inputEmail) return;

  const NUMERO_WHATSAPP = "5598988755520";
  const PRECO_REPERTORIO = 7.99;
  const PRECO_EXTRA_PERFIL = 23.0;
  let quantidade = 1;

  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function emailValido(valor) {
    const emailLimpo = valor.trim().toLowerCase();
    // Exige usuário + @ + domínio + ponto + extensão válida (ex: .com, .br, .net)
    return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(emailLimpo);
  }

  function limparErroEmail() {
    if (erroEmail) {
      erroEmail.textContent = "";
    }
    if (caixaEmail) {
      caixaEmail.classList.remove("invalido");
    }
  }

  function mostrarErroEmail(mensagem) {
    if (erroEmail) {
      erroEmail.textContent = mensagem;
    }
    if (caixaEmail) {
      caixaEmail.classList.add("invalido");
    }
  }

  function atualizarVisualBonus(incluiuExtra) {
    if (!caixaBonusMegafunk) return;

    caixaBonusMegafunk.classList.toggle("ativo", incluiuExtra);
    if (statusBonusMegafunk) {
      statusBonusMegafunk.textContent = incluiuExtra ? "BÔNUS INCLUSO" : "COM A PASTA R$ 23";
    }
  }

  function montarLinkWhatsApp(total, incluiuExtra, emailCliente) {
    const extraTexto = incluiuExtra
      ? "Sim (+ R$ 23,00 — Músicas dos vídeos do perfil)"
      : "Não";

    const mensagem = [
      "Olá! Vim pelo site *brtprodutos* e quero pedir o repertório:",
      "",
      `• Quantidade de repertórios: *${quantidade}*`,
      `• Músicas dos vídeos do perfil: *${extraTexto}*`,
      ...(incluiuExtra ? ["• Bônus incluso: *+ 600 MegaFunk de bônus*"] : []),
      `• E-mail: *${emailCliente}*`,
      `• Valor total: *${formatarMoeda(total)}*`,
      "",
      "Pode me passar a chave Pix para pagamento?"
    ].join("\n");

    return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
  }

  function atualizarCalculo() {
    if (quantidade < 1) {
      quantidade = 1;
    }

    const incluiuExtra = Boolean(checkExtraPerfil.checked);
    const extraValor = incluiuExtra ? PRECO_EXTRA_PERFIL : 0;
    const total = (quantidade * PRECO_REPERTORIO) + extraValor;
    const totalFormatado = formatarMoeda(total);

    spanQtd.textContent = String(quantidade);
    elTotal.textContent = totalFormatado;
    elTextoBotao.textContent = `Comprar Repertório — ${totalFormatado}`;
    atualizarVisualBonus(incluiuExtra);

    // Deixa o botão "-" visualmente mais apagado quando já está em 1
    if (btnDiminuir) {
      btnDiminuir.style.opacity = quantidade <= 1 ? "0.45" : "1";
    }

    return { total, incluiuExtra };
  }

  function vincularToqueRapido(elemento, acao) {
    if (!elemento) return;
    let disparouTouch = false;

    elemento.addEventListener("touchend", (e) => {
      e.preventDefault();
      disparouTouch = true;
      acao();
      setTimeout(() => {
        disparouTouch = false;
      }, 250);
    }, { passive: false });

    elemento.addEventListener("click", (e) => {
      if (disparouTouch) return;
      e.preventDefault();
      acao();
    });
  }

  vincularToqueRapido(btnDiminuir, () => {
    if (quantidade > 1) {
      quantidade -= 1;
      atualizarCalculo();
    }
  });

  vincularToqueRapido(btnAumentar, () => {
    quantidade += 1;
    atualizarCalculo();
  });

  checkExtraPerfil.addEventListener("change", atualizarCalculo);

  inputEmail.addEventListener("input", () => {
    if (emailValido(inputEmail.value)) {
      limparErroEmail();
    }
  });

  vincularToqueRapido(btnComprar, () => {
    const emailCliente = inputEmail.value.trim();

    if (!emailCliente) {
      mostrarErroEmail("Preencha seu e-mail completo para continuar com a compra.");
      inputEmail.focus();
      return;
    }

    if (!emailValido(emailCliente)) {
      mostrarErroEmail("Digite um e-mail completo e válido (ex: seuemail@gmail.com).");
      inputEmail.focus();
      return;
    }

    limparErroEmail();
    const { total, incluiuExtra } = atualizarCalculo();
    const urlWhatsApp = montarLinkWhatsApp(total, incluiuExtra, emailCliente);
    btnComprar.href = urlWhatsApp;
    window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
  });

  atualizarCalculo();
});

// ——— 🔚 FIM DO CÓDIGO 🔚 ——— //

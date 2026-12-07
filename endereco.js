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

  // Bloqueia copiar, recortar e colar apenas fora dos campos do formulário
  ["copy", "cut", "paste"].forEach((evento) => {
    document.addEventListener(evento, (e) => {
      if (e.target && e.target.closest("#form-endereco-entrega")) return;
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

// Caminho de etapas, validação de endereço, pagamento exclusivo via Pix e envio para WhatsApp 98988755520
document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_CARRINHO = "brt_carrinho_itens";
  const CHAVE_HISTORICO = "brt_historico_pedidos";
  const WHATSAPP_NUMERO = "5598988755520";
  const FORMA_PAGAMENTO_PIX = "Pix";

  const formEndereco = document.getElementById("form-endereco-entrega");
  const secaoResumo = document.getElementById("proxima-secao-endereco");
  const secaoPagamento = document.getElementById("secao-pagamento-whatsapp");

  const btnEditarEndereco = document.getElementById("btn-voltar-formulario-endereco");
  const btnIrPagamento = document.getElementById("btn-ir-para-pagamento");
  const btnVoltarResumo = document.getElementById("btn-voltar-resumo-pagamento");
  const btnEnviarWhatsApp = document.getElementById("btn-enviar-whatsapp-pedido");

  const resumoSalvo = document.getElementById("resumo-endereco-salvo");
  const resumoEntregaPagamento = document.getElementById("resumo-entrega-pagamento");
  const listaPedidoPagamento = document.getElementById("lista-pedido-pagamento");
  const elFormaPagamento = document.getElementById("forma-pagamento-selecionada");
  const elTotalPagamento = document.getElementById("valor-total-pagamento");

  const inputNomeCompleto = document.getElementById("nome-completo-entrega");
  const inputCpf = document.getElementById("cpf-entrega");
  const inputEmail = document.getElementById("email-entrega");
  const inputCep = document.getElementById("cep-entrega");
  const inputRua = document.getElementById("rua-entrega");
  const inputNumero = document.getElementById("numero-entrega");
  const inputBairro = document.getElementById("bairro-entrega");
  const inputComplemento = document.getElementById("complemento-entrega");
  const inputCidade = document.getElementById("cidade-entrega");
  const selectEstado = document.getElementById("estado-entrega");
  const inputTelefone = document.getElementById("telefone-entrega");

  const indicadores = document.querySelectorAll("[data-step-indicator]");
  const linhasCaminho = document.querySelectorAll(".linha-caminho");

  if (
    !formEndereco ||
    !secaoResumo ||
    !secaoPagamento ||
    !inputNomeCompleto ||
    !inputCpf ||
    !inputEmail ||
    !inputCep ||
    !inputRua ||
    !inputNumero ||
    !inputBairro ||
    !inputCidade ||
    !selectEstado ||
    !inputTelefone
  ) {
    return;
  }

  let dadosEnderecoAtual = null;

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
    const base = `${nome || ""} ${id || ""}`.toLowerCase();
    if (base.includes("preta") || base.includes("camiseta01")) return 69;
    if (base.includes("branca") || base.includes("camiseta02")) return 60.9;
    if (base.includes("adesivo")) return 15;
    if (base.includes("repertorio") || base.includes("repertório")) return 7.99;
    return 0;
  }

  function calcularSubtotalItem(item) {
    const qtd = Math.max(1, parseInt(item.quantidade, 10) || 1);
    const nome = String(item.nome || item.titulo || "Produto");
    const id = String(item.id || "");

    const unitBruto =
      item.precoUnitario ??
      item.preco_unitario ??
      item.preco ??
      item.valor ??
      0;

    let unit = parsePreco(unitBruto);
    if (unit <= 0) {
      unit = inferirPrecoCatalogo(nome, id);
    }

    const subBruto = item.subtotal ?? item.total ?? 0;
    const sub = parsePreco(subBruto);

    if (sub > 0) return sub;
    return qtd * unit;
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function lerItensPedido() {
    try {
      const bruto = localStorage.getItem(CHAVE_CARRINHO);
      const parsed = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function limparCarrinhoAposEnvio() {
    try {
      localStorage.setItem(CHAVE_CARRINHO, JSON.stringify([]));
      window.dispatchEvent(new CustomEvent("brt:carrinho-atualizado", { detail: { itens: [] } }));
    } catch (_) {}
  }

  function formatarCpf(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 11);
    if (digitos.length <= 3) return digitos;
    if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    if (digitos.length <= 9) return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
  }

  function validarCpf(cpfStr) {
    const digitos = cpfStr.replace(/\D/g, "");
    if (digitos.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(digitos)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i += 1) {
      soma += Number(digitos.charAt(i)) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(digitos.charAt(9))) return false;

    soma = 0;
    for (let i = 0; i < 10; i += 1) {
      soma += Number(digitos.charAt(i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === Number(digitos.charAt(10));
  }

  function validarEmailCompleto(emailStr) {
    const limpo = emailStr.trim();
    if (!limpo || /\s/.test(limpo)) return false;
    const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regexEmail.test(limpo)) return false;

    const partes = limpo.split("@");
    if (partes.length !== 2) return false;
    const [usuario, dominio] = partes;
    if (!usuario || usuario.length < 2 || usuario.startsWith(".") || usuario.endsWith(".")) return false;
    if (!dominio || dominio.startsWith(".") || dominio.endsWith(".") || dominio.includes("..")) return false;

    const blocosDominio = dominio.split(".");
    if (blocosDominio.length < 2) return false;
    const extensao = blocosDominio[blocosDominio.length - 1];
    const nomeProvedor = blocosDominio[blocosDominio.length - 2];

    return nomeProvedor.length >= 2 && extensao.length >= 2;
  }

  function formatarCep(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 8);
    if (digitos.length <= 5) return digitos;
    return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
  }

  function formatarTelefone(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 11);
    if (digitos.length === 0) return "";
    if (digitos.length <= 2) return `(${digitos}`;
    if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    if (digitos.length <= 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  function setErroCampo(campo, idErro, mensagem) {
    const elErro = document.getElementById(idErro);
    if (mensagem) {
      campo.classList.add("invalido");
      if (elErro) elErro.textContent = mensagem;
    } else {
      campo.classList.remove("invalido");
      if (elErro) elErro.textContent = "";
    }
  }

  function atualizarCaminho(etapaAtiva) {
    indicadores.forEach((el) => {
      const passo = Number(el.dataset.stepIndicator);
      el.classList.toggle("ativa", passo === etapaAtiva);
      el.classList.toggle("concluida", passo < etapaAtiva);
    });

    linhasCaminho.forEach((linha, indice) => {
      linha.classList.toggle("ativa", indice + 1 < etapaAtiva);
    });
  }

  function montarResumoEnderecoTexto(dados) {
    if (!dados) return "";
    const complementoParte = dados.complemento ? ` (${dados.complemento})` : "";
    return `${dados.nomeCompleto} • CPF ${dados.cpf} • ${dados.email} • ${dados.rua}, nº ${dados.numero}${complementoParte} — ${dados.bairro}, ${dados.cidade} - ${dados.estado} • CEP ${dados.cep} • WhatsApp ${dados.telefone}`;
  }

  function formatarDetalheItemWhatsApp(item) {
    const partes = [];
    const variacao = String(item.variacao || item.detalhe || item.tamanho || "").trim();
    const nomeCamiseta = String(item.nomeCamiseta || "").trim();

    if (variacao) {
      partes.push(variacao);
    } else if (nomeCamiseta) {
      partes.push(`Nome: ${nomeCamiseta}`);
    }

    return partes.join(" | ");
  }

  function montarMensagemWhatsApp(itens, subtotalPedido, endereco) {
    const linhasItens = itens.length > 0
      ? itens.map((item) => {
          const qtd = Math.max(1, parseInt(item.quantidade, 10) || 1);
          const nome = item.nome || item.titulo || "Produto";
          const sub = calcularSubtotalItem(item);
          const detalhe = formatarDetalheItemWhatsApp(item);

          return detalhe
            ? `• *${qtd}x ${nome}*\n  ${detalhe} — ${formatarMoeda(sub)}`
            : `• *${qtd}x ${nome}* — ${formatarMoeda(sub)}`;
        }).join("\n\n")
      : "• Nenhum item adicionado no carrinho";

    const blocoCliente = endereco
      ? [
          `• *Nome completo:* ${endereco.nomeCompleto}`,
          `• *CPF:* ${endereco.cpf}`,
          `• *E-mail:* ${endereco.email}`
        ].join("\n")
      : "• Dados do cliente não informados";

    const blocoEndereco = endereco
      ? [
          `• *CEP:* ${endereco.cep}`,
          `• *Rua/Logradouro:* ${endereco.rua}, Nº ${endereco.numero}`,
          `• *Complemento:* ${endereco.complemento || "Não informado"}`,
          `• *Bairro:* ${endereco.bairro}`,
          `• *Cidade/Estado:* ${endereco.cidade} – ${endereco.estado}`
        ].join("\n")
      : "• Endereço não informado";

    const telefoneLinha = endereco && endereco.telefone
      ? `📱 *TELEFONE/WHATSAPP:* ${endereco.telefone}`
      : "📱 *TELEFONE/WHATSAPP:* Não informado";

    return [
      "Olá! 👋 Gostaria de finalizar meu pedido na *brtprodutos – Brota Tchuca Oficial*.",
      "",
      "🛒 *RESUMO DO PEDIDO*",
      "",
      linhasItens,
      "",
      `💰 *SUBTOTAL: ${formatarMoeda(subtotalPedido)}*`,
      "",
      "💳 *FORMA DE PAGAMENTO*",
      FORMA_PAGAMENTO_PIX,
      "",
      "👤 *DADOS DO CLIENTE*",
      "",
      blocoCliente,
      "",
      "📦 *ENDEREÇO DE ENTREGA*",
      "",
      blocoEndereco,
      "",
      telefoneLinha,
      "",
      "Aguardo a confirmação do meu pedido. Obrigado! 🤝",
      "",
      "> *Ɓʏ:* shre.ink/brtprodutos ©"
    ].join("\n");
  }

  function salvarPedidoNoHistorico(itens, subtotalPedido, endereco, urlWhatsApp) {
    if (!Array.isArray(itens) || itens.length === 0) return;

    try {
      const bruto = localStorage.getItem(CHAVE_HISTORICO);
      const atuais = bruto ? JSON.parse(bruto) : [];
      const lista = Array.isArray(atuais) ? atuais : [];

      const itensFormatados = itens.map((item) => {
        const detalhe = formatarDetalheItemWhatsApp(item);
        return {
          nome: String(item.nome || item.titulo || "Produto"),
          variacao: detalhe || String(item.variacao || item.detalhe || item.tamanho || ""),
          quantidade: Math.max(1, parseInt(item.quantidade, 10) || 1),
          subtotal: Number(calcularSubtotalItem(item).toFixed(2))
        };
      });

      const numeroSeq = String(lista.length + 1).padStart(3, "0");
      const novoPedido = {
        id: `pedido-${Date.now()}`,
        codigo: `#${numeroSeq}`,
        dataHora: new Date().toISOString(),
        itens: itensFormatados,
        subtotal: Number(subtotalPedido || 0),
        pagamento: FORMA_PAGAMENTO_PIX,
        enderecoResumo: montarResumoEnderecoTexto(endereco),
        whatsappUrl: urlWhatsApp
      };

      lista.unshift(novoPedido);
      localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista.slice(0, 30)));
      window.dispatchEvent(new CustomEvent("brt:historico-atualizado", { detail: { pedidos: lista } }));
    } catch (_) {}
  }

  function atualizarTelaPagamento() {
    const itens = lerItensPedido();
    const totalPedido = itens.reduce((soma, item) => soma + calcularSubtotalItem(item), 0);

    if (listaPedidoPagamento) {
      if (itens.length === 0) {
        listaPedidoPagamento.innerHTML = `<p class="pedido-vazio-aviso">Nenhum produto salvo no carrinho ainda. O endereço e o pagamento via Pix serão enviados no WhatsApp.</p>`;
      } else {
        listaPedidoPagamento.innerHTML = itens
          .map((item) => {
            const qtd = Math.max(1, parseInt(item.quantidade, 10) || 1);
            const nome = item.nome || item.titulo || "Produto";
            const variacao = item.variacao ? ` (${item.variacao})` : "";
            const sub = calcularSubtotalItem(item);
            return `
              <div class="item-pedido-pagamento">
                <span class="nome-qtd-pedido">${qtd}x ${nome}${variacao}</span>
                <span class="preco-item-pedido">${formatarMoeda(sub)}</span>
              </div>
            `;
          })
          .join("");
      }
    }

    if (elFormaPagamento) {
      elFormaPagamento.textContent = FORMA_PAGAMENTO_PIX;
    }

    if (elTotalPagamento) {
      elTotalPagamento.textContent = formatarMoeda(totalPedido);
    }

    if (resumoEntregaPagamento) {
      resumoEntregaPagamento.textContent = montarResumoEnderecoTexto(dadosEnderecoAtual);
    }

    if (btnEnviarWhatsApp) {
      const mensagem = montarMensagemWhatsApp(itens, totalPedido, dadosEnderecoAtual);
      btnEnviarWhatsApp.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
    }
  }

  if (btnEnviarWhatsApp) {
    btnEnviarWhatsApp.addEventListener("click", () => {
      const itens = lerItensPedido();
      const totalPedido = itens.reduce((soma, item) => soma + calcularSubtotalItem(item), 0);
      const mensagem = montarMensagemWhatsApp(itens, totalPedido, dadosEnderecoAtual);
      const urlFinal = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
      btnEnviarWhatsApp.href = urlFinal;

      salvarPedidoNoHistorico(itens, totalPedido, dadosEnderecoAtual, urlFinal);
      limparCarrinhoAposEnvio();

      if (listaPedidoPagamento) {
        listaPedidoPagamento.innerHTML = `<p class="pedido-vazio-aviso">Pedido enviado para o WhatsApp e carrinho limpo.</p>`;
      }
    });
  }

  inputCpf.addEventListener("input", () => {
    inputCpf.value = formatarCpf(inputCpf.value);
    setErroCampo(inputCpf, "erro-cpf", "");
  });

  inputEmail.addEventListener("input", () => {
    setErroCampo(inputEmail, "erro-email", "");
  });

  inputCep.addEventListener("input", () => {
    inputCep.value = formatarCep(inputCep.value);
    setErroCampo(inputCep, "erro-cep", "");
  });

  inputTelefone.addEventListener("input", () => {
    inputTelefone.value = formatarTelefone(inputTelefone.value);
    setErroCampo(inputTelefone, "erro-telefone", "");
  });

  [
    [inputNomeCompleto, "erro-nome-completo"],
    [inputRua, "erro-rua"],
    [inputNumero, "erro-numero"],
    [inputBairro, "erro-bairro"],
    [inputCidade, "erro-cidade"],
    [selectEstado, "erro-estado"]
  ].forEach(([campo, idErro]) => {
    campo.addEventListener("input", () => setErroCampo(campo, idErro, ""));
    campo.addEventListener("change", () => setErroCampo(campo, idErro, ""));
  });

  formEndereco.addEventListener("submit", (e) => {
    e.preventDefault();

    let valido = true;
    const nomeCompletoVal = inputNomeCompleto.value.trim().replace(/\s+/g, " ");
    const cpfVal = inputCpf.value.trim();
    const emailVal = inputEmail.value.trim();
    const cepLimpo = inputCep.value.replace(/\D/g, "");
    const ruaVal = inputRua.value.trim();
    const numeroVal = inputNumero.value.trim();
    const bairroVal = inputBairro.value.trim();
    const complementoVal = inputComplemento ? inputComplemento.value.trim() : "";
    const cidadeVal = inputCidade.value.trim();
    const estadoVal = selectEstado.value.trim();
    const telLimpo = inputTelefone.value.replace(/\D/g, "");

    const partesNome = nomeCompletoVal.split(" ").filter(Boolean);
    if (partesNome.length < 2 || nomeCompletoVal.length < 5) {
      setErroCampo(inputNomeCompleto, "erro-nome-completo", "Informe seu nome completo (nome e sobrenome).");
      valido = false;
    } else {
      setErroCampo(inputNomeCompleto, "erro-nome-completo", "");
    }

    if (!validarCpf(cpfVal)) {
      setErroCampo(inputCpf, "erro-cpf", "Informe um CPF válido com 11 números.");
      valido = false;
    } else {
      setErroCampo(inputCpf, "erro-cpf", "");
    }

    if (!validarEmailCompleto(emailVal)) {
      setErroCampo(inputEmail, "erro-email", "Informe um e-mail completo válido (ex: nome@dominio.com).");
      valido = false;
    } else {
      setErroCampo(inputEmail, "erro-email", "");
    }

    if (cepLimpo.length !== 8) {
      setErroCampo(inputCep, "erro-cep", "Informe um CEP válido com 8 números.");
      valido = false;
    } else {
      setErroCampo(inputCep, "erro-cep", "");
    }

    if (!ruaVal) {
      setErroCampo(inputRua, "erro-rua", "Informe a rua ou logradouro.");
      valido = false;
    } else {
      setErroCampo(inputRua, "erro-rua", "");
    }

    if (!numeroVal) {
      setErroCampo(inputNumero, "erro-numero", "Informe o número.");
      valido = false;
    } else {
      setErroCampo(inputNumero, "erro-numero", "");
    }

    if (!bairroVal) {
      setErroCampo(inputBairro, "erro-bairro", "Informe o bairro.");
      valido = false;
    } else {
      setErroCampo(inputBairro, "erro-bairro", "");
    }

    if (!cidadeVal) {
      setErroCampo(inputCidade, "erro-cidade", "Informe a cidade.");
      valido = false;
    } else {
      setErroCampo(inputCidade, "erro-cidade", "");
    }

    if (!estadoVal) {
      setErroCampo(selectEstado, "erro-estado", "Escolha o estado.");
      valido = false;
    } else {
      setErroCampo(selectEstado, "erro-estado", "");
    }

    if (telLimpo.length < 10) {
      setErroCampo(inputTelefone, "erro-telefone", "Informe um telefone ou WhatsApp válido.");
      valido = false;
    } else {
      setErroCampo(inputTelefone, "erro-telefone", "");
    }

    if (!valido) return;

    dadosEnderecoAtual = {
      nomeCompleto: nomeCompletoVal,
      cpf: formatarCpf(cpfVal),
      email: emailVal,
      cep: inputCep.value,
      rua: ruaVal,
      numero: numeroVal,
      bairro: bairroVal,
      complemento: complementoVal,
      cidade: cidadeVal,
      estado: estadoVal,
      telefone: inputTelefone.value
    };

    if (resumoSalvo) {
      resumoSalvo.textContent = montarResumoEnderecoTexto(dadosEnderecoAtual);
    }

    formEndereco.hidden = true;
    secaoPagamento.hidden = true;
    secaoResumo.hidden = false;
    atualizarCaminho(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  if (btnEditarEndereco) {
    btnEditarEndereco.addEventListener("click", () => {
      secaoResumo.hidden = true;
      secaoPagamento.hidden = true;
      formEndereco.hidden = false;
      atualizarCaminho(1);
    });
  }

  if (btnIrPagamento) {
    btnIrPagamento.addEventListener("click", () => {
      atualizarTelaPagamento();
      secaoResumo.hidden = true;
      formEndereco.hidden = true;
      secaoPagamento.hidden = false;
      atualizarCaminho(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (btnVoltarResumo) {
    btnVoltarResumo.addEventListener("click", () => {
      secaoPagamento.hidden = true;
      formEndereco.hidden = true;
      secaoResumo.hidden = false;
      atualizarCaminho(2);
    });
  }
});                                

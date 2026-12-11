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

  // Bloqueia copiar, recortar e colar apenas fora do campo de busca
  ["copy", "cut", "paste"].forEach((evento) => {
    document.addEventListener(evento, (e) => {
      if (e.target && e.target.id === "input-busca-site") return;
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

// Sistema de busca em tempo real (camisetas, adesivos, outros produtos, repertório e CDs)
document.addEventListener("DOMContentLoaded", () => {
  const inputBusca = document.getElementById("input-busca-site");
  const btnLimpar = document.getElementById("btn-limpar-busca");
  const listaResultados = document.getElementById("lista-resultados-busca");
  const statusResultados = document.getElementById("status-resultados-busca");
  const estadoNaoEncontrado = document.getElementById("estado-nao-encontrado");
  const chipsSugestao = document.querySelectorAll(".chip-sugestao-busca");

  if (!inputBusca || !btnLimpar || !listaResultados || !statusResultados || !estadoNaoEncontrado) return;

  const CATALOGO_SITE = [
    {
      tipo: "produto",
      categoria: "Camiseta",
      titulo: "Camiseta Brota Tchuca Preta",
      detalhe: "R$ 79,90",
      destaquePreco: true,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/model.1.png",
      link: "detalhe-camiseta01.html",
      textoBotao: "Ver produto",
      iconeBotao: "arrow_forward",
      palavrasChave: "camiseta camisetas roupa blusa brota tchuca preta oficial modelo 1"
    },
    {
      tipo: "produto",
      categoria: "Camiseta",
      titulo: "Camiseta Brota Tchuca Branca",
      detalhe: "R$ 60,90",
      destaquePreco: true,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/model.2.png",
      link: "detalhe-camiseta02.html",
      textoBotao: "Ver produto",
      iconeBotao: "arrow_forward",
      palavrasChave: "camiseta camisetas roupa blusa brota tchuca branca oficial modelo 2"
    },
    {
      tipo: "produto",
      categoria: "Adesivo",
      titulo: "Adesivo Brota Tchuca Oficial",
      detalhe: "A partir de R$ 15,00 (Normal e Holográfico)",
      destaquePreco: true,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/ads-brota-tchuca-oficial.png",
      link: "detalhe-adesivo01.html?modelo=1",
      textoBotao: "Ver produto",
      iconeBotao: "arrow_forward",
      palavrasChave: "adesivo adesivos sticker carro som laminacao pequeno grande normal brota tchuca oficial"
    },
    {
      tipo: "produto",
      categoria: "Adesivo Holográfico",
      titulo: "Adesivo Brota Tchuca Holográfico",
      detalhe: "A partir de R$ 25,00",
      destaquePreco: true,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/ads-brota-tchuca-holografico.png",
      link: "detalhe-adesivo01.html?modelo=1",
      textoBotao: "Ver produto",
      iconeBotao: "arrow_forward",
      palavrasChave: "adesivo adesivos holografico holograficos furta-cor brilho sticker carro som laminacao pequeno grande brota tchuca"
    },
    {
      tipo: "produto",
      categoria: "Outros Produtos",
      titulo: "Copo Térmico 400ML Com Abridor",
      detalhe: "R$ 89,90",
      destaquePreco: true,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Data-Base-Img/main/copo-termico-473ml.png",
      link: "copo-termico-473ml.html",
      textoBotao: "Ver produto",
      iconeBotao: "arrow_forward",
      palavrasChave: "copo termico copos bebida gelada quente outros produtos brota tchuca oficial"
    },
    {
      tipo: "repertorio",
      categoria: "Repertório Oficial",
      titulo: "Repertório 2026 — Dezembro",
      detalhe: "R$ 7,99 • +180 Faixas (2 GB)",
      destaquePreco: true,
      imagem: "",
      link: "index.html#titulo-secao-repertorio",
      textoBotao: "Ver repertório",
      iconeBotao: "library_music",
      palavrasChave: "repertorio repertorios 2026 dezembro funk megafunk ritmo de cuiaba racha de som eletrofunk musicas pacote brota tchuca"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "CD - Equipe Brota Tchuca - DJ Gabriel Pr",
      detalhe: "Dj Gabriel Pr",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-CD%20-%20Equipe%20Brota%20Tchuca%20-%20DJ%20Gabriel%20Pr.jpg",
      link: "https://drive.google.com/drive/folders/102y4p5QrBQfGyRDO8Z5rXyLYWfrOSJ5Z",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som equipe brota tchuca dj gabriel pr"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "CD-EqpBrotaTchuca-Vol.3-DJGabrielPr",
      detalhe: "Dj Gabriel Pr",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-CD-EqpBrotaTchuca-Vol.3-DJGabrielPr.jpg",
      link: "https://drive.google.com/drive/folders/1Kav-wpCd83yXlUSm1fE3uuIB4q575GQj",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som eqp brota tchuca vol 3 volume 3 dj gabriel pr"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "EQUIPE BROTA TCHUCA VOLUME",
      detalhe: "Dj Vanoni RS",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-EQUIPE%20BROTA%20TCHUCA.jpg",
      link: "https://drive.google.com/drive/folders/1lGBBYRqb27NchUbsBDAHXqw6_108Wobd",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som equipe brota tchuca volume dj vanoni rs"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "EQUIPE BROTA TCHUCA - VOLUME 2",
      detalhe: "Dj Vanoni RS",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-EQUIPE%20BROTA%20TCHUCA%20-%20VOLUME%202.jpg",
      link: "https://drive.google.com/drive/folders/1Tv90WqE2srYYfbANky2LJaE0TU_Oenbu",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som equipe brota tchuca volume 2 dj vanoni rs"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "BROTA TCHUCA & TR PANCADÃO",
      detalhe: "Dj Ber RS",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-BROTA%20TCHUCA%20%26%20TR%20PANCAD%C3%83O.jpg",
      link: "https://drive.google.com/drive/folders/1h-VY9bLcEAebvRgRDvj0yOk6v7gnyQTY",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som brota tchuca tr pancadao dj ber rs"
    },
    {
      tipo: "cd",
      categoria: "CD da Equipe",
      titulo: "CD Equipe Brota Tchuca Esp Praia Do Rosa",
      detalhe: "Dj Leozin PR",
      destaquePreco: false,
      imagem: "https://raw.githubusercontent.com/brtprodutosofc/Brt-Produtos/main/banner-CD%20Equipe%20Brota%20Tchuca%20Esp%20Praia%20Do%20Rosa.jpg",
      link: "https://drive.google.com/drive/folders/1cj_AAEMI97k2-8pzo9FwzD65FCUI-e_u",
      textoBotao: "Ouvir Agora",
      iconeBotao: "play_arrow",
      palavrasChave: "cd cds musica som equipe brota tchuca esp praia do rosa dj leozin pr"
    }
  ];

  function normalizarTexto(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function renderizarResultados() {
    const valorBruto = inputBusca.value;
    const termoNormalizado = normalizarTexto(valorBruto);

    btnLimpar.hidden = valorBruto.length === 0;

    if (!termoNormalizado) {
      listaResultados.innerHTML = "";
      statusResultados.hidden = true;
      estadoNaoEncontrado.hidden = true;
      return;
    }

    const termos = termoNormalizado.split(/\s+/);

    const encontrados = CATALOGO_SITE.filter((item) => {
      const baseBusca = normalizarTexto(
        `${item.categoria} ${item.titulo} ${item.detalhe} ${item.palavrasChave}`
      );
      return termos.every((parte) => baseBusca.includes(parte));
    });

    if (encontrados.length === 0) {
      listaResultados.innerHTML = "";
      statusResultados.hidden = true;
      estadoNaoEncontrado.hidden = false;
      return;
    }

    estadoNaoEncontrado.hidden = true;
    statusResultados.hidden = false;
    statusResultados.textContent =
      encontrados.length === 1
        ? "1 item encontrado"
        : `${encontrados.length} itens encontrados`;

    listaResultados.innerHTML = encontrados
      .map((item) => {
        const blocoThumb = item.imagem
          ? `<img src="${item.imagem}" alt="${item.titulo}" class="img-resultado-busca" />`
          : `<span class="material-symbols-outlined icone-thumb-repertorio" aria-hidden="true">library_music</span>`;

        const classeDetalhe = item.destaquePreco
          ? "detalhe-resultado-busca preco"
          : "detalhe-resultado-busca";

        return `
          <article class="card-resultado-busca tipo-${item.tipo}">
            <div class="thumb-resultado-busca">
              ${blocoThumb}
            </div>
            <div class="info-resultado-busca">
              <span class="tag-categoria-busca">${item.categoria}</span>
              <h2 class="titulo-resultado-busca">${item.titulo}</h2>
              <p class="${classeDetalhe}">${item.detalhe}</p>
              <a href="${item.link}" class="botao-acao-resultado-busca">
                <span>${item.textoBotao}</span>
                <span class="material-symbols-outlined icone-acao-resultado" aria-hidden="true">${item.iconeBotao}</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  inputBusca.addEventListener("input", renderizarResultados);

  btnLimpar.addEventListener("click", (e) => {
    e.preventDefault();
    inputBusca.value = "";
    renderizarResultados();
    inputBusca.focus();
  });

  chipsSugestao.forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      inputBusca.value = chip.dataset.termo || "";
      renderizarResultados();
      inputBusca.focus();
    });
  });
});

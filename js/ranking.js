const RANKING_STORAGE_KEY = "rankingData";

/**
 * Consulta as tentativas do usuário no banco e salva no localStorage.
 * Só busca quando não há dados salvos (sessão); depois disso usa o cache.
 * Também é chamada ao finalizar um quiz para buscar o resultado novo.
 * @returns {Promise<Array<Array<*>>|null>} Matriz de tentativas do usuário ordenada por criado_em DESC.
 */
const consultar = async () => {
  const cached = localStorage.getItem(RANKING_STORAGE_KEY);

  if (cached) {
    return JSON.parse(cached);
  }

  const dadosUsuario = JSON.parse(
    localStorage.getItem("usuarioLogado") || "null",
  );
  const idUsuario = dadosUsuario ? decodeId(dadosUsuario.id) : null;

  if (!idUsuario) {
    window.location.href = "403.html";
    return null;
  }

  const tentativas = await execute(
    "SELECT t.*, q.imagem_url FROM Tentativa AS t JOIN Quiz AS q ON q.id = t.quiz_id WHERE t.cliente_id = ? ORDER BY t.criado_em DESC",
    [idUsuario],
    CONFIG,
  );

  localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(tentativas));

  return tentativas;
};

/**
 * Renderiza o ranking pessoal a partir dos dados salvos no localStorage.
 * @returns {void}
 */
const renderizar = () => {
  const tentativas = JSON.parse(
    localStorage.getItem(RANKING_STORAGE_KEY) || "[]",
  );

  const titulo = document.getElementById("title");
  const statusBadge = document.getElementById("badge");
  const statusValue = document.getElementById("status");
  const lista = document.getElementById("ranking");

  const dadosUsuario = JSON.parse(
    localStorage.getItem("usuarioLogado") || "null",
  );

  if (titulo) {
    titulo.textContent = `Ranking pessoal · ${dadosUsuario?.nome || "Jogador"}`;
  }

  if (tentativas.length === 0) {
    if (statusBadge) statusBadge.textContent = "0";
    if (statusValue) statusValue.textContent = "Ainda sem partidas registradas";
    if (lista) lista.replaceChildren();
    return;
  }

  const latest = tentativas[0];
  const pontuacao = Number(latest?.[3] || 0);
  const percentual = Number(latest?.[4] || 0);
  const rank =
    tentativas.filter((t) => Number(t?.[3] || 0) > pontuacao).length + 1;

  if (statusBadge) statusBadge.textContent = String(rank);
  if (statusValue) statusValue.textContent = `${rank}º Lugar na última partida`;

  if (!lista) return;

  lista.replaceChildren();
  const fragment = document.createDocumentFragment();

  tentativas.forEach((t) => {
    const card = document.createElement("article");
    card.className = "ranking-card";

    const media = document.createElement("div");
    media.className = "ranking-card__media";

    const img = document.createElement("img");
    img.src = `https://${t?.[8]}`;
    img.alt = `Banner do quiz ${t?.[2]}`;
    img.className = "ranking-card__img";
    img.loading = "lazy";
    media.appendChild(img);

    const content = document.createElement("div");
    content.className = "ranking-card__content";

    const header = document.createElement("header");
    header.className = "ranking-card__header";

    const title = document.createElement("h2");
    title.className = "ranking-card__title";
    title.textContent = `Quiz ${t?.[2]}`;

    const category = document.createElement("span");
    category.className = "ranking-card__category";
    category.textContent = "Desafio";

    const metrics = document.createElement("div");
    metrics.className = "ranking-card__metrics";

    const metric = document.createElement("div");
    metric.className = "ranking-card__metric";
    const label = document.createElement("span");
    label.className = "ranking-card__label";
    label.textContent = "Pontuação";
    const value = document.createElement("span");
    value.className = "ranking-card__value";
    value.textContent = `${Number(t?.[3] || 0)} pts`;
    const tag = document.createElement("span");
    tag.className = "ranking-card__tag";
    tag.textContent = t === latest ? "Última partida" : "Participação";

    metric.append(label, value, tag);

    const end = document.createElement("div");
    end.className = "ranking-card__metric ranking-card__metric--end";
    const endLabel = document.createElement("span");
    endLabel.className = "ranking-card__label";
    endLabel.textContent = "Percentual";
    const endValue = document.createElement("span");
    endValue.className = "ranking-card__value ranking-card__value--highlight";
    endValue.textContent = `${Number(t?.[4] || 0)}%`;

    end.append(endLabel, endValue);
    metrics.append(metric, end);

    content.append(header, metrics);
    card.append(media, content);
    fragment.appendChild(card);
  });

  lista.appendChild(fragment);
};

consultar()
  .then(() => renderizar())
  .catch((e) => console.error(e));

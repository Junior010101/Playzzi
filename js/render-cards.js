const cardContainer = document.getElementById("card-container");
const isLogged = localStorage.getItem("usuarioLogado");

if (!isLogged) {
  window.location.href = "403.html";
}

const ICON_NAMES = {
  g: "ease",
  y: "medium",
  r: "hard",
};

const DIFFICULTY_MAP = {
  1: ["g", "g", "g"],
  2: ["g", "g", "y"],
  3: ["g", "y", "y"],
  4: ["y", "y", "y"],
  5: ["y", "y", "r"],
  6: ["y", "r", "r"],
  7: ["r", "r", "r"],
};

const DIFFICULTY_LABELS = {
  1: "Fácil",
  2: "Fácil",
  3: "Média",
  4: "Média",
  5: "Difícil",
  6: "Difícil",
  7: "Difícil",
};

const renderFeaturedCards = () => {
  const container = document.getElementById("featured-cards");
  let quizzes = JSON.parse(localStorage.getItem("featuredCards")) || [];

  if (quizzes.length === 0) {
    container.innerHTML = "<p>Nenhum quiz jogado até agora...</p>";
    return;
  }

  container.replaceChildren();

  const fragment = document.createDocumentFragment();

  quizzes.forEach((quiz) => {
    const article = document.createElement("article");
    article.classList.add("featured-card");
    if (quiz[2]) {
      article.setAttribute("aria-label", quiz[2]);
    }

    const a = document.createElement("a");
    a.href = `quiz.html?q=${encodeURIComponent(encodeId(quiz[0]))}`;
    a.classList.add("featured__hidden-link");

    const inner = document.createElement("div");
    inner.classList.add("featured-card__inner");

    const title = document.createElement("h3");
    title.classList.add("featured-card__title");
    title.textContent = quiz[1];

    const media = document.createElement("div");
    media.classList.add("featured-card__media");

    const img = document.createElement("img");
    img.src = quiz[5]
      ? `https://${quiz[5]}`
      : "./assets/images/No_Image_Available.jpg";
    img.alt = `Ilustração do quiz ${quiz[1]}`;
    img.classList.add("featured-card__img");
    img.loading = "lazy";

    media.appendChild(img);

    const footer = document.createElement("div");
    footer.classList.add("featured-card__footer");

    const description = document.createElement("p");
    description.classList.add("featured-card__description");
    description.textContent = quiz[2];

    const difficultyWrap = document.createElement("div");
    difficultyWrap.classList.add("featured-card__difficulty");
    difficultyWrap.setAttribute(
      "aria-label",
      `Dificuldade: ${DIFFICULTY_LABELS[Number(quiz[3]) || 1] || "Média"}`,
    );

    const codes = DIFFICULTY_MAP[Number(quiz[3])] || DIFFICULTY_MAP[1];

    codes.forEach((code) => {
      const icon = document.createElement("img");
      icon.src = `./assets/icons/${ICON_NAMES[code] || "medium"}.svg`;
      icon.alt = "";
      icon.setAttribute("aria-hidden", "true");
      icon.classList.add("featured-card__difficulty-icon");
      icon.width = 26;
      icon.height = 26;
      difficultyWrap.appendChild(icon);
    });

    footer.appendChild(description);
    footer.appendChild(difficultyWrap);

    inner.appendChild(title);
    inner.appendChild(media);
    inner.appendChild(footer);
    a.appendChild(inner);
    article.appendChild(a);

    fragment.appendChild(article);
  });

  container.appendChild(fragment);

  if (quizzes.length > 1) {
    if (window._featuredInterval) {
      clearInterval(window._featuredInterval);
    }
    window._featuredInterval = setInterval(() => {
      if (window.innerWidth >= 820) return;
      const cardEl = container.querySelector(".featured-card");
      if (!cardEl) return;
      const cardWidth = cardEl.offsetWidth + 16;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (container.scrollLeft >= maxScrollLeft - 5) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 30000);
  }
};

const updateCardContainer = async () => {
  let data;

  try {
    data = await execute(
      "SELECT id, titulo, descricao, dificuldade, area, imagem_url, mais_jogado, e_recente FROM Quiz ORDER BY criado_em ASC",
      [],
      CONFIG,
    );
  } catch (error) {
    console.error(error);
    window.alert("Erro ao conectar com o banco de dados. Tente novamente.");
    return;
  }

  const featuredCards = data.filter((card) => Number(card[6]) !== 0);
  localStorage.setItem("featuredCards", JSON.stringify(featuredCards));
  renderFeaturedCards();

  localStorage.setItem("cardContainerData", JSON.stringify(data));
  renderCards("todas");
};

const getDifficultyLevel = (difficulty) => {
  const level = Number(difficulty);
  const codes = DIFFICULTY_MAP[level] || DIFFICULTY_MAP[1];

  return codes.map((code) => ICON_NAMES[code]);
};

const renderCards = (filtro) => {
  cardContainer.replaceChildren();

  const filtroAtivo =
    filtro ?? localStorage.getItem("cardContainerFilter") ?? "todas";

  if (filtro !== undefined) {
    localStorage.setItem("cardContainerFilter", filtro);
  }

  let containerData =
    JSON.parse(localStorage.getItem("cardContainerData")) || [];

  if (containerData.length === 0) {
    cardContainer.innerHTML = "<p>Sem quizes para renderizar...</p>";
    return;
  }

  if (filtroAtivo && filtroAtivo.toUpperCase() !== "TODAS") {
    let newContainerData = [];

    containerData.forEach((card) => {
      const area = String(card[4] || "").toUpperCase();

      if (filtroAtivo.toUpperCase() === area) {
        newContainerData.push(card);
      }
    });

    containerData = newContainerData;
  }

  if (containerData.length === 0) {
    cardContainer.innerHTML = "<p>Nenhum quiz encontrado para esse filtro.</p>";
    return;
  }

  containerData.forEach((card) => {
    const [
      id,
      titulo,
      descricao,
      dificuldade,
      area,
      imagemUrl,
      maisJogado,
      eRecente,
    ] = card;

    const article = document.createElement("article");
    article.classList.add("quiz-card");

    const cardMedia = document.createElement("div");
    cardMedia.classList.add("quiz-card__media");

    const img = document.createElement("img");
    img.src = `https://${imagemUrl}`;
    img.alt = "";
    img.ariaHidden = true;
    img.loading = "lazy";
    img.classList.add("quiz-card__img");

    const span = document.createElement("span");
    span.textContent = titulo;
    span.classList.add("quiz-card__tag");

    cardMedia.appendChild(img);
    cardMedia.appendChild(span);

    const cardContent = document.createElement("div");
    cardContent.classList.add("quiz-card__content");

    const p = document.createElement("p");
    p.textContent = descricao;
    p.classList.add("quiz-card__description");

    const cardFooter = document.createElement("div");
    cardFooter.classList.add("quiz-card__footer");

    const quizDificulty = document.createElement("div");
    quizDificulty.classList.add("quiz-card__difficulty");

    getDifficultyLevel(dificuldade).forEach((iconName) => {
      const diffIcon = document.createElement("img");
      diffIcon.src = `./assets/icons/${iconName}.svg`;
      diffIcon.alt = "";
      diffIcon.ariaHidden = true;
      diffIcon.classList.add("quiz-card__difficulty-icon");
      diffIcon.width = 26;
      diffIcon.height = 26;
      quizDificulty.appendChild(diffIcon);
    });

    const a = document.createElement("a");
    a.href = `quiz.html?q=${encodeURIComponent(encodeId(id))}`;
    a.textContent = "Jogar";
    a.classList.add("button", "button--primary", "quiz-card__btn");

    cardFooter.appendChild(quizDificulty);
    cardFooter.appendChild(a);

    cardContent.appendChild(p);
    cardContent.appendChild(cardFooter);

    article.appendChild(cardMedia);
    article.appendChild(cardContent);

    cardContainer.append(article);
  });
};

if (!localStorage.getItem("cardContainerFilter")) {
  localStorage.setItem("cardContainerFilter", "todas");
}
if (!localStorage.getItem("cardContainerData")) {
  updateCardContainer();
} else {
  renderFeaturedCards();
  renderCards();
}

const isLogged = localStorage.getItem("usuarioLogado");

if (isLogged) {
  window.location.href = "home.html";
}

const questions = [
  {
    step: 1,
    total: 5,
    question: "Qual é a proposta do Playzzi para aprender tecnologia?",
    feedback: "",
    options: [
      {
        text: "Aprender com quizzes e desafios, no seu próprio ritmo.",
        correct: true,
      },
      {
        text: "Decorar conceitos sem colocar o conhecimento em prática.",
        correct: false,
      },
      {
        text: "Estudar apenas programação, sem explorar outras áreas.",
        correct: false,
      },
      {
        text: "Seguir um ritmo único, sem espaço para novas descobertas.",
        correct: false,
      },
    ],
    meta: "Sobre • Nossa proposta • 1/5",
  },
  {
    step: 2,
    total: 5,
    question: "Para quem a plataforma do Playzzi foi idealizada?",
    feedback: "",
    options: [
      {
        text: "Somente para programadores seniores com anos de experiência.",
        correct: false,
      },
      {
        text: "Para iniciantes e entusiastas que querem aprender se divertindo.",
        correct: true,
      },
      {
        text: "Apenas para pessoas que já dominam todas as linguagens.",
        correct: false,
      },
      {
        text: "Apenas para quem já possui diploma na área de computação.",
        correct: false,
      },
    ],
    meta: "Público • Nossa proposta • 2/5",
  },
  {
    step: 3,
    total: 5,
    question: "O que você desenvolve enquanto joga no Playzzi?",
    feedback: "",
    options: [
      {
        text: "Apenas leitura passiva de teorias complexas.",
        correct: false,
      },
      {
        text: "Apenas memorização rápida de sintaxe sem contexto.",
        correct: false,
      },
      {
        text: "Raciocínio lógico, criatividade e resolução de problemas.",
        correct: true,
      },
      {
        text: "Acúmulo de horas de tela sem aprendizado prático.",
        correct: false,
      },
    ],
    meta: "Habilidades • Nossa proposta • 3/5",
  },
  {
    step: 4,
    total: 5,
    question:
      "Como o Playzzi torna o aprendizado de tecnologia mais acessível?",
    feedback: "",
    options: [
      {
        text: "Disponibilizando apenas apostilas densas em formato PDF.",
        correct: false,
      },
      {
        text: "Transformando conceitos complexos em desafios interativos e leves.",
        correct: true,
      },
      {
        text: "Cobrando mensalidades caras por mentorias presenciais.",
        correct: false,
      },
      {
        text: "Exigindo provas longas e exaustivas ao final de cada módulo.",
        correct: false,
      },
    ],
    meta: "Metodologia • Nossa proposta • 4/5",
  },
  {
    step: 5,
    total: 5,
    question:
      "Qual é a principal vantagem de aprender tecnologia através de quizzes interativos?",
    feedback: "",
    options: [
      {
        text: "Estudar obrigatoriamente em grupo com outras pessoas.",
        correct: false,
      },
      {
        text: "Esperar dias por uma correção manual dos exercícios.",
        correct: false,
      },
      {
        text: "Receber feedback imediato e testar o conhecimento de forma dinâmica.",
        correct: true,
      },
      {
        text: "Garantir que você nunca cometa nenhum erro durante os estudos.",
        correct: false,
      },
    ],
    meta: "Vantagens • Nossa proposta • 5/5",
  },
];

// Mantém as questões na ordem original; o embaralhamento das alternativas ocorre em renderizarPergunta
const quizQuestions = [...questions];

let acertos = 0;
let erros = 0;

let quizStep = 0;
let respondida = false;
let opcoesAtuais = [];

const quizForm = document.getElementById("quiz");
const quizButton = document.getElementById("quiz-button");
const quizResult = document.getElementById("quiz-result");
const quizResultScore = document.getElementById("quiz-result-score");
const quizResultAcertos = document.getElementById("quiz-result-acertos");
const quizResultErros = document.getElementById("quiz-result-erros");
const quizResultBtn = document.getElementById("quiz-result-btn");
const quizIssue = document.getElementById("quiz-issue");
const progressBar = document.getElementById("progress-bar");
const questionStem = document.getElementById("question-stem");
const feedback = document.getElementById("feedback");

const renderizarPergunta = (questao, totalQuestoes) => {
  const step = Number(questao.step) || 1;
  const total =
    Number(totalQuestoes) || Number(questao.total) || questions.length;

  const progresso = Math.round((step / total) * 100);
  progressBar.value = progresso;

  quizIssue.textContent = `Pergunta ${step} de ${total}`;
  questionStem.textContent = questao.question;

  feedback.textContent = questao.feedback || "";
  feedback.style.display = "none";

  const container = document.querySelector(".quiz__options");
  container.replaceChildren();

  const fragment = document.createDocumentFragment();
  const opcoes = [...(questao.options || [])];

  for (let i = opcoes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opcoes[i], opcoes[j]] = [opcoes[j], opcoes[i]];
  }

  opcoes.forEach((opcao, index) => {
    const inputId = `quiz-preview-opt-${index + 1}`;

    const label = document.createElement("label");
    label.className = "quiz__option";
    label.htmlFor = inputId;

    const input = document.createElement("input");
    input.className = "quiz__marker";
    input.type = "radio";
    input.name = "option";
    input.id = inputId;
    input.value = String(index + 1);
    input.required = true;

    const span = document.createElement("span");
    span.textContent = opcao.text;

    label.appendChild(input);
    label.appendChild(span);
    fragment.appendChild(label);
  });

  container.appendChild(fragment);
  opcoesAtuais = opcoes;
};

const responderNovaPergunta = () => {
  respondida = false;
  quizButton.textContent = "Responder";
  feedback.style.display = "none";

  renderizarPergunta(quizQuestions[quizStep], quizQuestions.length);
};

const finalizarQuiz = () => {
  const pontuacao = acertos * 100;

  quizResultScore.textContent = pontuacao;
  quizResultAcertos.textContent = acertos;
  quizResultErros.textContent = erros;

  quizForm.hidden = true;
  quizResult.hidden = false;
};

quizForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Se a pergunta já foi respondida, o submit avança para a próxima ou finaliza
  if (respondida) {
    if (quizStep < quizQuestions.length - 1) {
      quizStep += 1;
      responderNovaPergunta();
    } else {
      finalizarQuiz();
    }

    return;
  }

  const questao = quizQuestions[quizStep];
  const dados = Object.fromEntries(new FormData(quizForm).entries());
  const opcaoEscolhida = opcoesAtuais[Number(dados?.option) - 1];
  const acertou = Boolean(opcaoEscolhida?.correct);

  if (acertou) {
    acertos += 1;
  } else {
    erros += 1;
  }

  const container = document.querySelector(".quiz__options");
  const input = container.querySelector(
    `input[value="${String(dados?.option)}"]`,
  );
  const label = input?.closest("label");

  container.querySelectorAll(".quiz__option").forEach((el) => {
    el.classList.remove("is-correct", "is-wrong", "is-pending");
  });

  label?.classList.add(acertou ? "is-correct" : "is-wrong");

  feedback.textContent = acertou
    ? questao.feedback || "Correto! Você acertou essa vez. 🎉"
    : questao.feedback || "Não foi dessa vez. Sem problemas, vamos de novo!";

  feedback.style.display = "block";

  quizButton.textContent =
    quizStep === quizQuestions.length - 1 ? "Finalizar" : "Próxima questão";

  container.querySelectorAll('input[name="option"]').forEach((el) => {
    el.disabled = true;
  });

  respondida = true;
});

quizResultBtn.addEventListener("click", () => {
  acertos = 0;
  erros = 0;

  quizStep = 0;
  quizResult.hidden = true;
  quizForm.hidden = false;

  responderNovaPergunta();
});

quizStep = 0;
respondida = false;
quizButton.textContent = "Responder";
responderNovaPergunta();

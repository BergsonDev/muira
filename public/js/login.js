const STORAGE_KEY = "muira:user";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const togglePassword = document.getElementById("toggle-password");

// Ainda não existe rota de autenticação no servidor.
// Por enquanto a sessão é criada localmente para liberar as telas de CRUD.
togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "ocultar" : "mostrar";
  togglePassword.setAttribute(
    "aria-label",
    isHidden ? "Ocultar senha" : "Mostrar senha"
  );
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  feedback.textContent = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !email.includes("@")) {
    feedback.textContent = "Informe um e-mail válido.";
    emailInput.focus();
    return;
  }

  if (password.length < 4) {
    feedback.textContent = "A senha deve ter pelo menos 4 caracteres.";
    passwordInput.focus();
    return;
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      email,
      loggedAt: new Date().toISOString(),
    })
  );

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Entrando...";

  window.location.href = "index.html";
});

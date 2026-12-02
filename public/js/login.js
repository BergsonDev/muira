import {
  auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
} from "./firebase.js";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const togglePassword = document.getElementById("toggle-password");
const submitButton = document.getElementById("submit-btn");
const modeText = document.getElementById("mode-text");
const toggleMode = document.getElementById("toggle-mode");

let creatingAccount = false;

const AUTH_ERRORS = {
  "auth/invalid-email": "Informe um e-mail válido.",
  "auth/user-disabled": "Esta conta foi desativada.",
  "auth/user-not-found": "Conta não encontrada. Verifique o e-mail ou crie uma conta.",
  "auth/wrong-password": "Senha incorreta.",
  "auth/invalid-credential": "E-mail ou senha inválidos.",
  "auth/email-already-in-use": "Este e-mail já está cadastrado. Faça login.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente novamente.",
  "auth/network-request-failed": "Falha de conexão. Verifique sua internet.",
  "auth/operation-not-allowed":
    "O login por e-mail/senha não está ativado no Firebase Console.",
  "auth/configuration-not-found":
    "A autenticação do Firebase não está configurada para este projeto.",
  "auth/api-key-not-valid":
    "A API key do Firebase é inválida ou está bloqueada para este domínio.",
};

onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    window.location.replace("index.html");
  }
});

togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "ocultar" : "mostrar";
  togglePassword.setAttribute(
    "aria-label",
    isHidden ? "Ocultar senha" : "Mostrar senha"
  );
});

toggleMode.addEventListener("click", () => {
  creatingAccount = !creatingAccount;
  feedback.textContent = "";
  feedback.classList.remove("success");

  submitButton.textContent = creatingAccount ? "Criar conta" : "Entrar";
  modeText.textContent = creatingAccount ? "Já tem uma conta?" : "Não tem conta?";
  toggleMode.textContent = creatingAccount ? "Entrar" : "Criar conta";
  passwordInput.autocomplete = creatingAccount
    ? "new-password"
    : "current-password";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  feedback.textContent = "";
  feedback.classList.remove("success");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !email.includes("@")) {
    feedback.textContent = "Informe um e-mail válido.";
    emailInput.focus();
    return;
  }

  if (password.length < 6) {
    feedback.textContent = "A senha deve ter pelo menos 6 caracteres.";
    passwordInput.focus();
    return;
  }

  setBusy(true);

  try {
    if (creatingAccount) {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }

    window.location.replace("index.html");
  } catch (error) {
    feedback.textContent = authErrorMessage(error);
    setBusy(false);
  }
});

function authErrorMessage(error) {
  const code = error && error.code ? error.code : "";

  if (code.startsWith("auth/requests-from-referer-")) {
    return "Este domínio não está autorizado no Firebase Authentication.";
  }

  return AUTH_ERRORS[code] || `Não foi possível entrar (${code || "erro desconhecido"}).`;
}

function setBusy(isBusy) {
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy
    ? creatingAccount
      ? "Criando conta..."
      : "Entrando..."
    : creatingAccount
      ? "Criar conta"
      : "Entrar";
}

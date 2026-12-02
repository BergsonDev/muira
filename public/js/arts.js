import { auth, onAuthStateChanged, signOut } from "./firebase.js";

const API_URL = "/api/artsDigital";

const els = {
  userEmail: document.getElementById("user-email"),
  logout: document.getElementById("logout"),
  count: document.getElementById("arts-count"),
  form: document.getElementById("art-form"),
  formTitle: document.getElementById("form-title"),
  formHint: document.getElementById("form-hint"),
  formFeedback: document.getElementById("form-feedback"),
  submitBtn: document.getElementById("submit-btn"),
  cancelEdit: document.getElementById("cancel-edit"),
  name: document.getElementById("name"),
  description: document.getElementById("description"),
  price: document.getElementById("price"),
  url: document.getElementById("url"),
  grid: document.getElementById("art-grid"),
  emptyState: document.getElementById("empty-state"),
  emptyTitle: document.getElementById("empty-title"),
  emptyText: document.getElementById("empty-text"),
  loading: document.getElementById("loading"),
  collection: document.querySelector(".collection"),
  toast: document.getElementById("toast"),
};

let items = [];
let editingId = null;
let toastTimer = null;
let started = false;

els.logout.addEventListener("click", logout);
els.form.addEventListener("submit", handleSubmit);
els.cancelEdit.addEventListener("click", resetForm);

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  els.userEmail.textContent = user.email || "usuário";

  if (!started) {
    started = true;
    await loadItems();
  }
});

async function logout() {
  await signOut(auth);
  window.location.href = "login.html";
}

async function api(url, options = {}) {
  const user = auth.currentUser;

  if (!user) {
    window.location.replace("login.html");
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  const token = await user.getIdToken();
  const config = {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  };

  if (options.body) {
    config.headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, config);
  const text = await response.text();

  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (response.status === 401) {
    await signOut(auth);
    window.location.replace("login.html");
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && data.erro
        ? data.erro
        : `Não foi possível concluir a operação (erro ${response.status}).`;
    throw new Error(message);
  }

  return data;
}

async function loadItems() {
  setLoading(true);

  try {
    const data = await api(API_URL);
    items = Array.isArray(data) ? data : [];
    renderItems();
  } catch (error) {
    items = [];
    renderItems(true);
    toast(error.message, "error");
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  els.loading.hidden = !isLoading;
  els.collection.setAttribute("aria-busy", String(isLoading));
}

function renderItems(isError = false) {
  els.grid.innerHTML = "";
  els.count.textContent = `${items.length} ${items.length === 1 ? "item" : "itens"}`;
  els.emptyState.hidden = items.length > 0;
  els.emptyTitle.textContent = isError
    ? "Não foi possível carregar as artes digitais."
    : "Nenhuma arte digital cadastrada ainda.";
  els.emptyText.textContent = isError
    ? "Verifique se o servidor está rodando e tente novamente."
    : "Use o formulário para criar a primeira.";

  if (items.length === 0) {
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const item of items) {
    fragment.appendChild(createCard(item));
  }

  els.grid.appendChild(fragment);
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "nft-card";

  const thumb = document.createElement("div");
  thumb.className = "thumb";

  if (item.url) {
    const image = document.createElement("img");
    image.src = item.url;
    image.alt = `Imagem de ${item.name || "arte digital"}`;
    image.loading = "lazy";
    image.addEventListener("error", () => {
      image.remove();
      showNoImage(thumb);
    });
    thumb.appendChild(image);
  } else {
    showNoImage(thumb);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.textContent = item.name || "Sem nome";

  const description = document.createElement("p");
  description.className = "card-desc";
  description.textContent = item.description || "Sem descrição.";

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = formatPrice(item.price);

  const date = document.createElement("span");
  date.className = "date";
  date.textContent = formatDate(item.created_at);

  meta.append(price, date);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "btn btn-ghost btn-sm";
  editButton.textContent = "Editar";
  editButton.addEventListener("click", () => startEdit(item));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn btn-danger btn-sm";
  deleteButton.textContent = "Excluir";
  deleteButton.addEventListener("click", () => deleteItem(item));

  actions.append(editButton, deleteButton);
  body.append(title, description, meta, actions);
  card.append(thumb, body);

  return card;
}

function showNoImage(thumb) {
  thumb.classList.add("no-image");
  thumb.textContent = "sem imagem";
}

function formatPrice(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "R$ —";
  }

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(number);
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function startEdit(item) {
  editingId = item.id;

  els.formTitle.textContent = "Editar Arte Digital";
  if (els.formHint) {
    els.formHint.textContent = "Atualize os dados e salve as alterações.";
  }
  els.submitBtn.textContent = "Salvar alterações";
  els.cancelEdit.hidden = false;
  els.formFeedback.textContent = "";

  els.name.value = item.name || "";
  els.description.value = item.description || "";
  els.price.value = Number.isFinite(Number(item.price)) ? item.price : "";
  els.url.value = item.url || "";

  els.form.scrollIntoView({ behavior: "smooth", block: "center" });
  els.name.focus({ preventScroll: true });
}

function resetForm() {
  editingId = null;

  els.form.reset();
  els.formFeedback.textContent = "";
  els.formTitle.textContent = "Nova Arte Digital";
  if (els.formHint) {
    els.formHint.textContent = "Preencha os dados para adicionar uma arte digital.";
  }
  els.submitBtn.textContent = "Salvar arte digital";
  els.submitBtn.disabled = false;
  els.cancelEdit.hidden = true;
}

async function handleSubmit(event) {
  event.preventDefault();
  els.formFeedback.textContent = "";

  const payload = {
    name: els.name.value.trim(),
    description: els.description.value.trim(),
    price: Number(els.price.value),
    url: els.url.value.trim(),
  };

  if (!payload.name) {
    return showFormError("Informe o nome da arte digital.", els.name);
  }

  if (!payload.description) {
    return showFormError("Informe a descrição da arte digital.", els.description);
  }

  if (!Number.isFinite(payload.price) || payload.price < 0) {
    return showFormError("Informe um preço válido.", els.price);
  }

  if (!payload.url) {
    return showFormError("Informe a URL da imagem.", els.url);
  }

  setFormBusy(true);

  try {
    if (editingId) {
      await api(`${API_URL}/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      toast("Arte digital atualizada com sucesso.");
    } else {
      await api(API_URL, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast("Arte digital criada com sucesso.");
    }

    resetForm();
    await loadItems();
  } catch (error) {
    showFormError(error.message);
  } finally {
    setFormBusy(false);
  }
}

function showFormError(message, field) {
  els.formFeedback.textContent = message;

  if (field) {
    field.focus();
  }
}

function setFormBusy(isBusy) {
  els.submitBtn.disabled = isBusy;
  els.submitBtn.textContent = isBusy
    ? "Salvando..."
    : editingId
      ? "Salvar alterações"
      : "Salvar arte digital";
}

async function deleteItem(item) {
  const confirmed = window.confirm(`Excluir "${item.name || "esta arte digital"}"?`);

  if (!confirmed) {
    return;
  }

  try {
    await api(`${API_URL}/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    });

    if (editingId === item.id) {
      resetForm();
    }

    toast("Arte digital excluída com sucesso.");
    await loadItems();
  } catch (error) {
    toast(error.message, "error");
  }
}

function toast(message, type = "success") {
  window.clearTimeout(toastTimer);

  els.toast.textContent = message;
  els.toast.className = `toast show${type === "error" ? " error" : ""}`;

  toastTimer = window.setTimeout(() => {
    els.toast.className = "toast";
  }, 3400);
}

(function (global) {
  function getClient() {
    return global.RafiqSupabase || null;
  }

  function getLang() {
    if (global.RafiqI18n && typeof global.RafiqI18n.getLanguage === "function") {
      return global.RafiqI18n.getLanguage();
    }
    return "ar";
  }

  const AUTH_TEXT = {
    ar: {
      loginTab: "تسجيل الدخول",
      signupTab: "حساب جديد",
      titleLogin: "مرحباً بك في رفيق الابتدائي",
      titleSignup: "إنشاء حساب جديد",
      subtitle: "ادخل بحسابك أو عبر Google للوصول إلى فضائك وتفضيلات لغتك.",
      googleBtn: "المتابعة باستخدام Google",
      fullNameLabel: "الاسم الكامل",
      fullNamePlaceholder: "مثال: دلال كريمي",
      emailLabel: "البريد الإلكتروني",
      emailPlaceholder: "name@example.com",
      passwordLabel: "كلمة المرور",
      passwordPlaceholder: "6 أحرف أو أكثر",
      langLabel: "لغة الواجهة المفضلة (preferred_language)",
      submitLogin: "دخول",
      submitSignup: "إنشاء الحساب",
      logoutBtn: "تسجيل الخروج",
      signedInAs: "متصل بحساب:",
      missingClient: "لم يتم تهيئة اتصال Supabase بعد. تحقق من supabase-client.js ومفتاح Publishable Key.",
      fillFields: "يرجى إدخال البريد الإلكتروني وكلمة المرور بشكل صحيح.",
      signupSuccess: "تم إنشاء الحساب بنجاح. تحقق من بريدك الإلكتروني لتأكيد الحساب إن كان مطلوباً.",
      loginSuccess: "تم تسجيل الدخول بنجاح.",
      logoutSuccess: "تم تسجيل الخروج.",
      errorPrefix: "تنبيه: "
    },
    fr: {
      loginTab: "Connexion",
      signupTab: "Inscription",
      titleLogin: "Bienvenue sur Rafiq Primary",
      titleSignup: "Créer un compte",
      subtitle: "Connectez-vous avec votre compte ou Google pour accéder à votre espace.",
      googleBtn: "Continuer avec Google",
      fullNameLabel: "Nom complet",
      fullNamePlaceholder: "Ex. Dalal",
      emailLabel: "Adresse e-mail",
      emailPlaceholder: "name@example.com",
      passwordLabel: "Mot de passe",
      passwordPlaceholder: "6 caractères minimum",
      langLabel: "Langue préférée (preferred_language)",
      submitLogin: "Se connecter",
      submitSignup: "Créer le compte",
      logoutBtn: "Déconnexion",
      signedInAs: "Connecté :",
      missingClient: "Supabase n'est pas encore initialisé. Vérifiez supabase-client.js et la clé Publishable.",
      fillFields: "Veuillez saisir une adresse e-mail et un mot de passe valides.",
      signupSuccess: "Compte créé avec succès. Vérifiez votre boîte e-mail si nécessaire.",
      loginSuccess: "Connexion réussie.",
      logoutSuccess: "Déconnexion effectuée.",
      errorPrefix: "Alerte : "
    },
    en: {
      loginTab: "Sign in",
      signupTab: "Sign up",
      titleLogin: "Welcome to Rafiq Primary",
      titleSignup: "Create an account",
      subtitle: "Sign in with your account or Google to access your workspace and language settings.",
      googleBtn: "Continue with Google",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "e.g. Dalal",
      emailLabel: "Email address",
      emailPlaceholder: "name@example.com",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 6 characters",
      langLabel: "Preferred language (preferred_language)",
      submitLogin: "Sign in",
      submitSignup: "Create account",
      logoutBtn: "Sign out",
      signedInAs: "Signed in as:",
      missingClient: "Supabase is not initialized yet. Check supabase-client.js and your Publishable Key.",
      fillFields: "Please enter a valid email and password.",
      signupSuccess: "Account created successfully. Check your email for confirmation if enabled.",
      loginSuccess: "Signed in successfully.",
      logoutSuccess: "Signed out.",
      errorPrefix: "Notice: "
    }
  };

  let modalEl = null;
  let activeMode = "login";
  let currentUser = null;

  function t(key) {
    const lang = getLang();
    return (AUTH_TEXT[lang] && AUTH_TEXT[lang][key]) || AUTH_TEXT.ar[key] || key;
  }

  function injectStyles() {
    if (document.getElementById("rafiqAuthStyles")) return;
    const style = document.createElement("style");
    style.id = "rafiqAuthStyles";
    style.textContent = `
      .rafiq-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(16, 40, 59, .62);
        backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        z-index: 999;
      }
      .rafiq-modal-backdrop.open { display: flex; }
      .rafiq-modal-card {
        width: min(100%, 430px);
        background: #ffffff;
        color: #10283b;
        border-radius: 20px;
        padding: 24px;
        box-shadow: 0 20px 50px rgba(16, 40, 59, .25);
        position: relative;
        max-height: 92vh;
        overflow-y: auto;
      }
      .rafiq-modal-close {
        position: absolute;
        top: 14px;
        inset-inline-end: 14px;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        border: 1px solid #e6ecf0;
        background: #f8fafb;
        color: #10283b;
        font-size: 16px;
        font-weight: 700;
      }
      .rafiq-auth-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        background: #f5f4ef;
        padding: 5px;
        border-radius: 12px;
        margin-bottom: 18px;
      }
      .rafiq-auth-tab {
        border: 0;
        background: transparent;
        padding: 8px 10px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 700;
        color: #5b6d7b;
      }
      .rafiq-auth-tab.active {
        background: #10283b;
        color: #ffffff;
      }
      .rafiq-auth-title { font-size: 19px; font-weight: 800; margin-bottom: 6px; }
      .rafiq-auth-sub { font-size: 12px; color: #667683; margin-bottom: 16px; line-height: 1.7; }
      .rafiq-google-btn {
        width: 100%;
        padding: 10px 14px;
        border-radius: 11px;
        border: 1px solid #d7e0e6;
        background: #ffffff;
        color: #10283b;
        font-size: 12px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-bottom: 14px;
      }
      .rafiq-google-btn:hover { background: #f5f7f8; }
      .rafiq-field { margin-bottom: 12px; }
      .rafiq-field label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        margin-bottom: 5px;
        color: #10283b;
      }
      .rafiq-field input, .rafiq-field select {
        width: 100%;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #dce4e9;
        font-size: 12px;
        color: #10283b;
        background: #ffffff;
        outline: none;
      }
      .rafiq-field input:focus, .rafiq-field select:focus { border-color: #168b89; }
      .rafiq-submit-btn {
        width: 100%;
        padding: 11px 14px;
        border-radius: 11px;
        border: 0;
        background: #168b89;
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        margin-top: 4px;
      }
      .rafiq-submit-btn:hover { background: #116e6d; }
      .rafiq-msg {
        margin-top: 12px;
        font-size: 11px;
        font-weight: 700;
        padding: 9px 11px;
        border-radius: 10px;
        display: none;
        line-height: 1.6;
      }
      .rafiq-msg.show { display: block; }
      .rafiq-msg.ok { background: #e8f6f5; color: #0f6462; }
      .rafiq-msg.err { background: #fdecec; color: #9e2323; }
      .rafiq-session-box {
        background: #f5f4ef;
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 14px;
        display: none;
        font-size: 11px;
      }
      .rafiq-session-box.show {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .rafiq-logout-btn {
        border: 1px solid #d5dde2;
        background: #ffffff;
        color: #10283b;
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 11px;
        font-weight: 700;
      }
      .rafiq-signup-only { display: none; }
      .rafiq-modal-card.mode-signup .rafiq-signup-only { display: block; }
    `;
    document.head.appendChild(style);
  }

  function buildModal() {
    if (modalEl) return modalEl;
    injectStyles();

    const backdrop = document.createElement("div");
    backdrop.className = "rafiq-modal-backdrop";
    backdrop.id = "rafiqAuthModal";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="rafiq-modal-card mode-login" id="rafiqAuthCard">
        <button type="button" class="rafiq-modal-close" id="rafiqCloseModal" aria-label="Close">✕</button>

        <div class="rafiq-session-box" id="rafiqSessionBox">
          <div>
            <span data-auth-i18n="signedInAs"></span>
            <strong id="rafiqSessionEmail"></strong>
          </div>
          <button type="button" class="rafiq-logout-btn" id="rafiqLogoutBtn" data-auth-i18n="logoutBtn"></button>
        </div>

        <div class="rafiq-auth-tabs">
          <button type="button" class="rafiq-auth-tab active" data-mode="login" data-auth-i18n="loginTab"></button>
          <button type="button" class="rafiq-auth-tab" data-mode="signup" data-auth-i18n="signupTab"></button>
        </div>

        <h3 class="rafiq-auth-title" id="rafiqAuthTitle"></h3>
        <p class="rafiq-auth-sub" data-auth-i18n="subtitle"></p>

        <button type="button" class="rafiq-google-btn" id="rafiqGoogleBtn">
          <span>G</span>
          <span data-auth-i18n="googleBtn"></span>
        </button>

        <form id="rafiqAuthForm">
          <div class="rafiq-field rafiq-signup-only">
            <label for="rafiqFullName" data-auth-i18n="fullNameLabel"></label>
            <input id="rafiqFullName" type="text">
          </div>

          <div class="rafiq-field">
            <label for="rafiqAuthEmail" data-auth-i18n="emailLabel"></label>
            <input id="rafiqAuthEmail" type="email" required>
          </div>

          <div class="rafiq-field">
            <label for="rafiqAuthPassword" data-auth-i18n="passwordLabel"></label>
            <input id="rafiqAuthPassword" type="password" minlength="6" required>
          </div>

          <div class="rafiq-field rafiq-signup-only">
            <label for="rafiqAuthLang" data-auth-i18n="langLabel"></label>
            <select id="rafiqAuthLang">
              <option value="ar">العربية (AR)</option>
              <option value="fr">Français (FR)</option>
              <option value="en">English (EN)</option>
            </select>
          </div>

          <button type="submit" class="rafiq-submit-btn" id="rafiqAuthSubmit"></button>
        </form>

        <div class="rafiq-msg" id="rafiqAuthMsg"></div>
      </div>
    `;

    document.body.appendChild(backdrop);
    modalEl = backdrop;

    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) closeModal();
    });
    document.getElementById("rafiqCloseModal").addEventListener("click", closeModal);

    backdrop.querySelectorAll(".rafiq-auth-tab").forEach(tab => {
      tab.addEventListener("click", () => setMode(tab.dataset.mode));
    });

    document.getElementById("rafiqGoogleBtn").addEventListener("click", signInWithGoogle);
    document.getElementById("rafiqAuthForm").addEventListener("submit", handleFormSubmit);
    document.getElementById("rafiqLogoutBtn").addEventListener("click", handleLogout);

    refreshModalTexts();
    return modalEl;
  }

  function showMessage(text, isError) {
    const msg = document.getElementById("rafiqAuthMsg");
    if (!msg) return;
    msg.textContent = text;
    msg.className = "rafiq-msg show " + (isError ? "err" : "ok");
  }

  function clearMessage() {
    const msg = document.getElementById("rafiqAuthMsg");
    if (msg) {
      msg.textContent = "";
      msg.className = "rafiq-msg";
    }
  }

  function refreshModalTexts() {
    if (!modalEl) return;
    modalEl.querySelectorAll("[data-auth-i18n]").forEach(el => {
      el.textContent = t(el.dataset.authI18n);
    });
    const nameInput = document.getElementById("rafiqFullName");
    const emailInput = document.getElementById("rafiqAuthEmail");
    const passInput = document.getElementById("rafiqAuthPassword");
    if (nameInput) nameInput.placeholder = t("fullNamePlaceholder");
    if (emailInput) emailInput.placeholder = t("emailPlaceholder");
    if (passInput) passInput.placeholder = t("passwordPlaceholder");

    const titleEl = document.getElementById("rafiqAuthTitle");
    const submitEl = document.getElementById("rafiqAuthSubmit");
    if (titleEl) titleEl.textContent = activeMode === "signup" ? t("titleSignup") : t("titleLogin");
    if (submitEl) submitEl.textContent = activeMode === "signup" ? t("submitSignup") : t("submitLogin");

    const langSelect = document.getElementById("rafiqAuthLang");
    if (langSelect && !langSelect.dataset.userTouched) {
      langSelect.value = getLang();
    }
  }

  function setMode(mode) {
    activeMode = mode === "signup" ? "signup" : "login";
    clearMessage();
    const card = document.getElementById("rafiqAuthCard");
    if (card) {
      card.classList.toggle("mode-login", activeMode === "login");
      card.classList.toggle("mode-signup", activeMode === "signup");
    }
    modalEl.querySelectorAll(".rafiq-auth-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.mode === activeMode);
    });
    refreshModalTexts();
  }

  function openModal(mode) {
    buildModal();
    clearMessage();
    setMode(mode === "signup" ? "signup" : "login");
    modalEl.classList.add("open");
  }

  function closeModal() {
    if (modalEl) modalEl.classList.remove("open");
  }

  async function upsertProfileLanguage(userId, fullName, preferredLanguage) {
    const client = getClient();
    if (!client || !userId) return;
    const payload = { id: userId };
    if (fullName) payload.full_name = fullName;
    if (preferredLanguage) payload.preferred_language = preferredLanguage;

    const { error } = await client
      .from("profiles")
      .upsert(payload, { onConflict: "id" });

    if (error) {
      console.warn("profiles sync note:", error.message);
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    clearMessage();
    const client = getClient();
    if (!client) {
      showMessage(t("missingClient"), true);
      return;
    }

    const email = document.getElementById("rafiqAuthEmail").value.trim();
    const password = document.getElementById("rafiqAuthPassword").value;
    const fullName = document.getElementById("rafiqFullName").value.trim();
    const preferredLanguage = document.getElementById("rafiqAuthLang").value || getLang();

    if (!email || !password || password.length < 6) {
      showMessage(t("fillFields"), true);
      return;
    }

    if (activeMode === "signup") {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            preferred_language: preferredLanguage
          }
        }
      });

      if (error) {
        showMessage(t("errorPrefix") + error.message, true);
        return;
      }

      if (data && data.user) {
        await upsertProfileLanguage(data.user.id, fullName, preferredLanguage);
      }
      if (global.RafiqI18n) {
        global.RafiqI18n.setLanguage(preferredLanguage);
      }
      showMessage(t("signupSuccess"), false);
    } else {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        showMessage(t("errorPrefix") + error.message, true);
        return;
      }
      showMessage(t("loginSuccess"), false);
      setTimeout(closeModal, 700);
    }
  }

  async function signInWithGoogle() {
    clearMessage();
    const client = getClient();
    if (!client) {
      showMessage(t("missingClient"), true);
      return;
    }

    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: global.location.origin + global.location.pathname
      }
    });

    if (error) {
      showMessage(t("errorPrefix") + error.message, true);
    }
  }

  async function handleLogout() {
    const client = getClient();
    if (!client) return;
    await client.auth.signOut();
    showMessage(t("logoutSuccess"), false);
  }

  function updateHeaderSessionUI(user) {
    currentUser = user || null;
    const loginLink = document.querySelector('[data-auth-action="login"]');
    if (loginLink) {
      if (currentUser) {
        loginLink.textContent = currentUser.email || t("logoutBtn");
      } else {
        loginLink.textContent = t("navLogin") === "navLogin" ? t("loginTab") : t("loginTab");
      }
    }

    if (modalEl) {
      const box = document.getElementById("rafiqSessionBox");
      const emailEl = document.getElementById("rafiqSessionEmail");
      if (box && emailEl) {
        if (currentUser) {
          box.classList.add("show");
          emailEl.textContent = currentUser.email || "";
        } else {
          box.classList.remove("show");
          emailEl.textContent = "";
        }
      }
    }
  }

  // ربط أزرار الهيدر والتجربة بـ auth.js
  global.__rafiqAuthHandler = function (action) {
    if (action === "trial") {
      openModal("signup");
    } else {
      openModal("login");
    }
  };

  window.addEventListener("rafiq:authChanged", e => {
    updateHeaderSessionUI(e.detail ? e.detail.user : null);
  });

  window.addEventListener("rafiq:languageChanged", () => {
    refreshModalTexts();
    updateHeaderSessionUI(currentUser);
  });

  document.addEventListener("DOMContentLoaded", async () => {
    const langSelect = document.getElementById("rafiqAuthLang");
    if (langSelect) {
      langSelect.addEventListener("change", () => {
        langSelect.dataset.userTouched = "1";
      });
    }
    const client = getClient();
    if (client && client.auth && client.auth.getSession) {
      const { data } = await client.auth.getSession();
      updateHeaderSessionUI(data && data.session ? data.session.user : null);
    }
  });

  global.RafiqAuth = {
    openModal,
    closeModal,
    setMode
  };
})(window);


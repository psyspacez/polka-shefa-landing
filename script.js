(() => {
  const TAB_META = {
    post: {
      title: "Канал «Полка шефа»",
      sub: "режим публикации 1–5 фото и лимита 1 024 знака",
    },
    products: {
      title: "Бот «Полка шефа»",
      sub: "подбор по 2–4 продуктам + морфология без е/ё",
    },
    submit: {
      title: "Бот «Полка шефа»",
      sub: "приём фото с телефона и ПК + белый список",
    },
    admin: {
      title: "Бот «Полка шефа» • /admin",
      sub: "автопостинг из .xlsx/.csv, тумблер и erid",
    },
  };

  const DEMO_RECIPES = [
    {
      title: "Запеканка с курицей, картофелем и сыром",
      emoji: "🍖",
      time: "45 мин",
      ingredients: ["Курица", "Сыр", "Картофель"],
    },
    {
      title: "Жульен с куриным филе, грибами и сыром",
      emoji: "🍲",
      time: "30 мин",
      ingredients: ["Курица", "Грибы", "Сыр"],
    },
    {
      title: "Тёплый салат с запечённой свёклой и творогом",
      emoji: "🥗",
      time: "25 мин",
      ingredients: ["Свёкла", "Творог", "Сыр"],
    },
    {
      title: "Драники с грибным соусом и сырной корочкой",
      emoji: "🍳",
      time: "35 мин",
      ingredients: ["Картофель", "Грибы", "Сыр"],
    },
    {
      title: "Сырники с творогом за 20 минут",
      emoji: "🥐",
      time: "20 мин",
      ingredients: ["Творог", "Сыр"],
    },
  ];

  const tabs = Array.from(document.querySelectorAll(".demo-tab"));
  const panels = {
    post: document.getElementById("panel-post"),
    products: document.getElementById("panel-products"),
    submit: document.getElementById("panel-submit"),
    admin: document.getElementById("panel-admin"),
  };
  const chatTitle = document.getElementById("tg-chat-title");
  const chatSub = document.getElementById("tg-chat-sub");

  function activateTab(tabKey) {
    if (!panels[tabKey]) return;
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === tabKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, el]) => {
      if (!el) return;
      const active = key === tabKey;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
    });
    if (chatTitle && chatSub && TAB_META[tabKey]) {
      chatTitle.textContent = TAB_META[tabKey].title;
      chatSub.textContent = TAB_META[tabKey].sub;
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.jumpTab));
  });

  // Smart Post mode toggle (2–5 photos vs 1 photo)
  const albumView = document.getElementById("smart-post-album");
  const singleView = document.getElementById("smart-post-single");
  const segBtns = Array.from(document.querySelectorAll("[data-post-mode]"));
  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.postMode;
      segBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (albumView && singleView) {
        albumView.hidden = mode !== "album";
        singleView.hidden = mode !== "single";
      }
    });
  });

  // Product matcher interactive demo (2..4 products)
  const selectedProducts = new Set(["Курица", "Сыр", "Картофель"]);
  const chipBtns = Array.from(document.querySelectorAll(".prod-chip"));
  const prodTitle = document.getElementById("prod-result-title");
  const prodMeta = document.getElementById("prod-result-meta");
  const prodList = document.getElementById("prod-results-list");
  const prodKb = document.getElementById("prod-results-kb");

  function renderProductResults() {
    const chosen = Array.from(selectedProducts);
    chipBtns.forEach((btn) => {
      const p = btn.dataset.prod;
      const on = selectedProducts.has(p);
      btn.classList.toggle("is-selected", on);
      btn.textContent = on ? `✅ ${p}` : p;
    });

    if (!prodTitle || !prodList || !prodKb || !prodMeta) return;

    if (chosen.length < 2) {
      prodTitle.textContent = "🥕 Выбери минимум 2 продукта (до 4)";
      prodMeta.textContent = `Сейчас выбрано: ${chosen.length}/4`;
      prodList.innerHTML = "<li>Добавь ещё продукт выше, чтобы бот подобрал рецепты из базы.</li>";
      prodKb.innerHTML = "";
      return;
    }

    prodTitle.textContent = `🥕 По продуктам: ${chosen.join(", ")}`;
    const minMatch = Math.min(2, chosen.length);
    const scored = DEMO_RECIPES.map((r) => {
      const matched = r.ingredients.filter((ing) => selectedProducts.has(ing)).length;
      return { ...r, matched };
    })
      .filter((r) => r.matched >= minMatch)
      .sort((a, b) => b.matched - a.matched);

    prodMeta.textContent = `Найдено: ${scored.length} • ранжирование от ${chosen.length}/${chosen.length} к 2/${chosen.length}`;

    if (scored.length === 0) {
      prodList.innerHTML = "<li>Точных пар не нашлось — попробуй добавить «Сыр» или «Курица».</li>";
      prodKb.innerHTML = "";
      return;
    }

    prodList.innerHTML = "";
    prodKb.innerHTML = "";
    scored.forEach((r) => {
      const li = document.createElement("li");
      li.innerHTML = `${r.emoji} <strong>${r.title}</strong> — ⏱ ${r.time} • совпало ${r.matched}/${chosen.length}`;
      prodList.appendChild(li);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tg-ikb-btn";
      btn.textContent = `🍽 ${r.title}`;
      btn.addEventListener("click", () => activateTab("post"));
      prodKb.appendChild(btn);
    });

    const adBtn = document.createElement("button");
    adBtn.type = "button";
    adBtn.className = "tg-ikb-btn";
    adBtn.textContent = "🛒 Перейти в магазин ↗";
    prodKb.appendChild(adBtn);
  }

  chipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.prod;
      if (selectedProducts.has(p)) {
        selectedProducts.delete(p);
      } else if (selectedProducts.size < 4) {
        selectedProducts.add(p);
      }
      renderProductResults();
    });
  });

  renderProductResults();

  // Admin autopost mode toggle
  let directMode = true;
  const admToggleBtn = document.getElementById("adm-toggle-btn");
  const admModeText = document.getElementById("adm-mode-text");
  const admModeHint = document.getElementById("adm-mode-hint");

  if (admToggleBtn && admModeText && admModeHint) {
    admToggleBtn.addEventListener("click", () => {
      directMode = !directMode;
      if (directMode) {
        admModeText.textContent = "🟢 Сразу в канал";
        admModeHint.textContent =
          "В слот 13:00 бот сам возьмёт следующий рецепт из таблицы и опубликует его в канал.";
        admToggleBtn.textContent = "🟢 Автопостинг: Сразу в канал (нажми, чтобы переключить)";
      } else {
        admModeText.textContent = "🟡 Через одобрение";
        admModeHint.textContent =
          "В слот 13:00 бот пришлёт карточку рецепта из таблицы админу с кнопками «✅ В канал» / «❌ Отклонить».";
        admToggleBtn.textContent = "🟡 Автопостинг: Через одобрение (нажми, чтобы переключить)";
      }
    });
  }
})();

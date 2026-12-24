let messages = [];
let historyItems = [];
let currentConversationId = null;
let isSending = false;

let track = "ریاضی تجربی";
let grade = "پایه یازدهم";
let activePage = "چت با هوش مصنوعی";

const $ = (id) => document.getElementById(id);

// نمایش پیام‌ها
function renderMessages() {
  const conversation = $("conversation");
  conversation.innerHTML = "";

  if (!messages.length) {
    conversation.innerHTML = `
            <div class="empty-chat">
                <div class="empty-icon">
                    <i class="bi bi-chat-square-text" style="font-size:28px"></i>
                </div>
                <h2>گفت‌وگوی تازه شروع کنیم؟</h2>
                <p>سؤالت رو در کادر پایین بنویس.</p>
            </div>
        `;
  } else {
    messages.forEach((message) => {
      const row = document.createElement("div");

      const role = message.role === "assistant" ? "ai" : message.role;
      row.className = `message-row ${role}`;

      if (role === "ai") {
        row.innerHTML = `
                    <div class="bot-avatar">
                        <i class="bi bi-mortarboard" style="font-size:22px"></i>
                    </div>
                `;
      } else {
        row.innerHTML = `
                    <div class="user-avatar">
                        <i class="bi bi-person" style="font-size:21px"></i>
                    </div>
                `;
      }

      const content = document.createElement("div");
      content.className = "message-content";

      const bubble = document.createElement("div");
      bubble.className = "bubble";

      if (message.isTyping) {
        bubble.classList.add("typing-bubble");
        bubble.textContent = "";

        const typing = document.createElement("span");
        typing.className = "typing-text";
        typing.textContent = "در حال فکر کردن";

        bubble.appendChild(typing);

        const dots = document.createElement("span");
        dots.className = "typing-dots";
        dots.textContent = "...";

        bubble.appendChild(dots);
      } else {
        bubble.append(document.createTextNode(message.text));
      }

      if (message.tip) {
        const tip = document.createElement("div");
        tip.className = "tip-box";

        const strong = document.createElement("strong");
        strong.textContent = "💡 نکته مهم برای کنکور:";

        const p = document.createElement("p");
        p.textContent = message.tip;

        tip.append(strong, p);
        bubble.append(tip);
      }

      content.append(bubble);

      if (role === "ai") {
        const actions = document.createElement("div");
        actions.className = "message-actions";

        const buttons = [
          [
            "bi-clipboard",
            "کپی پاسخ",
            () => {
              navigator.clipboard?.writeText(message.text);
            },
          ],
          ["bi-hand-thumbs-up", "پسندیدم", () => {}],
          ["bi-hand-thumbs-down", "نپسندیدم", () => {}],
          ["bi-bookmark", "ذخیره", () => {}],
        ];

        buttons.forEach(([icon, title, fn]) => {
          const button = document.createElement("button");
          button.title = title;
          button.innerHTML = `<i class="bi ${icon}"></i>`;
          button.addEventListener("click", fn);
          actions.append(button);
        });

        content.append(actions);
      }

      row.append(content);
      conversation.append(row);
    });
  }

  conversation.scrollTop = conversation.scrollHeight;

  $("question-count").textContent = String(
    messages.filter((m) => m.role === "user").length,
  );
}

// دریافت تاریخچه از بک‌اند
async function loadHistory() {
  const list = document.getElementById("history-list");

  if (!list) {
    console.error("history-list not found");
    return;
  }

  try {
    const response = await fetch("/api/conversations");

    if (!response.ok) {
      throw new Error("خطا در دریافت تاریخچه");
    }

    const data = await response.json();

    historyItems = Array.isArray(data) ? data : data.conversations || [];

    console.log("History loaded:", historyItems);

    renderHistory();
  } catch (error) {
    console.error("History Error:", error);
  }
}

// نمایش تاریخچه
function renderHistory() {
  const list = document.getElementById("history-list");

  if (!list) {
    console.error("history-list not found");
    return;
  }

  list.innerHTML = "";

  historyItems.slice(0, 6).forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.className = "history-item";

    const button = document.createElement("button");
    button.textContent = item.title || "گفت‌وگوی جدید";
    button.className = "history-title";

    button.addEventListener("click", () => {
      loadConversation(item.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
    deleteButton.className = "delete-history-button";
    deleteButton.title = "حذف گفتگو";

    deleteButton.addEventListener("click", () => {
      deleteConversation(item.id);
    });

    wrapper.append(button, deleteButton);
    list.appendChild(wrapper);
  });
}

// باز کردن یک گفتگوی قبلی
async function loadConversation(id) {
  try {
    const response = await fetch(`/api/conversations/${id}`);

    if (!response.ok) {
      throw new Error("خطا در دریافت گفتگو");
    }

    const data = await response.json();

    currentConversationId = data.id;

    messages = (data.messages || []).map((message) => ({
      id: message.id,
      role: message.role === "assistant" ? "ai" : message.role,
      text: message.content,
    }));

    showPage("چت با هوش مصنوعی");
    renderMessages();
  } catch (error) {
    console.error("Load Conversation Error:", error);
    alert("دریافت گفتگو با مشکل مواجه شد.");
  }
}

async function deleteConversation(id) {
  const confirmed = confirm("آیا از حذف این گفتگو مطمئن هستید؟");

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/conversations/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "حذف گفتگو انجام نشد");
    }

    if (currentConversationId === id) {
      currentConversationId = null;
      messages = [];
      renderMessages();
    }

    await loadHistory();
  } catch (error) {
    console.error("Delete Error:", error);
    alert(error.message);
  }
}

// ارسال پیام

async function sendMessage() {
  const input = $("message-input");
  const text = input.value.trim();

  // جلوگیری از ارسال پیام خالی یا ارسال همزمان
  if (!text || isSending) return;

  const sendButton = $("send-button");

  isSending = true;
  sendButton.disabled = true;
  input.disabled = true;

  // نمایش پیام کاربر
  messages.push({
    id: Date.now(),
    role: "user",
    text: text,
  });

  input.value = "";

  // نمایش وضعیت انتظار
  messages.push({
    id: "typing",
    role: "ai",
    text: "در حال فکر کردن...",
    isTyping: true,
  });

  renderMessages();

  try {
    const body = {
      message: text,
      track: track,
      grade: grade,
    };

    if (currentConversationId !== null) {
      body.conversation_id = currentConversationId;
    }

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "خطا در دریافت پاسخ");
    }

    currentConversationId = data.conversation_id;

    // حذف نشانگر انتظار
    messages = messages.filter((m) => !m.isTyping);

    messages.push({
      id: Date.now() + 1,
      role: "ai",
      text: data.answer,
      tip: data.tip,
    });

    await loadHistory();
  } catch (error) {
    console.error("Chat Error:", error);

    messages = messages.filter((m) => !m.isTyping);

    messages.push({
      id: Date.now() + 1,
      role: "ai",
      text: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
      tip: error.message,
    });
  } finally {
    isSending = false;
    sendButton.disabled = false;
    input.disabled = false;

    renderMessages();
    input.focus();
  }
}

// گفتگوی جدید
function newChat() {
  messages = [];
  currentConversationId = null;

  activePage = "چت با هوش مصنوعی";

  showPage(activePage);
  closeMobileMenu();
  renderMessages();
}

// تغییر صفحه
function showPage(page) {
  activePage = page;

  $("workspace").hidden = page !== "چت با هوش مصنوعی";
  $("placeholder-page").hidden = page === "چت با هوش مصنوعی";

  $("placeholder-title").textContent = page;

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  closeMobileMenu();
}

// منوی موبایل
function closeMobileMenu() {
  $("sidebar").classList.remove("sidebar-open");
  $("scrim").style.display = "none";
}

function openMobileMenu() {
  $("sidebar").classList.add("sidebar-open");
  $("scrim").style.display = "block";
}

// تنظیمات پروفایل
function openProfileModal() {
  $("track-select").value = track;
  $("grade-select").value = grade;
  $("profile-modal").hidden = false;
}

function closeProfileModal() {
  $("profile-modal").hidden = true;
}

// رویدادهای دکمه‌ها
$("send-button").addEventListener("click", sendMessage);

$("message-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

$("new-chat").addEventListener("click", newChat);

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

$("back-to-chat").addEventListener("click", () => {
  showPage("چت با هوش مصنوعی");
});

$("notification").addEventListener("click", () => {
  $("notification-pop").hidden = !$("notification-pop").hidden;
});

$("attach-button").addEventListener("click", () => {
  $("file-input").click();
});

$("file-input").addEventListener("change", (event) => {
  const file = event.target.files?.[0];

  if (file) {
    $("message-input").value = `فایل انتخاب‌شده: ${file.name}`;
  }
});

$("edit-profile").addEventListener("click", openProfileModal);
$("cancel-edit").addEventListener("click", closeProfileModal);

$("profile-modal").addEventListener("click", (event) => {
  if (event.target === $("profile-modal")) {
    closeProfileModal();
  }
});

$("save-edit").addEventListener("click", () => {
  track = $("track-select").value;
  grade = $("grade-select").value;

  $("track-display").textContent = track;
  $("grade-display").textContent = grade;

  $("track-info").textContent = track;
  $("grade-info").textContent = grade;

  closeProfileModal();
});

$("open-menu").addEventListener("click", openMobileMenu);
$("close-menu").addEventListener("click", closeMobileMenu);
$("scrim").addEventListener("click", closeMobileMenu);

// شروع برنامه
renderMessages();
loadHistory();

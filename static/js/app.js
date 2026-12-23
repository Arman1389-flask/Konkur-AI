const initialMessages = [
  { id: 1, role: 'user', text: 'چرا آلکان‌ها ناقطبی هستند؟' },
  { id: 2, role: 'ai', text: 'آلکان‌ها به دلیل داشتن فقط پیوندهای C–C و C–H و نبود پیوندهای قطبیِ قابل‌توجه، معمولاً ناقطبی هستند. همچنین، اختلاف الکترونگاتیوی بین اتم‌های کربن و هیدروژن در آن‌ها بسیار کم است؛ بنابراین بار جزئی قابل‌توجهی تشکیل نمی‌شود.', tip: 'در کنکور، به این نکته توجه کنید که آلکان‌ها به دلیل ساختار متقارن و نبود گروه‌های عاملی قطبی، غیرقطبی هستند.' }
];
let messages = [...initialMessages];
let historyItems = ['چرا آلکان‌ها ناقطبی هستند؟'];
let track = 'ریاضی تجربی';
let grade = 'پایه یازدهم';
let activePage = 'چت با هوش مصنوعی';
const $ = (id) => document.getElementById(id);

function renderMessages() {
  const conversation = $('conversation');
  conversation.innerHTML = '';
  if (!messages.length) {
    conversation.innerHTML = '<div class="empty-chat"><div class="empty-icon"><i class="bi bi-chat-square-text" style="font-size:28px"></i></div><h2>گفت‌وگوی تازه شروع کنیم؟</h2><p>سؤالت رو در کادر پایین بنویس.</p></div>';
  } else {
    messages.forEach((message) => {
      const row = document.createElement('div');
      row.className = `message-row ${message.role}`;
      if (message.role === 'ai') row.innerHTML = '<div class="bot-avatar"><i class="bi bi-mortarboard" style="font-size:22px"></i></div>';
      else row.innerHTML = '<div class="user-avatar"><i class="bi bi-person" style="font-size:21px"></i></div>';
      const content = document.createElement('div');
      content.className = 'message-content';
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.append(document.createTextNode(message.text));
      if (message.tip) {
        const tip = document.createElement('div'); tip.className = 'tip-box';
        const strong = document.createElement('strong'); strong.textContent = '💡 نکته مهم برای کنکور:';
        const p = document.createElement('p'); p.textContent = message.tip;
        tip.append(strong, p); bubble.append(tip);
      }
      content.append(bubble);
      if (message.role === 'ai') {
        const actions = document.createElement('div'); actions.className = 'message-actions';
        [['bi-clipboard','کپی پاسخ', () => navigator.clipboard?.writeText(message.text)], ['bi-hand-thumbs-up','پسندیدم', () => {}], ['bi-hand-thumbs-down','نپسندیدم', () => {}], ['bi-bookmark','ذخیره', () => {}]].forEach(([icon,title,fn]) => {
          const button = document.createElement('button'); button.title = title; button.innerHTML = `<i class="bi ${icon}"></i>`; button.addEventListener('click', fn); actions.append(button);
        });
        content.append(actions);
      }
      row.append(content); conversation.append(row);
    });
  }
  conversation.scrollTop = conversation.scrollHeight;
  $('question-count').textContent = String(messages.filter(m => m.role === 'user').length + 2);
}

function renderHistory() {
  const list = $('history-list'); list.innerHTML = '';
  historyItems.slice(0,3).forEach(item => {
    const button = document.createElement('button'); button.textContent = item;
    button.addEventListener('click', () => showPage('چت با هوش مصنوعی'));
    list.append(button);
  });
}

async function sendMessage() {
  const input = $('message-input'); const text = input.value.trim();
  if (!text) return;
  messages.push({id: Date.now(), role:'user', text});
  historyItems = [text, ...historyItems].slice(0,6);
  input.value = ''; renderMessages(); renderHistory();
  try {
    const response = await fetch('/api/chat', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({message:text, track, grade})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'خطا در دریافت پاسخ');
    messages.push({id:Date.now()+1, role:'ai', text:data.answer, tip:data.tip});
  } catch (error) {
    messages.push({id:Date.now()+1, role:'ai', text:'ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.', tip:error.message});
  }
  renderMessages();
}

function newChat() { messages = []; activePage = 'چت با هوش مصنوعی'; showPage(activePage); closeMobileMenu(); renderMessages(); }
function showPage(page) {
  activePage = page;
  $('workspace').hidden = page !== 'چت با هوش مصنوعی';
  $('placeholder-page').hidden = page === 'چت با هوش مصنوعی';
  $('placeholder-title').textContent = page;
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === page));
  closeMobileMenu();
}
function closeMobileMenu() { $('sidebar').classList.remove('sidebar-open'); $('scrim').style.display = 'none'; }
function openMobileMenu() { $('sidebar').classList.add('sidebar-open'); $('scrim').style.display = 'block'; }
function openProfileModal() { $('track-select').value = track; $('grade-select').value = grade; $('profile-modal').hidden = false; }
function closeProfileModal() { $('profile-modal').hidden = true; }

$('send-button').addEventListener('click', sendMessage);
$('message-input').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } });
$('new-chat').addEventListener('click', newChat);
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
$('back-to-chat').addEventListener('click', () => showPage('چت با هوش مصنوعی'));
$('notification').addEventListener('click', () => { $('notification-pop').hidden = !$('notification-pop').hidden; });
$('attach-button').addEventListener('click', () => $('file-input').click());
$('file-input').addEventListener('change', event => { const file = event.target.files?.[0]; if (file) $('message-input').value = `فایل انتخاب‌شده: ${file.name}`; });
$('edit-profile').addEventListener('click', openProfileModal);
$('cancel-edit').addEventListener('click', closeProfileModal);
$('profile-modal').addEventListener('click', event => { if (event.target === $('profile-modal')) closeProfileModal(); });
$('save-edit').addEventListener('click', () => {
  track = $('track-select').value; grade = $('grade-select').value;
  $('track-display').textContent = track; $('grade-display').textContent = grade;
  $('track-info').textContent = track; $('grade-info').textContent = grade;
  closeProfileModal();
});
$('open-menu').addEventListener('click', openMobileMenu);
$('close-menu').addEventListener('click', closeMobileMenu);
$('scrim').addEventListener('click', closeMobileMenu);
renderMessages(); renderHistory();

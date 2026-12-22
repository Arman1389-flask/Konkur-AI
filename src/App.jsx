import { useState } from 'react'
import {
  GraduationCap, FlaskConical, Bell, MessageSquare, House, BookOpen,
  ClipboardList, Settings, Trophy, UserRound, ChevronDown, LogOut,
  Paperclip, Send, Copy, ThumbsUp, ThumbsDown, Bookmark, Pencil,
  CheckCircle2, ChartNoAxesColumnIncreasing, Menu, X, Sparkles
} from 'lucide-react'

const initialMessages = [
  { id: 1, role: 'user', text: 'چرا آلکان‌ها ناقطبی هستند؟' },
  { id: 2, role: 'ai', text: 'آلکان‌ها به دلیل داشتن فقط پیوندهای C–C و C–H و نبود پیوندهای قطبیِ قابل‌توجه، معمولاً ناقطبی هستند. همچنین، اختلاف الکترونگاتیوی بین اتم‌های کربن و هیدروژن در آن‌ها بسیار کم است؛ بنابراین بار جزئی قابل‌توجهی تشکیل نمی‌شود.', tip: 'در کنکور، به این نکته توجه کنید که آلکان‌ها به دلیل ساختار متقارن و نبود گروه‌های عاملی قطبی، غیرقطبی هستند.' }
]

function App() {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [track, setTrack] = useState('ریاضی تجربی')
  const [grade, setGrade] = useState('پایه یازدهم')
  const [editing, setEditing] = useState(false)
  const [draftTrack, setDraftTrack] = useState(track)
  const [draftGrade, setDraftGrade] = useState(grade)
  const [activeNav, setActiveNav] = useState('چت با هوش مصنوعی')
  const [history, setHistory] = useState(['چرا آلکان‌ها ناقطبی هستند؟'])
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState(false)

  const sendMessage = () => {
    const text = input.trim()
    if (!text) return
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text }])
    setHistory(prev => [text, ...prev].slice(0, 6))
    setInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        text: 'سؤال دریافت شد! در نسخه فعلی رابط کاربری، پاسخ هوشمند هنوز به بک‌اند متصل نشده است. در مرحله بعد موتور Konkur AI را به این بخش وصل می‌کنیم.',
        tip: 'پس از اتصال بک‌اند، پاسخ‌ها بر اساس منابع درسی و روش‌های متناسب با پایه و رشته شما تولید خواهند شد.'
      }])
    }, 450)
  }

  const newChat = () => {
    setMessages([])
    setActiveNav('چت با هوش مصنوعی')
    setMobileOpen(false)
  }

  const navItems = [
    { label: 'چت با هوش مصنوعی', icon: MessageSquare },
    { label: 'داشبورد', icon: House },
    { label: 'منابع و کتاب‌ها', icon: BookOpen },
    { label: 'آزمون‌های شبیه‌ساز', icon: ClipboardList },
    { label: 'تنظیمات', icon: Settings },
  ]

  const sidebar = (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><GraduationCap size={43} strokeWidth={1.8} /></div>
        <div><div className="brand-name">Konkur <span>AI</span></div><small>همراه هوشمند شما در مسیر کنکور</small></div>
        <button className="mobile-close icon-btn" onClick={() => setMobileOpen(false)}><X /></button>
      </div>
      <button className="new-chat" onClick={newChat}><MessageSquare size={20} /> گفت‌وگوی جدید</button>
      <nav className="nav-list">
        {navItems.map(({ label, icon: Icon }) => (
          <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); setMobileOpen(false) }}>
            <Icon size={22} /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="motivation">
        <Trophy size={32} />
        <p>با برنامه‌ریزی درست،<br />موفق می‌شید!</p>
        <GraduationCap className="motivation-cap" size={55} />
      </div>
      <div className="sidebar-bottom">
        <button className="profile"><span className="profile-avatar"><UserRound size={22} /></span><span>دانش‌آموز عزیز</span><ChevronDown size={17} /></button>
        <button className="logout"><LogOut size={19} /> خروج</button>
      </div>
    </aside>
  )

  return (
    <div className="app-shell">
      {sidebar}
      {mobileOpen && <button className="scrim" aria-label="بستن منو" onClick={() => setMobileOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-btn" onClick={() => setMobileOpen(true)}><Menu /></button>
          <button className="icon-btn notification" onClick={() => setNotice(v => !v)} title="اعلان‌ها"><Bell size={21} />{notice && <span className="notification-pop">اعلان جدیدی ندارید</span>}</button>
          <div className="topbar-spacer" />
          <div className="top-pill"><GraduationCap size={21} />{grade}</div>
          <div className="top-pill"><FlaskConical size={21} />{track}</div>
        </header>

        {activeNav !== 'چت با هوش مصنوعی' ? (
          <section className="placeholder-page">
            <div className="placeholder-icon"><Sparkles size={34} /></div>
            <h2>{activeNav}</h2>
            <p>این بخش در مرحله بعدی توسعه Konkur AI آماده می‌شود.</p>
            <button className="primary-btn" onClick={() => setActiveNav('چت با هوش مصنوعی')}>بازگشت به گفت‌وگو</button>
          </section>
        ) : (
          <div className="workspace">
            <section className="chat-column">
              <div className="welcome-banner">
                <div className="welcome-art"><div className="bot-face"><GraduationCap size={42} /><span>✦</span></div><div className="sparkle s1">✦</div><div className="sparkle s2">✧</div></div>
                <div className="welcome-copy">
                  <h1>سلام! من <span>Konkur AI</span> هستم</h1>
                  <p>👋 هر سؤالی درباره کنکور، درس‌ها و مباحث آموزشی داری؟</p>
                  <p>با خیال راحت بپرس، من جواب درست و بر اساس منابع کنکور بهت می‌دم.</p>
                </div>
              </div>

              <div className="conversation">
                {messages.length === 0 ? (
                  <div className="empty-chat"><div className="empty-icon"><MessageSquare size={28}/></div><h2>گفت‌وگوی تازه شروع کنیم؟</h2><p>سؤالت رو در کادر پایین بنویس.</p></div>
                ) : messages.map(message => (
                  <div className={`message-row ${message.role}`} key={message.id}>
                    {message.role === 'ai' && <div className="bot-avatar"><GraduationCap size={22}/></div>}
                    {message.role === 'user' && <div className="user-avatar"><UserRound size={21}/></div>}
                    <div className="message-content">
                      <div className="bubble">{message.text}
                        {message.tip && <div className="tip-box"><strong>💡 نکته مهم برای کنکور:</strong><p>{message.tip}</p></div>}
                      </div>
                      {message.role === 'ai' && <div className="message-actions">
                        <button title="کپی پاسخ" onClick={() => navigator.clipboard?.writeText(message.text)}><Copy size={17}/></button>
                        <button title="پسندیدم"><ThumbsUp size={17}/></button>
                        <button title="نپسندیدم"><ThumbsDown size={17}/></button>
                        <button title="ذخیره"><Bookmark size={17}/></button>
                      </div>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="composer">
                <button className="attach-btn" title="افزودن فایل" onClick={() => document.getElementById('file-input').click()}><Paperclip size={22}/></button>
                <input id="file-input" type="file" accept="image/*,.pdf" hidden onChange={e => e.target.files?.[0] && setInput(`فایل انتخاب‌شده: ${e.target.files[0].name}`)} />
                <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }} placeholder="سؤال خود را اینجا بنویسید..." rows={1} />
                <button className="send-btn" onClick={sendMessage} title="ارسال سؤال"><Send size={22}/></button>
              </div>
              <div className="composer-hint">Konkur AI ممکن است اشتباه کند؛ پاسخ‌ها را با منابع درسی بررسی کنید.</div>
            </section>

            <aside className="info-column">
              <section className="info-card profile-card">
                <h3><UserRound size={22}/> مشخصات شما</h3>
                <div className="info-line"><span>رشته:</span><strong>{track}</strong></div>
                <div className="info-line"><span>پایه:</span><strong>{grade}</strong></div>
                <button className="edit-btn" onClick={() => { setDraftTrack(track); setDraftGrade(grade); setEditing(true) }}><Pencil size={16}/> ویرایش مشخصات</button>
              </section>
              <section className="info-card sources-card">
                <h3><BookOpen size={22}/> منابع معتبر</h3>
                {['کتاب درسی', 'کتاب تست کنکور', 'آزمون‌های سال‌های گذشته'].map(item => <div className="source-line" key={item}><span>{item}</span><CheckCircle2 size={16}/></div>)}
              </section>
              <section className="info-card stats-card">
                <h3><ChartNoAxesColumnIncreasing size={23}/> آمار کلی</h3>
                <div className="stat-line"><span>تعداد سؤالات امروز</span><strong>{messages.filter(m => m.role === 'user').length + 2}</strong></div>
                <div className="stat-line"><span>میانگین پاسخ‌ها</span><strong>—</strong></div>
                <div className="stat-line"><span>میزان پیشرفت</span><strong>—</strong></div>
                <div className="progress-track"><span /></div>
              </section>
              <section className="info-card history-card">
                <h3><MessageSquare size={20}/> گفت‌وگوهای اخیر</h3>
                {history.slice(0, 3).map((item, i) => <button key={`${item}-${i}`} onClick={() => setActiveNav('چت با هوش مصنوعی')}>{item}</button>)}
              </section>
            </aside>
          </div>
        )}
      </main>

      {editing && <div className="modal-backdrop" onClick={() => setEditing(false)}><div className="modal" onClick={e => e.stopPropagation()}>
        <h2>ویرایش مشخصات آموزشی</h2>
        <label>رشته تحصیلی<select value={draftTrack} onChange={e => setDraftTrack(e.target.value)}><option>ریاضی تجربی</option><option>ریاضی فیزیک</option><option>علوم تجربی</option></select></label>
        <label>پایه تحصیلی<select value={draftGrade} onChange={e => setDraftGrade(e.target.value)}><option>پایه دهم</option><option>پایه یازدهم</option><option>پایه دوازدهم</option></select></label>
        <div className="modal-actions"><button className="cancel-btn" onClick={() => setEditing(false)}>انصراف</button><button className="primary-btn" onClick={() => { setTrack(draftTrack); setGrade(draftGrade); setEditing(false) }}>ذخیره تغییرات</button></div>
      </div></div>}
    </div>
  )
}

export default App
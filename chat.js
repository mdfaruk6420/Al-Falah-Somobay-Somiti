(function() {
  // ====== আপনার GitHub রিপোজিটরি তথ্য ======
  const FC_GITHUB_CONFIG = {
    owner: 'mdfaruk6420',
    repo: 'Al-Falah-Somobay-Somiti',
    token: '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',
    branch: 'main',
    path: 'data/chats.json'
  };

  let fcChatData = { admin: [], group: [] };
  let fcFileSha = null;
  let fcMediaRecorder = null;
  let fcAudioChunks = [];
  let fcRecordingType = null;

  // CSS এবং HTML অটোমেটিক পেজে যুক্ত করা
  function initFloatingChat() {
    if (document.getElementById('fc-chat-root')) return;

    const style = document.createElement('style');
    style.innerHTML = `
      .floating-chat-wrapper {
        position: fixed;
        bottom: 24px;
        right: 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        z-index: 9999;
        font-family: 'Hind Siliguri', sans-serif;
      }
      .fc-btn {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
        transition: transform 0.25s ease, box-shadow 0.25s ease;
        position: relative;
      }
      .fc-btn:hover { transform: translateY(-3px) scale(1.05); }
      .fc-btn-admin { background: linear-gradient(135deg, #0f766e, #10b981); }
      .fc-btn-group { background: linear-gradient(135deg, #2563eb, #6366f1); }
      .fc-btn::before {
        content: attr(data-tooltip);
        position: absolute;
        right: 64px;
        background: #1e293b;
        color: #fff;
        padding: 5px 12px;
        border-radius: 8px;
        font-size: 13px;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transform: translateX(8px);
        transition: all 0.2s ease;
      }
      .fc-btn:hover::before { opacity: 1; transform: translateX(0); }
      .fc-chat-box {
        position: fixed;
        bottom: 88px;
        right: 20px;
        width: 350px;
        max-width: calc(100vw - 24px);
        height: 490px;
        max-height: 78vh;
        background: #ffffff;
        border-radius: 16px;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
        display: none;
        flex-direction: column;
        overflow: hidden;
        z-index: 10000;
        border: 1px solid rgba(0,0,0,0.08);
        font-family: 'Hind Siliguri', sans-serif;
      }
      .fc-chat-box.active { display: flex; animation: fcSlideUp 0.25s ease-out; }
      @keyframes fcSlideUp {
        from { opacity: 0; transform: translateY(20px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .fc-header {
        padding: 12px 14px;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .fc-header-admin { background: linear-gradient(135deg, #0f766e, #10b981); }
      .fc-header-group { background: linear-gradient(135deg, #2563eb, #6366f1); }
      .fc-header h4 { margin: 0; font-size: 15px; font-weight: 600; color: #fff; }
      .fc-header small { font-size: 11px; opacity: 0.9; color: #fff; }
      .fc-header-actions { display: flex; gap: 6px; align-items: center; }
      .fc-icon-btn {
        background: rgba(255,255,255,0.2);
        border: none;
        color: #fff;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .fc-messages {
        flex: 1;
        padding: 12px;
        overflow-y: auto;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .fc-msg {
        max-width: 82%;
        padding: 8px 12px;
        border-radius: 12px;
        font-size: 13.5px;
        line-height: 1.4;
        word-wrap: break-word;
      }
      .fc-msg.self { align-self: flex-end; background: #0f766e; color: #fff; border-bottom-right-radius: 2px; }
      .fc-msg.group-self { align-self: flex-end; background: #2563eb; color: #fff; border-bottom-right-radius: 2px; }
      .fc-msg.other { align-self: flex-start; background: #e2e8f0; color: #1e293b; border-bottom-left-radius: 2px; }
      .fc-msg img {
        max-width: 100%;
        border-radius: 8px;
        margin-top: 4px;
        cursor: pointer;
        display: block;
      }
      .fc-msg audio {
        max-width: 210px;
        height: 34px;
        margin-top: 4px;
        display: block;
      }
      .fc-msg-meta { font-size: 10px; opacity: 0.78; margin-top: 4px; display: block; }
      .fc-status-bar {
        font-size: 11px;
        text-align: center;
        padding: 3px;
        background: #f1f5f9;
        color: #475569;
        border-top: 1px solid #e2e8f0;
      }
      .fc-input-area {
        padding: 8px;
        background: #fff;
        border-top: 1px solid #e2e8f0;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .fc-input-area input[type="text"] {
        flex: 1;
        border: 1px solid #cbd5e1;
        border-radius: 20px;
        padding: 8px 12px;
        font-size: 13px;
        outline: none;
        font-family: inherit;
        min-width: 0;
        color: #1e293b;
        background: #fff;
      }
      .fc-tool-btn {
        border: none;
        background: #f1f5f9;
        color: #334155;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        flex-shrink: 0;
      }
      .fc-tool-btn.recording {
        background: #ef4444;
        color: #fff;
        animation: fcPulse 1s infinite;
      }
      @keyframes fcPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.12); }
      }
      .fc-send-btn {
        border: none;
        border-radius: 50%;
        width: 36px;
        height: 36px;
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'fc-chat-root';
    root.innerHTML = `
      <div class="floating-chat-wrapper">
        <button class="fc-btn fc-btn-group" data-tooltip="সকলের সাথে আড্ডা দিন" onclick="window.toggleChatBox('group')">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </button>
        <button class="fc-btn fc-btn-admin" data-tooltip="সুপার এডমিনের সাথে কথা বলুন" onclick="window.toggleChatBox('admin')">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      </div>

      <div id="fcBoxAdmin" class="fc-chat-box">
        <div class="fc-header fc-header-admin">
          <div>
            <h4>সুপার এডমিনের সাথে কথা</h4>
            <small>প্রাইভেট চ্যাট (GitHub Sync)</small>
          </div>
          <div class="fc-header-actions">
            <button class="fc-icon-btn" title="সিঙ্ক করুন" onclick="window.syncChatsFromGitHub(true)">↻</button>
            <button class="fc-icon-btn" onclick="window.toggleChatBox('admin')">×</button>
          </div>
        </div>
        <div id="fcMessagesAdmin" class="fc-messages"></div>
        <div id="fcStatusAdmin" class="fc-status-bar">রেডি</div>
        <div class="fc-input-area">
          <input type="file" id="fcImgAdmin" accept="image/*" style="display:none" onchange="window.handleFcImageUpload(event, 'admin')">
          <button class="fc-tool-btn" title="ছবি যুক্ত করুন" onclick="document.getElementById('fcImgAdmin').click()">📷</button>
          <button class="fc-tool-btn" id="fcVoiceBtnAdmin" title="ভয়েস রেকর্ড করুন" onclick="window.toggleFcVoice('admin')">🎤</button>
          <input type="text" id="fcInputAdmin" placeholder="মেসেজ লিখুন..." onkeypress="if(event.key==='Enter') window.sendFcText('admin')">
          <button class="fc-send-btn" style="background:#0f766e;" onclick="window.sendFcText('admin')">➤</button>
        </div>
      </div>

      <div id="fcBoxGroup" class="fc-chat-box">
        <div class="fc-header fc-header-group">
          <div>
            <h4>সকলের সাথে আড্ডা দিন</h4>
            <small>গ্রুপ চ্যাট (GitHub Sync)</small>
          </div>
          <div class="fc-header-actions">
            <button class="fc-icon-btn" title="সিঙ্ক করুন" onclick="window.syncChatsFromGitHub(true)">↻</button>
            <button class="fc-icon-btn" onclick="window.toggleChatBox('group')">×</button>
          </div>
        </div>
        <div id="fcMessagesGroup" class="fc-messages"></div>
        <div id="fcStatusGroup" class="fc-status-bar">রেডি</div>
        <div class="fc-input-area">
          <input type="file" id="fcImgGroup" accept="image/*" style="display:none" onchange="window.handleFcImageUpload(event, 'group')">
          <button class="fc-tool-btn" title="ছবি যুক্ত করুন" onclick="document.getElementById('fcImgGroup').click()">📷</button>
          <button class="fc-tool-btn" id="fcVoiceBtnGroup" title="ভয়েস রেকর্ড করুন" onclick="window.toggleFcVoice('group')">🎤</button>
          <input type="text" id="fcInputGroup" placeholder="সবার সাথে আড্ডা দিন..." onkeypress="if(event.key==='Enter') window.sendFcText('group')">
          <button class="fc-send-btn" style="background:#2563eb;" onclick="window.sendFcText('group')">➤</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    window.syncChatsFromGitHub(false);
    setInterval(() => { if (isGitHubConfigured()) window.syncChatsFromGitHub(false); }, 30000);
  }

  function setFcStatus(type, text) {
    const el = document.getElementById(type === 'admin' ? 'fcStatusAdmin' : 'fcStatusGroup');
    if (el) el.innerText = text;
  }

  function isGitHubConfigured() {
    return FC_GITHUB_CONFIG.token && FC_GITHUB_CONFIG.token.trim().length > 10;
  }

  window.toggleChatBox = function(type) {
    const adminBox = document.getElementById('fcBoxAdmin');
    const groupBox = document.getElementById('fcBoxGroup');
    if (type === 'admin') {
      groupBox.classList.remove('active');
      adminBox.classList.toggle('active');
      if (adminBox.classList.contains('active')) {
        renderFcMessages('admin');
        window.syncChatsFromGitHub(false);
      }
    } else {
      adminBox.classList.remove('active');
      groupBox.classList.toggle('active');
      if (groupBox.classList.contains('active')) {
        renderFcMessages('group');
        window.syncChatsFromGitHub(false);
      }
    }
  };

  window.syncChatsFromGitHub = async function(showMsg = false) {
    const local = localStorage.getItem('fc_all_chats_v2');
    if (local) fcChatData = JSON.parse(local);
    renderFcMessages('admin');
    renderFcMessages('group');

    if (!isGitHubConfigured()) return;
    if (showMsg) { setFcStatus('admin', 'সিঙ্ক হচ্ছে...'); setFcStatus('group', 'সিঙ্ক হচ্ছে...'); }

    const url = `https://api.github.com/repos/${FC_GITHUB_CONFIG.owner}/${FC_GITHUB_CONFIG.repo}/contents/${FC_GITHUB_CONFIG.path}?ref=${FC_GITHUB_CONFIG.branch}&t=${Date.now()}`;
    try {
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${FC_GITHUB_CONFIG.token}` }
      });
      if (res.status === 404) {
        fcFileSha = null;
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      fcFileSha = data.sha;
      const decoded = decodeURIComponent(escape(atob(data.content.replace(/\n/g, ''))));
      fcChatData = JSON.parse(decoded);
      localStorage.setItem('fc_all_chats_v2', JSON.stringify(fcChatData));
      renderFcMessages('admin');
      renderFcMessages('group');
      setFcStatus('admin', 'সিঙ্ক সম্পন্ন ✓');
      setFcStatus('group', 'সিঙ্ক সম্পন্ন ✓');
    } catch (e) {
      setFcStatus('admin', 'অফলাইন মোড (লোকাল)');
      setFcStatus('group', 'অফলাইন মোড (লোকাল)');
    }
  };

  async function pushChatsToGitHub(type) {
    localStorage.setItem('fc_all_chats_v2', JSON.stringify(fcChatData));
    renderFcMessages(type);

    if (!isGitHubConfigured()) {
      setFcStatus(type, 'লোকালে সেভ হয়েছে');
      return;
    }

    setFcStatus(type, 'GitHub-এ সেভ হচ্ছে...');
    const url = `https://api.github.com/repos/${FC_GITHUB_CONFIG.owner}/${FC_GITHUB_CONFIG.repo}/contents/${FC_GITHUB_CONFIG.path}`;

    try {
      const checkRes = await fetch(`${url}?ref=${FC_GITHUB_CONFIG.branch}&t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${FC_GITHUB_CONFIG.token}` }
      });
      if (checkRes.ok) {
        const checkData = await checkRes.json();
        fcFileSha = checkData.sha;
      }

      const contentStr = JSON.stringify(fcChatData, null, 2);
      const base64Content = btoa(unescape(encodeURIComponent(contentStr)));

      const body = {
        message: `Chat update (${type}) - ${new Date().toISOString()}`,
        content: base64Content,
        branch: FC_GITHUB_CONFIG.branch
      };
      if (fcFileSha) body.sha = fcFileSha;

      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${FC_GITHUB_CONFIG.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) throw new Error('HTTP ' + res.status);
      const result = await res.json();
      fcFileSha = result.content.sha;
      setFcStatus(type, 'GitHub-এ অটো-সেভ সম্পন্ন ✓');
    } catch (e) {
      setFcStatus(type, 'সেভ এরর: ' + e.message);
    }
  }

  function renderFcMessages(type) {
    const container = document.getElementById(type === 'admin' ? 'fcMessagesAdmin' : 'fcMessagesGroup');
    if (!container) return;
    const msgs = fcChatData[type] || [];
    container.innerHTML = '';

    if (msgs.length === 0) {
      container.innerHTML = `<div style="text-align:center;color:#94a3b8;font-size:12.5px;margin-top:20px;">
        ${type === 'admin' ? 'সুপার এডমিনকে যেকোনো টেক্সট, ছবি বা ভয়েস পাঠান।' : 'এখানে এখনো কোনো মেসেজ নেই। কথা বলা শুরু করুন!'}
      </div>`;
      return;
    }

    msgs.forEach(m => {
      const div = document.createElement('div');
      div.className = `fc-msg ${m.sender === 'me' ? (type === 'admin' ? 'self' : 'group-self') : 'other'}`;

      let bodyHtml = '';
      if (m.msgType === 'text') bodyHtml = m.text;
      else if (m.msgType === 'image') bodyHtml = `<img src="${m.media}" onclick="window.open('${m.media}','_blank')" />`;
      else if (m.msgType === 'voice') bodyHtml = `<audio controls src="${m.media}"></audio>`;

      div.innerHTML = `${bodyHtml}<span class="fc-msg-meta">${m.name || 'আপনি'} • ${m.time}</span>`;
      container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
  }

  window.sendFcText = function(type) {
    const input = document.getElementById(type === 'admin' ? 'fcInputAdmin' : 'fcInputGroup');
    const text = input.value.trim();
    if (!text) return;

    fcChatData[type].push({
      sender: 'me',
      name: 'আপনি',
      msgType: 'text',
      text: text,
      time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    });
    input.value = '';
    pushChatsToGitHub(type);
  };

  window.handleFcImageUpload = function(event, type) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const maxW = 550;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.65);

        fcChatData[type].push({
          sender: 'me',
          name: 'আপনি',
          msgType: 'image',
          media: compressedBase64,
          time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
        });
        pushChatsToGitHub(type);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  window.toggleFcVoice = async function(type) {
    const btn = document.getElementById(type === 'admin' ? 'fcVoiceBtnAdmin' : 'fcVoiceBtnGroup');

    if (fcMediaRecorder && fcMediaRecorder.state === 'recording') {
      fcMediaRecorder.stop();
      btn.classList.remove('recording');
      btn.innerText = '🎤';
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      fcAudioChunks = [];
      fcRecordingType = type;
      fcMediaRecorder = new MediaRecorder(stream);

      fcMediaRecorder.ondataavailable = e => { if (e.data.size > 0) fcAudioChunks.push(e.data); };
      fcMediaRecorder.onstop = () => {
        const blob = new Blob(fcAudioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          fcChatData[fcRecordingType].push({
            sender: 'me',
            name: 'আপনি',
            msgType: 'voice',
            media: reader.result,
            time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
          });
          pushChatsToGitHub(fcRecordingType);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };

      fcMediaRecorder.start();
      btn.classList.add('recording');
      btn.innerText = '⏹';
      setFcStatus(type, 'রেকর্ড হচ্ছে... শেষ করতে ⏹ চাপুন');
    } catch (err) {
      alert('মাইক্রোফোন পারমিশন পাওয়া যায়নি!');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFloatingChat);
  } else {
    initFloatingChat();
  }
})();

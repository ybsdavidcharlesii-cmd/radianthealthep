// Website chat assistant widget. Talks to /api/chat. Stays hidden unless the API reports it is enabled.
(function () {
  var API = '/api/chat';
  var PHONE = '609-766-4345';
  var history = [];
  var busy = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  // Turn phone numbers into tap-to-call links without ever using innerHTML.
  function fill(node, text) {
    var re = /(\d{3}-\d{3}-\d{4}|\b911\b|\b988\b)/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      node.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = document.createElement('a');
      a.href = 'tel:' + m[0].replace(/-/g, '');
      a.textContent = m[0];
      node.appendChild(a);
      last = m.index + m[0].length;
    }
    node.appendChild(document.createTextNode(text.slice(last)));
  }

  function init() {
    var launcher = el('button', 'rhw-chat-launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Open chat assistant');
    launcher.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span class="rhw-label">Questions? Chat with us</span>';

    var panel = el('section', 'rhw-chat-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat assistant');

    var head = el('div', 'rhw-chat-head');
    var titles = el('div');
    titles.appendChild(el('h2', '', 'Radiant Health Assistant'));
    titles.appendChild(el('p', '', 'AI assistant. It can share practice info but cannot give medical advice. Please don\u2019t share personal health details here.'));
    var close = el('button', 'rhw-chat-close', '\u00d7');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close chat');
    head.appendChild(titles);
    head.appendChild(close);

    var emergency = el('div', 'rhw-chat-emergency');
    emergency.appendChild(document.createTextNode('Emergency? Call 911. For a mental health crisis, call or text 988.'));

    var log = el('div', 'rhw-chat-log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');

    var chips = el('div', 'rhw-chat-chips');
    ['Are you accepting new patients?', 'What insurance do you take?', 'What services do you offer?', 'Tell me about mobile care'].forEach(function (q) {
      var b = el('button', '', q);
      b.type = 'button';
      b.addEventListener('click', function () { send(q); });
      chips.appendChild(b);
    });

    var form = el('form', 'rhw-chat-form');
    var input = el('input', 'rhw-chat-input');
    input.type = 'text';
    input.maxLength = 1000;
    input.placeholder = 'Type your question\u2026';
    input.setAttribute('aria-label', 'Your message');
    input.autocomplete = 'off';
    var sendBtn = el('button', 'rhw-chat-send', 'Send');
    sendBtn.type = 'submit';
    form.appendChild(input);
    form.appendChild(sendBtn);

    [head, emergency, log, chips, form].forEach(function (n) { panel.appendChild(n); });
    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    function add(role, text) {
      var m = el('div', 'rhw-msg ' + role);
      fill(m, text);
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
      return m;
    }

    function openPanel() {
      panel.classList.add('open');
      launcher.style.display = 'none';
      if (!log.children.length) {
        add('bot', 'Hi! I\u2019m the Radiant Health and Wellness assistant. I can help with our services, insurance, and scheduling. For medical advice, please call us at ' + PHONE + '.');
      }
      input.focus();
    }
    function closePanel() {
      panel.classList.remove('open');
      launcher.style.display = '';
      launcher.focus();
    }
    launcher.addEventListener('click', openPanel);
    close.addEventListener('click', closePanel);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

    function send(text) {
      text = (text || '').trim();
      if (!text || busy) return;
      busy = true;
      sendBtn.disabled = true;
      chips.style.display = 'none';
      add('user', text);
      history.push({ role: 'user', content: text });
      input.value = '';

      var typing = el('div', 'rhw-msg bot typing');
      typing.setAttribute('aria-label', 'Assistant is typing');
      typing.innerHTML = '<span>\u2022</span><span>\u2022</span><span>\u2022</span>';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;

      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) {
          var reply = d.reply || 'Sorry, something went wrong. Please call us at ' + PHONE + '.';
          typing.remove();
          add('bot', reply);
          history.push({ role: 'assistant', content: reply });
        })
        .catch(function () {
          typing.remove();
          add('bot', 'Sorry, I can\u2019t connect right now. Please call us at ' + PHONE + '.');
          history.pop();
        })
        .then(function () {
          busy = false;
          sendBtn.disabled = false;
          input.focus();
        });
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
    launcher.classList.add('ready');
  }

  // Only show the widget if the server says chat is configured.
  fetch(API, { method: 'GET' })
    .then(function (r) { return r.ok ? r.json() : { enabled: false }; })
    .then(function (d) {
      if (!d || !d.enabled) return;
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
      else init();
    })
    .catch(function () { /* no API (e.g. opened as a local file): stay hidden */ });
})();

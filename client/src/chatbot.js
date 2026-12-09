const KNOWLEDGE_BASE = [
  {
    keys: ['explore', 'product', 'collection', 'keychain', 'charm', 'bookmark', 'what do you sell', 'items', 'catalog'],
    answer:
      'We craft 11 handmade resin pieces for kids & gifting: Custom Initial Keychains ("L", "A"), Blush Heart, Custom Name Tags ("Mira"), Blossom & Cherry Medallions, Sage Leaf Hexagon, Hydrangea Teardrop, and Storybook / Daisy / Gold-Flake Bookmarks!',
    cta: { label: 'View Collection', action: 'shop' },
  },
  {
    keys: ['custom', 'design', 'initial', 'name', 'letter', 'personal', 'party', 'birthday', 'bulk'],
    answer:
      'Yes! You can customize any letter A–Z, a kid’s name (like "Mira"), pastel color, pressed petals, or gold flakes. We also make 3-Pack Gift Boxes and Birthday Party Favor sets.',
    cta: { label: 'Open Custom Inquiry', action: 'inquiry' },
  },
  {
    keys: ['order', 'how do orders', 'buy', 'purchase', 'inquiry', 'confirm', 'cancel', 'price', 'cost'],
    answer:
      'Click "Ask Inquiry" on any product (or your 3-Pack Gift Box), enter your mobile number & email, and choose either "Ask Inquiry" for a quote or "Confirm Order" with your delivery address. You can also view or cancel orders anytime in the top "Orders" drawer.',
    cta: { label: 'Ask Inquiry Now', action: 'inquiry' },
  },
  {
    keys: ['delivery', 'shipping', 'ship', 'address', 'time', 'days', 'when', 'arrive'],
    answer:
      'Every resin charm is poured, cured, and hand-finished to order (usually 3–5 business days before dispatch). Select "Confirm Order" in the Inquiry form to enter your delivery address, city, and pincode.',
    cta: { label: 'Confirm an Order', action: 'confirm' },
  },
  {
    keys: ['safe', 'kid', 'kids', 'child', 'material', 'resin', 'quality', 'strong', 'backpack'],
    answer:
      '100% kid-friendly! Once UV-cured, our resin is solid, BPA-free, non-toxic, and hand-sanded smooth with no sharp edges—fitted with sturdy gold-plated jump rings for daily school backpacks.',
  },
  {
    keys: ['team', 'contact', 'speak', 'phone', 'call', 'whatsapp', 'email', 'number', 'support', 'help'],
    answer:
      'You can reach The Little Pour studio directly at 9016289684 (Call / WhatsApp) or email info@thelittlepour.in. Or send us an inquiry right here!',
    cta: { label: 'Send Inquiry', action: 'inquiry' },
  },
];

function findAnswer(query) {
  const q = query.toLowerCase();
  for (const item of KNOWLEDGE_BASE) {
    if (item.keys.some((k) => q.includes(k))) {
      return item;
    }
  }
  return {
    answer:
      'Thanks for asking! We handcraft custom kids resin keychains, name tags, and floral bookmarks. Tap "Open Inquiry" to ask about a specific piece or call/WhatsApp us at 9016289684 (info@thelittlepour.in).',
    cta: { label: 'Open Inquiry', action: 'inquiry' },
  };
}

export function initChatbot({ audio, onOpenInquiry, onScrollTo }) {
  const toggleBtn = document.getElementById('chatbot-toggle');
  const panel = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('chatbot-close');
  const messagesEl = document.getElementById('chatbot-messages');
  const quickReplies = document.getElementById('chatbot-quick-replies');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');

  function setOpen(open) {
    panel.hidden = !open;
    panel.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    audio.playPop(open ? 440 : 300, 0.06);
    if (open) {
      setTimeout(() => input.focus(), 120);
    }
  }

  function appendMessage(text, who, cta = null) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble is-${who}`;
    bubble.textContent = text;

    if (cta) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-cta-btn';
      btn.textContent = cta.label;
      btn.addEventListener('click', () => {
        if (cta.action === 'inquiry') {
          setOpen(false);
          onOpenInquiry?.({ mode: 'inquiry' });
        } else if (cta.action === 'confirm') {
          setOpen(false);
          onOpenInquiry?.({ mode: 'confirm' });
        } else if (cta.action === 'shop') {
          setOpen(false);
          onScrollTo?.('#shop');
        }
      });
      bubble.appendChild(document.createElement('br'));
      bubble.appendChild(btn);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function handleQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    appendMessage(trimmed, 'user');
    audio.playPop(380, 0.05);

    const match = findAnswer(trimmed);
    setTimeout(() => {
      appendMessage(match.answer, 'bot', match.cta || null);
      audio.playPop(500, 0.06);
    }, 240);
  }

  toggleBtn.addEventListener('click', () => {
    setOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => setOpen(false));

  quickReplies.addEventListener('click', (e) => {
    const btn = e.target.closest('.quick-pill');
    if (!btn) return;
    handleQuestion(btn.dataset.q || btn.textContent);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    if (!q.trim()) return;
    input.value = '';
    handleQuestion(q);
  });
}

const KNOWLEDGE_BASE = [
  {
    keys: ['explore', 'product', 'collection', 'catalog', 'what do you sell', 'items'],
    intro: 'We make four kinds of pieces:',
    bullets: [
      { label: 'Resin keychains', action: 'scroll', target: '#shop' },
      { label: 'Resin pendants', action: 'scroll', target: '#shop' },
      { label: 'Resin bookmarks', action: 'scroll', target: '#shop' },
      { label: 'Custom creations', action: 'ask', query: 'Request a custom design' },
    ],
    outro: 'What are you looking for? You can type something like “initial keychain” or “floral bookmark”.',
    followUps: ['Keychains', 'Pendants', 'Bookmarks', 'Gift ideas'],
  },
  {
    keys: ['keychain', 'initial', 'heart', 'mira', 'name tag', 'backpack'],
    intro: 'Our kids & gift resin keychains include:',
    bullets: [
      { label: 'Initial "L" & "A" Blush Charms', action: 'inquiry', product: 'INITIAL "L" CHARM' },
      { label: 'Blush Heart Keychain', action: 'inquiry', product: 'BLUSH HEART' },
      { label: 'Custom Name "Mira" Tag', action: 'inquiry', product: 'CUSTOM NAME "MIRA"' },
    ],
    outro: 'Tap any piece above to send an inquiry, or tell me which letter or name you’d like!',
    followUps: ['Request a custom design', 'How do orders work?', 'Gift ideas'],
  },
  {
    keys: ['pendant', 'medallion', 'teardrop', 'hydrangea', 'blossom', 'sage', 'coaster'],
    intro: 'Our floral medallions & pendants:',
    bullets: [
      { label: 'Blossom Medallion', action: 'inquiry', product: 'BLOSSOM MEDALLION' },
      { label: 'Hydrangea Teardrop', action: 'inquiry', product: 'HYDRANGEA TEARDROP' },
      { label: 'Sage Leaf Hexagon', action: 'inquiry', product: 'SAGE LEAF HEXAGON' },
      { label: 'Cherry Blossom Round', action: 'inquiry', product: 'CHERRY BLOSSOM' },
    ],
    outro: 'Each piece seals real pressed blooms and gold flakes in glass-clear resin.',
    followUps: ['Bookmarks', 'Request a custom design', 'How do orders work?'],
  },
  {
    keys: ['bookmark', 'daisy', 'storybook', 'gold flake', 'book'],
    intro: 'Our handcrafted resin bookmarks:',
    bullets: [
      { label: 'Storybook Bookmark (Kids)', action: 'inquiry', product: 'STORYBOOK BOOKMARK' },
      { label: 'Daisy Meadow Bookmark', action: 'inquiry', product: 'DAISY MEADOW BOOKMARK' },
      { label: 'Gold Flake "A" Bookmark', action: 'inquiry', product: 'GOLD FLAKE "A" BOOKMARK' },
    ],
    outro: 'Tap any bookmark to inquire or customize with your child’s initial.',
    followUps: ['Keychains', 'Gift ideas', 'How do orders work?'],
  },
  {
    keys: ['gift', 'box', '3-pack', 'party', 'birthday', 'favor'],
    intro: 'Popular gift & party options:',
    bullets: [
      { label: '3-Pack Custom Gift Box', action: 'inquiry', product: '3-Pack Custom Gift Box' },
      { label: 'Birthday Party Favor Set (Bulk)', action: 'inquiry', product: 'Birthday Party Favor Set' },
      { label: 'Browse Pick-a-Charm Wall', action: 'scroll', target: '#shop' },
    ],
    outro: 'You can mix & match any 3 charms in our Build-a-Box section or request a bulk party quote.',
    followUps: ['How do orders work?', 'Ask about delivery', 'Speak to our team'],
  },
  {
    keys: ['custom', 'design', 'letter', 'personal', 'color'],
    intro: 'How custom creations work:',
    bullets: [
      { label: 'Pick any initial A–Z or full name', action: 'inquiry', product: 'CUSTOM NAME "MIRA"' },
      { label: 'Choose pastel blush, sage, sky, or cream', action: 'scroll', target: '#shop' },
      { label: 'Add pressed petals or 24k gold flakes', action: 'inquiry', product: 'GOLD FLAKE "A" BOOKMARK' },
    ],
    outro: 'Tap a link above to open the inquiry form with your custom note.',
    followUps: ['How do orders work?', 'Ask about delivery', 'Explore products'],
  },
  {
    keys: ['order', 'how do orders', 'buy', 'purchase', 'inquiry', 'confirm', 'cancel', 'price', 'cost'],
    intro: 'Ordering is simple and inquiry-first:',
    bullets: [
      { label: 'Open Ask Inquiry Form', action: 'inquiry' },
      { label: 'Choose "Ask Inquiry" for a quote', action: 'inquiry' },
      { label: 'Choose "Confirm Order" with delivery address', action: 'confirm' },
    ],
    outro: 'You can view or cancel any submitted request anytime in the top "Orders" drawer.',
    followUps: ['Ask about delivery', 'Explore products', 'Speak to our team'],
  },
  {
    keys: ['delivery', 'shipping', 'ship', 'address', 'time', 'days', 'when', 'arrive'],
    intro: 'Delivery & crafting timeline:',
    bullets: [
      { label: 'Hand-poured & UV-cured in 3–5 days', action: 'scroll', target: '#inside' },
      { label: 'Confirm Order with your address', action: 'confirm' },
    ],
    outro: 'Once confirmed, our studio shares dispatch details via phone or email.',
    followUps: ['How do orders work?', 'Speak to our team', 'Explore products'],
  },
  {
    keys: ['safe', 'kid', 'kids', 'child', 'material', 'resin', 'quality', 'strong'],
    intro: 'Made safe for kids:',
    bullets: [
      { label: 'BPA-free, non-toxic UV-cured resin', action: 'scroll', target: '#inside' },
      { label: 'Smooth hand-sanded edges & gold clasps', action: 'scroll', target: '#range' },
    ],
    outro: 'Built to clip securely onto school backpacks, lunchboxes, and pencil pouches.',
    followUps: ['Keychains', 'Gift ideas', 'How do orders work?'],
  },
  {
    keys: ['team', 'contact', 'speak', 'phone', 'call', 'whatsapp', 'email', 'number', 'support', 'help'],
    intro: 'Reach The Little Pour studio directly:',
    bullets: [
      { label: 'Call / WhatsApp: 9016289684', action: 'href', href: 'tel:9016289684' },
      { label: 'Email: info@thelittlepour.in', action: 'href', href: 'mailto:info@thelittlepour.in' },
      { label: 'Send an online inquiry', action: 'inquiry' },
    ],
    outro: 'We’re happy to help with custom kids orders and birthday party sets!',
    followUps: ['Explore products', 'Request a custom design', 'How do orders work?'],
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
    intro: 'Here are quick ways I can help:',
    bullets: [
      { label: 'Explore our resin pieces', action: 'ask', query: 'Explore products' },
      { label: 'Request a custom design', action: 'ask', query: 'Request a custom design' },
      { label: 'Open Inquiry / Order form', action: 'inquiry' },
    ],
    outro: 'You can also call or WhatsApp 9016289684 (info@thelittlepour.in).',
    followUps: ['Keychains', 'Pendants', 'Bookmarks', 'Gift ideas'],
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

  function renderQuickReplies(options) {
    if (!options || !options.length) return;
    quickReplies.innerHTML = options
      .map((opt) => `<button type="button" class="quick-pill" data-q="${opt}">${opt}</button>`)
      .join('');
  }

  function handleBulletAction(b) {
    if (b.action === 'ask') {
      handleQuestion(b.query || b.label);
    } else if (b.action === 'inquiry') {
      setOpen(false);
      onOpenInquiry?.({ mode: 'inquiry', productName: b.product || null });
    } else if (b.action === 'confirm') {
      setOpen(false);
      onOpenInquiry?.({ mode: 'confirm', productName: b.product || null });
    } else if (b.action === 'scroll') {
      setOpen(false);
      onScrollTo?.(b.target || '#shop');
    } else if (b.action === 'href' && b.href) {
      window.location.href = b.href;
    }
  }

  function appendUserMessage(text) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble is-user';
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendBotCard(res) {
    const card = document.createElement('div');
    card.className = 'chat-bubble is-bot';

    const intro = document.createElement('p');
    intro.className = 'chat-card-text';
    intro.textContent = res.intro;
    card.appendChild(intro);

    if (res.bullets?.length) {
      const ul = document.createElement('ul');
      ul.className = 'chat-bullet-list';
      res.bullets.forEach((b) => {
        const li = document.createElement('li');
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'chat-inline-link';
        link.textContent = b.label;
        link.addEventListener('click', () => handleBulletAction(b));
        li.appendChild(link);
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    if (res.outro) {
      const outro = document.createElement('p');
      outro.className = 'chat-card-text';
      outro.textContent = res.outro;
      card.appendChild(outro);
    }

    messagesEl.appendChild(card);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function handleQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    appendUserMessage(trimmed);
    audio.playPop(380, 0.05);

    const match = findAnswer(trimmed);
    setTimeout(() => {
      appendBotCard(match);
      if (match.followUps) renderQuickReplies(match.followUps);
      audio.playPop(500, 0.06);
    }, 220);
  }

  toggleBtn.addEventListener('click', () => {
    setOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => setOpen(false));

  quickReplies.addEventListener('click', (e) => {
    const btn = e.target.closest('.quick-pill');
    if (!btn) return;
    const q = btn.dataset.q || btn.textContent;
    if (q.toLowerCase() === 'keychains') {
      setOpen(false);
      onScrollTo?.('#shop');
      return;
    }
    handleQuestion(q);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    if (!q.trim()) return;
    input.value = '';
    handleQuestion(q);
  });
}

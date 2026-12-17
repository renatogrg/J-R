(() => {
  'use strict';

  const config = window.aniversario;
  const byId = (id) => document.getElementById(id);
  const setText = (id, text) => { byId(id).textContent = text; };

  document.title = config.projectName || config.title;
  setText('site-name', config.title);
  setText('footer-name', config.title);
  setText('hero-name', config.heroName);
  setText('hero-accent', config.heroAccent);
  setText('hero-note', config.heroNote);
  setText('salutation', config.letter.salutation);
  setText('signature', config.letter.signature);

  const hero = byId('hero-image');
  hero.src = config.cover.src;
  hero.alt = config.cover.alt;
  hero.className = config.cover.className || '';

  for (const text of config.letter.paragraphs) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    byId('letter-body').append(paragraph);
  }

  function initializeCounter() {
    const startDate = config.togetherSince;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return;

    const start = new Date(`${startDate}T00:00:00Z`);
    if (!Number.isFinite(+start) || start.toISOString().slice(0, 10) !== startDate) return;

    const hour = 60 * 60 * 1000;
    const day = 24 * hour;
    const peruOffset = 5 * hour;
    const pad = (number) => String(number).padStart(2, '0');
    const dateLabel = byId('start-date');
    dateLabel.dateTime = startDate;
    dateLabel.textContent = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' }).format(start);
    byId('demo-date').hidden = !config.demoDate;
    byId('time-since').hidden = false;
    byId('time-grid').hidden = false;

    function monthAnniversary(months) {
      const date = new Date(start);
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
      date.setUTCDate(Math.min(start.getUTCDate(), date.getUTCDate()));
      return date;
    }

    function updateCounter() {
      const now = new Date(Math.max(+start, Date.now() - peruOffset));
      let months = (now.getUTCFullYear() - start.getUTCFullYear()) * 12 + now.getUTCMonth() - start.getUTCMonth();
      if (monthAnniversary(months) > now) months -= 1;
      const remainder = now - monthAnniversary(months);
      setText('years', pad(Math.floor(months / 12)));
      setText('months', pad(months % 12));
      setText('days', pad(Math.floor(remainder / day)));
      setText('hours', pad(Math.floor((remainder % day) / hour)));
      setText('minutes', pad(Math.floor((remainder % hour) / 60000)));
    }

    updateCounter();
    window.setInterval(updateCounter, 1000);
  }

  function initializeGallery() {
    const dialog = byId('lightbox');
    const preview = byId('photo-preview');
    const photoCount = config.memories.length;
    let active = 0;

    function setPhoto(image, memory) {
      image.src = memory.src;
      image.alt = memory.alt;
      image.style.objectPosition = Number.isInteger(memory.panel) ? `${memory.panel * 50}% center` : 'center';
    }

    function showPhoto(index) {
      active = (index + photoCount) % photoCount;
      const memory = config.memories[active];
      setPhoto(preview, memory);
      preview.classList.toggle('photo-completa', !Number.isInteger(memory.panel));
      setText('photo-caption', memory.title);
    }

    if (photoCount === 0) {
      byId('recuerdos').hidden = true;
      document.querySelector('.masthead a[href="#recuerdos"]').hidden = true;
      return;
    }

    config.memories.forEach((memory, index) => {
      const card = document.createElement('button');
      card.className = 'memory-card';
      card.type = 'button';
      card.setAttribute('aria-label', `Ampliar foto: ${memory.title}`);

      const frame = document.createElement('div');
      frame.className = 'memory-image';
      const image = document.createElement('img');
      image.loading = 'lazy';
      setPhoto(image, memory);
      frame.append(image);

      const caption = document.createElement('div');
      caption.className = 'memory-caption';
      caption.textContent = memory.title;
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      caption.append(arrow);
      card.append(frame, caption);

      card.addEventListener('click', () => {
        showPhoto(index);
        dialog.showModal();
      });
      byId('gallery').append(card);
    });

    dialog.querySelector('.lightbox-nav').hidden = photoCount < 2;
    byId('previous-photo').addEventListener('click', () => showPhoto(active - 1));
    byId('next-photo').addEventListener('click', () => showPhoto(active + 1));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') showPhoto(active - 1);
      if (event.key === 'ArrowRight') showPhoto(active + 1);
    });
  }

  function initializeMusic() {
    const audio = byId('track');
    const toggle = byId('music-toggle');
    const heroToggle = byId('hero-music');
    const status = byId('music-status');
    const autoStart = new AbortController();
    audio.src = config.music.src;

    function updateButtons(playing) {
      toggle.setAttribute('aria-pressed', String(playing));
      heroToggle.setAttribute('aria-pressed', String(playing));
      toggle.title = `${playing ? 'Pausar' : 'Reproducir'} «${config.music.title}» de ${config.music.artist}`;
    }

    function playMusic(manual = false) {
      if (!audio.paused) return;
      status.textContent = '';
      audio.play().catch((error) => {
        if (error.name === 'AbortError' || (!manual && error.name === 'NotAllowedError')) return;
        updateButtons(false);
        status.textContent = 'No se pudo iniciar la canción. Toca la nota para intentar de nuevo.';
      });
    }

    function toggleMusic() {
      autoStart.abort();
      if (audio.paused) playMusic(true);
      else audio.pause();
    }

    function startFromGesture(event) {
      if (event.target.closest?.('#music-toggle, #hero-music')) return;
      playMusic();
    }

    updateButtons(false);
    toggle.addEventListener('click', toggleMusic);
    heroToggle.addEventListener('click', toggleMusic);
    const gestureOptions = { capture: true, passive: true, signal: autoStart.signal };
    document.addEventListener('click', startFromGesture, gestureOptions);
    document.addEventListener('touchend', startFromGesture, gestureOptions);
    document.addEventListener('keydown', startFromGesture, gestureOptions);
    window.addEventListener('scroll', () => playMusic(), { once: true, passive: true, signal: autoStart.signal });
    audio.addEventListener('playing', () => {
      autoStart.abort();
      updateButtons(true);
    });
    audio.addEventListener('pause', () => updateButtons(false));
    playMusic();
  }

  function initializeSharing() {
    const live = /^https?:$/.test(location.protocol) && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const preview = !config.publicUrl && !live;
    const url = config.publicUrl || (live ? new URL('./', location.href).href : 'https://ejemplo.github.io/aniversario/');
    const canvas = byId('qr-code');
    const download = byId('download-qr');
    const manual = byId('manual-link');
    const share = byId('share-native');
    setText('qr-caption', preview ? 'QR de muestra' : config.title);

    if (typeof qrcode === 'function') {
      const code = qrcode(0, 'M');
      code.addData(url);
      code.make();
      const size = code.getModuleCount();
      const cell = 12;
      const margin = 4;
      canvas.width = canvas.height = (size + margin * 2) * cell;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#1b211b';
      for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
          if (code.isDark(row, col)) ctx.fillRect((col + margin) * cell, (row + margin) * cell, cell, cell);
        }
      }
      download.href = canvas.toDataURL('image/png');
      download.hidden = false;
    } else {
      canvas.hidden = true;
      setText('qr-caption', 'El QR no está disponible');
    }

    byId('copy-link').addEventListener('click', async () => {
      const link = preview && /^https?:$/.test(location.protocol) ? new URL('./', location.href).href : url;
      try {
        await navigator.clipboard.writeText(link);
        setText('share-status', preview ? 'Enlace de vista previa copiado.' : 'Enlace copiado.');
      } catch {
        manual.value = link;
        manual.hidden = false;
        manual.select();
        setText('share-status', 'Selecciona y copia este enlace.');
      }
    });

    if (!preview) {
      const encoded = encodeURIComponent(url);
      byId('share-whatsapp').href = `https://wa.me/?text=${encoded}`;
      byId('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encoded}`;
      byId('share-x').href = `https://twitter.com/intent/tweet?url=${encoded}`;
      byId('share-networks').hidden = false;
      share.hidden = typeof navigator.share !== 'function';
    }
    share.addEventListener('click', async () => {
      try {
        await navigator.share({ title: config.title, url });
      } catch (error) {
        if (error.name !== 'AbortError') setText('share-status', 'Usa «Copiar enlace» para compartir la dedicatoria.');
      }
    });
  }

  initializeCounter();
  initializeGallery();
  initializeMusic();
  initializeSharing();
})();

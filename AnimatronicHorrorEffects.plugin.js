/**
 * @name AnimatronicHorrorEffects
 * @author NullCryptid-nft
 * @description Ultimate FNAF/Horror overhaul with Hallucinations, Override System Jammer, and Oxygen Safe Room.
 * @version 3.3.0
 */

class AnimatronicHorrorEffects {
  constructor() {
    this.overlay = null;
    this.crtOverlay = null;
    this.vhsOverlay = null;
    this.noiseCanvas = null;
    this.noiseCtx = null;
    this.warningTextOverlay = null;
    this.recIndicator = null;
    this.jumpscareOverlay = null;
    this.shadowEntityOverlay = null;
    this.hallucinationOverlay = null;
    this.jammerPanel = null;
    this.safeRoomPanel = null;
    this.styleElement = null;
    this.fontElement = null;

    this.jumpscareTimeout = null;
    this.warningTimeout = null;
    this.shadowTimeout = null;
    this.hallucinationTimeout = null;
    this.jammerTimeout = null;
    this.oxygenInterval = null;

    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.animFrameId = null;
    this.noiseFrameId = null;

    this.isJammerActive = false;
    this.isHiddenInSafeRoom = false;
    this.oxygenLevel = 100;

    this.horrorQuotes = [
      "IT SEES YOU",
      "HE IS BEHIND YOU",
      "DON'T LOOK BACK",
      "RUN",
      "THEY ARE COMING",
      "IT'S INSIDE WITH YOU",
      "TURN AROUND",
      "YOU CANNOT HIDE",
      "LISTEN...",
      "SYSTEM FAILURE - ENTITY DETECTED"
    ];

    this.hallucinationQuotes = [
      "ARE THEY REAL?",
      "DO YOU SEE IT TOO?",
      "DON'T TRUST YOUR EYES",
      "IT WAS NOT THERE BEFORE",
      "LOOK CLOSER..."
    ];

    this.defaultSettings = {
      enableRain: true,
      enableBloodText: true,
      enableBloodFont: true,
      enableCrtEffect: true,
      enableVhsFilter: true,
      enableScreenJitter: true,
      enableTvNoise: true,
      enableWarningTexts: true,
      enableHeartbeat: true,
      enableShadowEntity: true,
      enableCorruptedText: true,
      enableBloodSplatter: true,
      enableJumpscares: true,
      enableClickGlitches: true,
      enableCursorTrail: true,
      enableHallucinations: true,
      enableJammerSystem: true,
      enableSafeRoom: true,
      textColor: '#ff3333',
      jumpscareFrequency: 25000,
      jumpscareImgUrl: 'https://i.imgur.com/gK9qQ6d.png',
      jumpscareAudioUrl: '',
      warningAudioUrl: ''
    };

    this.settings = { ...this.defaultSettings };
  }

  start() {
    this.loadSettings();
    this.loadHorrorFont();
    this.injectStyle();
    this.applyGlobalOverlay();
    if (this.settings.enableCrtEffect) this.setupCrtEffect();
    if (this.settings.enableVhsFilter) this.setupVhsFilter();
    if (this.settings.enableTvNoise) this.setupTvNoise();
    if (this.settings.enableWarningTexts) this.setupWarningTexts();
    if (this.settings.enableCursorTrail) this.setupCursorTrail();
    if (this.settings.enableJumpscares) this.setupJumpscares();
    if (this.settings.enableClickGlitches || this.settings.enableBloodSplatter) this.setupClickEffects();
    if (this.settings.enableHeartbeat) this.setupHeartbeatVisuals();
    if (this.settings.enableShadowEntity) this.setupShadowEntity();
    if (this.settings.enableHallucinations) this.setupHallucinations();
    if (this.settings.enableJammerSystem) this.setupJammerSystem();
    if (this.settings.enableSafeRoom) this.setupSafeRoom();
  }

  stop() {
    if (this.overlay) this.overlay.remove();
    if (this.crtOverlay) this.crtOverlay.remove();
    if (this.vhsOverlay) this.vhsOverlay.remove();
    if (this.noiseCanvas) this.noiseCanvas.remove();
    if (this.warningTextOverlay) this.warningTextOverlay.remove();
    if (this.recIndicator) this.recIndicator.remove();
    if (this.jumpscareOverlay) this.jumpscareOverlay.remove();
    if (this.shadowEntityOverlay) this.shadowEntityOverlay.remove();
    if (this.hallucinationOverlay) this.hallucinationOverlay.remove();
    if (this.jammerPanel) this.jammerPanel.remove();
    if (this.safeRoomPanel) this.safeRoomPanel.remove();
    if (this.canvas) this.canvas.remove();
    if (this.styleElement) this.styleElement.remove();
    if (this.fontElement) this.fontElement.remove();

    if (this.jumpscareTimeout) clearTimeout(this.jumpscareTimeout);
    if (this.warningTimeout) clearTimeout(this.warningTimeout);
    if (this.shadowTimeout) clearTimeout(this.shadowTimeout);
    if (this.hallucinationTimeout) clearTimeout(this.hallucinationTimeout);
    if (this.jammerTimeout) clearTimeout(this.jammerTimeout);
    if (this.oxygenInterval) clearInterval(this.oxygenInterval);

    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    if (this.noiseFrameId) cancelAnimationFrame(this.noiseFrameId);

    document.removeEventListener('click', this.handleClick);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('focusin', this.handleFocusIn);
    document.removeEventListener('focusout', this.handleFocusOut);
  }

  loadSettings() {
    const saved = BdApi.Data.load('AnimatronicHorrorEffects', 'settings');
    this.settings = Object.assign({}, this.defaultSettings, saved);
  }

  saveSettings() {
    BdApi.Data.save('AnimatronicHorrorEffects', 'settings', this.settings);
    this.refresh();
  }

  refresh() {
    this.stop();
    this.start();
  }

  loadHorrorFont() {
    if (!this.settings.enableBloodFont) return;
    this.fontElement = document.createElement('link');
    this.fontElement.rel = 'stylesheet';
    this.fontElement.href = 'https://fonts.googleapis.com/css2?family=Creepster&display=swap';
    document.head.appendChild(this.fontElement);
  }

  playHorrorSound(url) {
    if (!url) return;
    try {
      const audio = new Audio(url);
      audio.volume = 0.5;
      audio.play().catch(() => {});
    } catch (err) {
      console.error('Audio playback error:', err);
    }
  }

  /* 1. HALUCINÁCIE & FALOŠNÉ POPLACHY */
  setupHallucinations() {
    this.hallucinationOverlay = document.createElement('div');
    this.hallucinationOverlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 99998; display: none; opacity: 0;
      background: radial-gradient(circle, rgba(255, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.85) 80%);
      transition: opacity 0.2s ease;
    `;

    const text = document.createElement('div');
    text.className = 'hallucination-text';
    text.style.cssText = `
      position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%);
      font-family: 'Creepster', cursive, sans-serif; font-size: 56px; color: #ff0055;
      text-shadow: 0 0 25px #ff0055, 0 0 50px #880000; text-align: center;
    `;
    this.hallucinationOverlay.appendChild(text);
    document.body.appendChild(this.hallucinationOverlay);

    const loop = () => {
      const delay = Math.floor(Math.random() * 35000) + 20000;
      this.hallucinationTimeout = setTimeout(() => {
        this.triggerHallucination();
        loop();
      }, delay);
    };
    loop();
  }

  triggerHallucination() {
    if (!this.hallucinationOverlay) return;
    const txtEl = this.hallucinationOverlay.querySelector('.hallucination-text');
    if (txtEl) {
      txtEl.innerText = this.hallucinationQuotes[Math.floor(Math.random() * this.hallucinationQuotes.length)];
    }

    this.hallucinationOverlay.style.display = 'block';
    setTimeout(() => { this.hallucinationOverlay.style.opacity = '0.9'; }, 20);

    setTimeout(() => {
      if (this.hallucinationOverlay) {
        this.hallucinationOverlay.style.opacity = '0';
        setTimeout(() => { this.hallucinationOverlay.style.display = 'none'; }, 200);
      }
    }, 1800);
  }

  /* 2. SPOLOČNÁ RUŠIČKA A EMERGENCY OVERRIDE */
  setupJammerSystem() {
    this.jammerPanel = document.createElement('div');
    this.jammerPanel.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; z-index: 99999;
      background: rgba(15, 0, 0, 0.85); border: 2px solid #ff0000;
      padding: 10px 15px; border-radius: 5px; box-shadow: 0 0 15px #ff0000;
      font-family: monospace; color: #ff3333; text-align: center;
    `;

    this.jammerPanel.innerHTML = `
      <div id="jammerStatus" style="font-weight: bold; margin-bottom: 5px;">SYSTEM STATUS: OK</div>
      <button id="overrideBtn" style="background: #550000; color: #fff; border: 1px solid #ff0000; padding: 6px 12px; cursor: pointer; font-family: monospace;">HOLD TO OVERRIDE</button>
    `;

    document.body.appendChild(this.jammerPanel);

    const btn = this.jammerPanel.querySelector('#overrideBtn');
    let holdTimer = null;

    btn.addEventListener('mousedown', () => {
      if (!this.isJammerActive) return;
      btn.innerText = 'FIXING...';
      holdTimer = setTimeout(() => {
        this.clearJammer();
        btn.innerText = 'HOLD TO OVERRIDE';
      }, 1500);
    });

    btn.addEventListener('mouseup', () => {
      if (holdTimer) clearTimeout(holdTimer);
      if (this.isJammerActive) btn.innerText = 'HOLD TO OVERRIDE';
    });

    const loop = () => {
      const delay = Math.floor(Math.random() * 40000) + 25000;
      this.jammerTimeout = setTimeout(() => {
        this.triggerJammer();
        loop();
      }, delay);
    };
    loop();
  }

  triggerJammer() {
    this.isJammerActive = true;
    document.body.classList.add('system-jammed');
    if (this.jammerPanel) {
      const status = this.jammerPanel.querySelector('#jammerStatus');
      if (status) {
        status.innerText = '⚠️ CRITICAL JAMMING ACTIVE';
        status.style.color = '#ff0000';
      }
    }
  }

  clearJammer() {
    this.isJammerActive = false;
    document.body.classList.remove('system-jammed');
    if (this.jammerPanel) {
      const status = this.jammerPanel.querySelector('#jammerStatus');
      if (status) {
        status.innerText = 'SYSTEM STATUS: OK';
        status.style.color = '#00ff00';
      }
    }
  }

  /* 3. SPOLOČNÝ ÚKRYT & KYSLÍKOVÁ PANIKA */
  setupSafeRoom() {
    this.safeRoomPanel = document.createElement('div');
    this.safeRoomPanel.style.cssText = `
      position: fixed; bottom: 20px; left: 20px; z-index: 99999;
      background: rgba(0, 15, 0, 0.85); border: 2px solid #00ff00;
      padding: 10px 15px; border-radius: 5px; box-shadow: 0 0 15px #00ff00;
      font-family: monospace; color: #00ff00; text-align: center;
    `;

    this.safeRoomPanel.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 5px;">SAFE HIDE / OXYGEN</div>
      <div id="oxygenMeter" style="margin-bottom: 8px;">O2: 100%</div>
      <button id="toggleHideBtn" style="background: #005500; color: #fff; border: 1px solid #00ff00; padding: 6px 12px; cursor: pointer; font-family: monospace;">HIDE IN ROOM</button>
    `;

    document.body.appendChild(this.safeRoomPanel);

    const btn = this.safeRoomPanel.querySelector('#toggleHideBtn');
    btn.addEventListener('click', () => {
      this.isHiddenInSafeRoom = !this.isHiddenInSafeRoom;
      if (this.isHiddenInSafeRoom) {
        btn.innerText = 'LEAVE SAFE ROOM';
        btn.style.background = '#880000';
        btn.style.borderColor = '#ff0000';
        document.body.classList.add('safe-room-active');
      } else {
        btn.innerText = 'HIDE IN ROOM';
        btn.style.background = '#005500';
        btn.style.borderColor = '#00ff00';
        document.body.classList.remove('safe-room-active');
      }
    });

    this.oxygenInterval = setInterval(() => {
      const meter = this.safeRoomPanel ? this.safeRoomPanel.querySelector('#oxygenMeter') : null;

      if (this.isHiddenInSafeRoom) {
        this.oxygenLevel = Math.max(0, this.oxygenLevel - 4);
        if (this.oxygenLevel < 30) {
          document.body.classList.add('oxygen-panic');
        }
      } else {
        this.oxygenLevel = Math.min(100, this.oxygenLevel + 6);
        if (this.oxygenLevel >= 30) {
          document.body.classList.remove('oxygen-panic');
        }
      }

      if (meter) {
        meter.innerText = `O2: ${this.oxygenLevel}%`;
        meter.style.color = this.oxygenLevel < 30 ? '#ff0000' : '#00ff00';
      }
    }, 1000);
  }

  setupHeartbeatVisuals() {
    this.handleFocusIn = (e) => {
      if (e.target && e.target.matches('div[class*="slateContainer"], textarea, input')) {
        document.body.classList.add('horror-panic-mode');
      }
    };

    this.handleFocusOut = (e) => {
      if (e.target && e.target.matches('div[class*="slateContainer"], textarea, input')) {
        document.body.classList.remove('horror-panic-mode');
      }
    };

    document.addEventListener('focusin', this.handleFocusIn);
    document.addEventListener('focusout', this.handleFocusOut);
  }

  setupShadowEntity() {
    this.shadowEntityOverlay = document.createElement('div');
    this.shadowEntityOverlay.style.cssText = `
      position: fixed; bottom: 10%; right: 15%; width: 120px; height: 180px;
      pointer-events: none; z-index: 99990; display: none; opacity: 0;
      transition: opacity 0.4s ease-in-out;
      background: radial-gradient(circle at 35% 25%, var(--horror-glow) 3px, transparent 4px),
                  radial-gradient(circle at 65% 25%, var(--horror-glow) 3px, transparent 4px),
                  radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.95) 0%, transparent 80%);
      filter: drop-shadow(0 0 15px #000);
    `;
    document.body.appendChild(this.shadowEntityOverlay);

    const triggerShadowLoop = () => {
      const delay = Math.floor(Math.random() * 30000) + 15000;
      this.shadowTimeout = setTimeout(() => {
        this.spawnShadowEntity();
        triggerShadowLoop();
      }, delay);
    };
    triggerShadowLoop();
  }

  spawnShadowEntity() {
    if (!this.shadowEntityOverlay) return;
    this.shadowEntityOverlay.style.display = 'block';
    setTimeout(() => { this.shadowEntityOverlay.style.opacity = '0.85'; }, 50);

    const onQuickMove = () => {
      if (this.shadowEntityOverlay) {
        this.shadowEntityOverlay.style.opacity = '0';
        setTimeout(() => { this.shadowEntityOverlay.style.display = 'none'; }, 400);
      }
      document.removeEventListener('mousemove', onQuickMove);
    };

    setTimeout(() => { document.addEventListener('mousemove', onQuickMove); }, 300);
    setTimeout(() => { onQuickMove(); }, 3500);
  }

  injectStyle() {
    this.styleElement = document.createElement('style');
    this.styleElement.id = 'discord-horror-styles';

    const fontFamily = this.settings.enableBloodFont ? "font-family: 'Creepster', cursive, sans-serif !important;" : "";
    const jitterAnimation = this.settings.enableScreenJitter ? `animation: vhsScreenJitter 0.3s infinite alternate !important;` : '';

    const textStyle = this.settings.enableBloodText ? `
      body, span, p, h1, h2, h3, h4, a, 
      div[class*="name"], div[class*="channel"], 
      div[class*="username"], div[class*="messageContent"], 
      div[class*="header"], div[class*="title"], [class*="topic"] {
        ${fontFamily}
        color: var(--horror-text-color) !important;
        text-shadow: var(--horror-text-shadow) !important;
      }
    ` : '';

    const corruptedTextAnimation = this.settings.enableCorruptedText ? `
      div[class*="messageContent"]:hover {
        animation: textCorruptGlitch 0.2s infinite alternate !important;
        letter-spacing: 1.5px !important;
      }
    ` : '';

    this.styleElement.innerHTML = `
      :root {
        --horror-text-color: ${this.settings.textColor};
        --horror-glow: ${this.settings.textColor};
        --horror-text-shadow: 0 0 2px var(--horror-text-color),
                              0 3px 6px rgba(180, 0, 0, 0.8),
                              0 7px 12px rgba(120, 0, 0, 0.6),
                              0 12px 18px rgba(60, 0, 0, 0.4);
        --horror-hover-bg: rgba(120, 0, 0, 0.6);
        --horror-hover-border: #ff0000;
      }

      * {
        cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="%23ff0000" stroke="%23000000" stroke-width="2"><path d="M3 3l7 18 3-7 7-3z"/></svg>'), auto !important;
      }

      #app-mount {
        ${jitterAnimation}
      }

      ${textStyle}
      ${corruptedTextAnimation}

      body.horror-panic-mode {
        animation: panicPulse 0.7s infinite alternate !important;
      }

      body.system-jammed {
        animation: jammerGlitch 0.1s infinite !important;
        filter: invert(80%) hue-rotate(180deg) contrast(200%) !important;
      }

      body.safe-room-active {
        filter: brightness(30%) contrast(150%) !important;
      }

      body.oxygen-panic {
        animation: oxygenChoke 0.5s infinite alternate !important;
      }

      @keyframes oxygenChoke {
        0% { box-shadow: inset 0 0 50px #ff0000; }
        100% { box-shadow: inset 0 0 150px #aa0000; filter: brightness(15%) contrast(200%); }
      }

      @keyframes jammerGlitch {
        0% { transform: translate(3px, -3px) skewX(5deg); }
        50% { transform: translate(-3px, 3px) skewX(-5deg); }
        100% { transform: translate(0, 0); }
      }

      @keyframes panicPulse {
        0% { box-shadow: inset 0 0 30px rgba(255, 0, 0, 0.2); }
        100% { box-shadow: inset 0 0 120px rgba(255, 0, 0, 0.7); filter: contrast(140%); }
      }

      @keyframes textCorruptGlitch {
        0% { transform: skewX(0deg) scaleY(1); opacity: 1; }
        30% { transform: skewX(12deg) scaleY(1.1); filter: blur(0.5px); color: var(--horror-glow) !important; }
        60% { transform: skewX(-8deg) scaleY(0.9); }
        100% { transform: skewX(0deg) scaleY(1); opacity: 0.9; }
      }

      @keyframes vhsScreenJitter {
        0% { transform: translate(0, 0); }
        20% { transform: translate(-1px, 1px); }
        40% { transform: translate(1px, -1px); }
        60% { transform: translate(-2px, 0); }
        80% { transform: translate(1px, 2px); }
        100% { transform: translate(0, -1px); }
      }

      @keyframes proceduralRain {
        0% { background-position: 0px 0px, 0px 0px; }
        100% { background-position: 100px 800px, -50px 600px; }
      }

      @keyframes darkPulse {
        0% { opacity: 0.4; }
        50% { opacity: 0.7; }
        100% { opacity: 0.4; }
      }

      @keyframes crtFlicker {
        0% { opacity: 0.15; }
        50% { opacity: 0.28; }
        100% { opacity: 0.15; }
      }

      @keyframes vhsGlitchLine {
        0% { top: -10%; }
        50% { top: 110%; }
        100% { top: -10%; }
      }

      @keyframes recBlink {
        0% { opacity: 1; }
        50% { opacity: 0.2; }
        100% { opacity: 1; }
      }

      @keyframes bloodFade {
        0% { transform: scale(0.3); opacity: 1; }
        50% { transform: scale(1.1); opacity: 0.8; }
        100% { transform: scale(1.2); opacity: 0; }
      }

      @keyframes buttonGlitch {
        0% { transform: translate(0, 0) scale(1.02); }
        25% { transform: translate(-2px, 1px) scale(1.02); }
        50% { transform: translate(2px, -1px) scale(1.02); }
        75% { transform: translate(-1px, -2px) scale(1.02); }
        100% { transform: translate(0, 0) scale(1.02); }
      }

      @keyframes warningPulse {
        0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
        20% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
        80% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(1.2); opacity: 0; }
      }

      button:hover, a:hover, [role="button"]:hover, [role="tab"]:hover,
      div[class*="clickable"]:hover, div[class*="wrapper"]:hover, 
      div[class*="listItem"]:hover, div[class*="childWrapper"]:hover {
        background-color: var(--horror-hover-bg) !important;
        border-color: var(--horror-hover-border) !important;
        box-shadow: 0 0 14px var(--horror-glow), inset 0 0 10px var(--horror-glow) !important;
        animation: buttonGlitch 0.12s infinite alternate !important;
      }

      .jumpscare-active { display: block !important; }
    `;
    document.head.appendChild(this.styleElement);
  }

  applyGlobalOverlay() {
    if (!this.settings.enableRain) return;

    this.overlay = document.createElement('div');
    this.overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background-image: 
        linear-gradient(175deg, rgba(255,255,255,0.15) 1px, transparent 1px),
        linear-gradient(160deg, rgba(255,0,0,0.25) 1px, transparent 1px),
        radial-gradient(circle at center, transparent 30%, rgba(100, 0, 0, 0.5) 75%, rgba(20, 0, 0, 0.85) 100%);
      background-size: 70px 200px, 140px 300px, 100% 100%;
      animation: proceduralRain 1.2s linear infinite, darkPulse 4s infinite ease-in-out;
      pointer-events: none; 
      z-index: 99991;
    `;
    document.body.appendChild(this.overlay);

    this.jumpscareOverlay = document.createElement('div');
    this.jumpscareOverlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: black url('${this.settings.jumpscareImgUrl}') center/contain no-repeat;
      opacity: 0.95; pointer-events: none; z-index: 99999; display: none;
    `;
    document.body.appendChild(this.jumpscareOverlay);
  }

  setupTvNoise() {
    this.noiseCanvas = document.createElement('canvas');
    this.noiseCanvas.width = 256;
    this.noiseCanvas.height = 256;
    this.noiseCanvas.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      opacity: 0.08; pointer-events: none; z-index: 99992; mix-blend-mode: overlay;
    `;
    document.body.appendChild(this.noiseCanvas);
    this.noiseCtx = this.noiseCanvas.getContext('2d');

    const renderNoise = () => {
      const imgData = this.noiseCtx.createImageData(256, 256);
      const buffer = new Uint32Array(imgData.data.buffer);
      for (let i = 0; i < buffer.length; i++) {
        if (Math.random() < 0.5) buffer[i] = 0xffffffff;
      }
      this.noiseCtx.putImageData(imgData, 0, 0);
      this.noiseFrameId = requestAnimationFrame(renderNoise);
    };
    renderNoise();
  }

  setupWarningTexts() {
    this.warningTextOverlay = document.createElement('div');
    this.warningTextOverlay.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      color: var(--horror-glow); font-family: 'Creepster', cursive, sans-serif; font-size: 48px;
      letter-spacing: 4px; text-shadow: 0 0 20px var(--horror-glow), 0 0 40px #aa0000;
      pointer-events: none; z-index: 99997; display: none; text-align: center; width: 100%;
    `;
    document.body.appendChild(this.warningTextOverlay);

    const triggerWarningLoop = () => {
      const delay = Math.floor(Math.random() * 25000) + 12000;
      this.warningTimeout = setTimeout(() => {
        this.showRandomWarning();
        triggerWarningLoop();
      }, delay);
    };
    triggerWarningLoop();
  }

  showRandomWarning() {
    if (!this.warningTextOverlay) return;
    const quote = this.horrorQuotes[Math.floor(Math.random() * this.horrorQuotes.length)];
    this.warningTextOverlay.innerText = quote;
    this.warningTextOverlay.style.display = 'block';
    this.warningTextOverlay.style.animation = 'warningPulse 2.5s ease-in-out forwards';
    
    if (this.settings.warningAudioUrl) {
      this.playHorrorSound(this.settings.warningAudioUrl);
    }

    setTimeout(() => {
      this.warningTextOverlay.style.display = 'none';
      this.warningTextOverlay.style.animation = 'none';
    }, 2500);
  }

  setupCrtEffect() {
    this.crtOverlay = document.createElement('div');
    this.crtOverlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
      background-size: 100% 3px, 6px 100%;
      animation: crtFlicker 0.15s infinite;
      pointer-events: none; z-index: 99993;
    `;
    document.body.appendChild(this.crtOverlay);

    this.recIndicator = document.createElement('div');
    this.recIndicator.innerText = '● REC - CAM 01';
    this.recIndicator.style.cssText = `
      position: fixed; top: 15px; right: 25px;
      color: var(--horror-glow); font-family: monospace; font-weight: bold; font-size: 16px;
      text-shadow: 0 0 8px var(--horror-glow); animation: recBlink 1.2s infinite;
      pointer-events: none; z-index: 99996;
    `;
    document.body.appendChild(this.recIndicator);
  }

  setupVhsFilter() {
    this.vhsOverlay = document.createElement('div');
    this.vhsOverlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 99994; overflow: hidden;
      box-shadow: inset 0 0 100px rgba(0,0,0,0.8);
    `;

    const vhsGlitchLine = document.createElement('div');
    vhsGlitchLine.style.cssText = `
      position: absolute; width: 100%; height: 8px;
      background: rgba(255, 255, 255, 0.15);
      box-shadow: 0 0 15px rgba(255, 255, 255, 0.3);
      animation: vhsGlitchLine 6s linear infinite;
    `;

    this.vhsOverlay.appendChild(vhsGlitchLine);
    document.body.appendChild(this.vhsOverlay);
  }

  setupCursorTrail() {
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 99995;
    `;
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    const resizeCanvas = () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastX = 0;
    let lastY = 0;

    this.handleMouseMove = (e) => {
      const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;

      const particleCount = Math.min(Math.floor(speed / 4), 6);
      for (let i = 0; i < particleCount; i++) {
        this.particles.push({
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * 4 + 2,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2 + 1,
          alpha: 1,
          color: this.settings.textColor
        });
      }
    };

    document.addEventListener('mousemove', this.handleMouseMove);

    const render = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = '#ff0000';
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }

      this.animFrameId = requestAnimationFrame(render);
    };
    render();
  }

  setupClickEffects() {
    this.handleClick = (e) => {
      if (this.settings.enableClickGlitches && Math.random() < 0.25) {
        document.body.style.filter = 'invert(100%) contrast(250%)';
        setTimeout(() => { document.body.style.filter = 'none'; }, 60);
      }

      if (this.settings.enableBloodSplatter) {
        this.createBloodSplatter(e.clientX, e.clientY);
      }
    };
    document.addEventListener('click', this.handleClick);
  }

  createBloodSplatter(x, y) {
    const splatter = document.createElement('div');
    splatter.style.cssText = `
      position: fixed; top: ${y - 25}px; left: ${x - 25}px; width: 50px; height: 50px;
      background: radial-gradient(circle, rgba(180, 0, 0, 0.9) 0%, rgba(100, 0, 0, 0.7) 40%, transparent 70%);
      border-radius: 50%; pointer-events: none; z-index: 99998;
      box-shadow: 0 0 15px #880000;
      animation: bloodFade 1.2s ease-out forwards;
    `;
    document.body.appendChild(splatter);
    setTimeout(() => { splatter.remove(); }, 1200);
  }

  setupJumpscares() {
    const loop = () => {
      const nextDelay = Math.floor(Math.random() * this.settings.jumpscareFrequency) + 8000;
      this.jumpscareTimeout = setTimeout(() => {
        this.triggerFlash();
        loop();
      }, nextDelay);
    };
    loop();
  }

  triggerFlash() {
    if (!this.jumpscareOverlay) return;
    this.jumpscareOverlay.classList.add('jumpscare-active');
    if (this.settings.jumpscareAudioUrl) {
      this.playHorrorSound(this.settings.jumpscareAudioUrl);
    }
    setTimeout(() => {
      this.jumpscareOverlay.classList.remove('jumpscare-active');
    }, 220);
  }

  getSettingsPanel() {
    const panel = document.createElement('div');
    panel.style.padding = '10px';
    panel.style.color = '#fff';

    panel.innerHTML = `
      <h2 style="color: #ff3333;">Animatronic Horror Settings v3.3.0</h2>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableHallucinations" ${this.settings.enableHallucinations ? 'checked' : ''}> Enable Hallucination Visions</label>
        <button id="testHallucinationBtn" style="margin-left: 10px; background: #550000; color: #fff; border: 1px solid #ff0000; padding: 2px 8px; cursor: pointer;">Test Hallucination</button>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableJammerSystem" ${this.settings.enableJammerSystem ? 'checked' : ''}> Enable Interactive Override Jammer Panel</label>
        <button id="testJammerBtn" style="margin-left: 10px; background: #550000; color: #fff; border: 1px solid #ff0000; padding: 2px 8px; cursor: pointer;">Trigger System Jam</button>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableSafeRoom" ${this.settings.enableSafeRoom ? 'checked' : ''}> Enable Shared Safe Room & Oxygen Meter</label>
      </div>
      <hr style="border-color: #444; margin: 15px 0;">
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableRain" ${this.settings.enableRain ? 'checked' : ''}> Animated Rain & Vignette Overlay</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableCrtEffect" ${this.settings.enableCrtEffect ? 'checked' : ''}> Static Camera CRT & REC Overlay</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableVhsFilter" ${this.settings.enableVhsFilter ? 'checked' : ''}> Retro VHS Distortion Overlay</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableScreenJitter" ${this.settings.enableScreenJitter ? 'checked' : ''}> Screen Jitter / Vibration Effect</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableTvNoise" ${this.settings.enableTvNoise ? 'checked' : ''}> Old TV Canvas Grain Noise</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableHeartbeat" ${this.settings.enableHeartbeat ? 'checked' : ''}> Typing Panic Red Glow Effect</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableShadowEntity" ${this.settings.enableShadowEntity ? 'checked' : ''}> Shadow Stalker Entity Events (Eyes in Dark)</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableCorruptedText" ${this.settings.enableCorruptedText ? 'checked' : ''}> Corrupted Text Glitches on Hover</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableWarningTexts" ${this.settings.enableWarningTexts ? 'checked' : ''}> Random Entity Warning Popups</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableBloodSplatter" ${this.settings.enableBloodSplatter ? 'checked' : ''}> Click Blood Splatters Effect</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableBloodText" ${this.settings.enableBloodText ? 'checked' : ''}> Red Dripping Text Shadow Effect</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableBloodFont" ${this.settings.enableBloodFont ? 'checked' : ''}> Creepster Horror Font</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableCursorTrail" ${this.settings.enableCursorTrail ? 'checked' : ''}> Blood Cursor Particle Trail</label>
      </div>
      <div style="margin-bottom: 12px;">
        <label><input type="checkbox" id="enableJumpscares" ${this.settings.enableJumpscares ? 'checked' : ''}> Random Jumpscares</label>
      </div>
      <div style="margin-bottom: 15px;">
        <label>Text & Aura Color: </label>
        <input type="color" id="textColor" value="${this.settings.textColor}">
      </div>
      <div style="margin-bottom: 15px;">
        <label>Optional Warning Sound MP3 URL: </label><br>
        <input type="text" id="warningAudioUrl" value="${this.settings.warningAudioUrl}" style="width: 100%; background: #222; color: #fff; border: 1px solid #444; padding: 5px;">
      </div>
      <div style="margin-bottom: 15px;">
        <label>Jumpscare Image URL: </label><br>
        <input type="text" id="jumpscareImgUrl" value="${this.settings.jumpscareImgUrl}" style="width: 100%; background: #222; color: #fff; border: 1px solid #444; padding: 5px;">
      </div>
      <div style="margin-bottom: 15px;">
        <label>Optional Jumpscare Audio MP3 URL: </label><br>
        <input type="text" id="jumpscareAudioUrl" value="${this.settings.jumpscareAudioUrl}" style="width: 100%; background: #222; color: #fff; border: 1px solid #444; padding: 5px;">
      </div>
      <button id="saveHorrorSettings" style="background: #880000; color: white; border: none; padding: 8px 16px; cursor: pointer; font-weight: bold;">Save Settings</button>
      <span id="saveStatusMsg" style="margin-left: 10px; color: #00ff00; font-weight: bold; display: none;">Saved!</span>
    `;

    panel.querySelector('#testHallucinationBtn').addEventListener('click', () => this.triggerHallucination());
    panel.querySelector('#testJammerBtn').addEventListener('click', () => this.triggerJammer());

    panel.querySelector('#saveHorrorSettings').addEventListener('click', () => {
      this.settings.enableHallucinations = panel.querySelector('#enableHallucinations').checked;
      this.settings.enableJammerSystem = panel.querySelector('#enableJammerSystem').checked;
      this.settings.enableSafeRoom = panel.querySelector('#enableSafeRoom').checked;
      this.settings.enableRain = panel.querySelector('#enableRain').checked;
      this.settings.enableCrtEffect = panel.querySelector('#enableCrtEffect').checked;
      this.settings.enableVhsFilter = panel.querySelector('#enableVhsFilter').checked;
      this.settings.enableScreenJitter = panel.querySelector('#enableScreenJitter').checked;
      this.settings.enableTvNoise = panel.querySelector('#enableTvNoise').checked;
      this.settings.enableHeartbeat = panel.querySelector('#enableHeartbeat').checked;
      this.settings.enableShadowEntity = panel.querySelector('#enableShadowEntity').checked;
      this.settings.enableCorruptedText = panel.querySelector('#enableCorruptedText').checked;
      this.settings.enableWarningTexts = panel.querySelector('#enableWarningTexts').checked;
      this.settings.enableBloodSplatter = panel.querySelector('#enableBloodSplatter').checked;
      this.settings.enableBloodText = panel.querySelector('#enableBloodText').checked;
      this.settings.enableBloodFont = panel.querySelector('#enableBloodFont').checked;
      this.settings.enableCursorTrail = panel.querySelector('#enableCursorTrail').checked;
      this.settings.enableJumpscares = panel.querySelector('#enableJumpscares').checked;
      this.settings.textColor = panel.querySelector('#textColor').value;
      this.settings.warningAudioUrl = panel.querySelector('#warningAudioUrl').value;
      this.settings.jumpscareImgUrl = panel.querySelector('#jumpscareImgUrl').value;
      this.settings.jumpscareAudioUrl = panel.querySelector('#jumpscareAudioUrl').value;
      
      this.saveSettings();

      const msg = panel.querySelector('#saveStatusMsg');
      msg.style.display = 'inline';
      setTimeout(() => { msg.style.display = 'none'; }, 2000);

      if (window.BdApi && BdApi.showToast) {
        BdApi.showToast('Horror settings saved successfully!', { type: 'success' });
      }
    });

    return panel;
  }
}

module.exports = AnimatronicHorrorEffects;
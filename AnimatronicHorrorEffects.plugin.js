/**
 * @name AnimatronicHorrorEffects
 * @author nullcryptid_15798
 * @description Advanced FNAF-inspired horror immersion engine for Discord.
 * @version 3.3.0
 */

const config = {
  quotes: {
    warnings: [
      "IT SEES YOU", "HE IS BEHIND YOU", "DON'T LOOK BACK", "RUN",
      "THEY ARE COMING", "IT'S INSIDE WITH YOU", "TURN AROUND",
      "YOU CANNOT HIDE", "LISTEN...", "SYSTEM FAILURE - ENTITY DETECTED"
    ],
    hallucinations: [
      "ARE THEY REAL?", "DO YOU SEE IT TOO?", "DON'T TRUST YOUR EYES",
      "IT WAS NOT THERE BEFORE", "LOOK CLOSER..."
    ]
  },
  defaults: {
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
  }
};

const buildCSS = (settings) => `
  :root {
    --fnaf-main: ${settings.textColor};
    --fnaf-glow: ${settings.textColor};
    --fnaf-shadow: 0 0 2px var(--fnaf-main), 0 3px 6px rgba(180,0,0,0.8), 0 7px 12px rgba(120,0,0,0.6);
  }

  * { cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="%23ff0000" stroke="%23000000" stroke-width="2"><path d="M3 3l7 18 3-7 7-3z"/></svg>'), auto !important; }

  ${settings.enableScreenJitter ? '#app-mount { animation: vhsJitter 0.3s infinite alternate !important; }' : ''}

  ${settings.enableBloodText ? `
    body, span, p, h1, h2, h3, h4, a, div[class*="name"], div[class*="channel"], 
    div[class*="username"], div[class*="messageContent"], div[class*="header"] {
      ${settings.enableBloodFont ? "font-family: 'Creepster', cursive, sans-serif !important;" : ""}
      color: var(--fnaf-main) !important;
      text-shadow: var(--fnaf-shadow) !important;
    }
  ` : ''}

  ${settings.enableCorruptedText ? `
    div[class*="messageContent"]:hover {
      animation: textCorrupt 0.2s infinite alternate !important;
      letter-spacing: 1.5px !important;
    }
  ` : ''}

  body.fnaf-panic { animation: panicPulse 0.7s infinite alternate !important; }
  body.fnaf-jammed { animation: jammerGlitch 0.1s infinite !important; filter: invert(80%) hue-rotate(180deg) contrast(200%) !important; }
  body.fnaf-safe { filter: brightness(30%) contrast(150%) !important; }
  body.fnaf-choke { animation: chokePulse 0.5s infinite alternate !important; }

  @keyframes chokePulse {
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
  @keyframes textCorrupt {
    0% { transform: skewX(0deg); opacity: 1; }
    50% { transform: skewX(12deg); filter: blur(0.5px); }
    100% { transform: skewX(-8deg); }
  }
  @keyframes vhsJitter {
    0% { transform: translate(0, 0); }
    50% { transform: translate(-1px, 1px); }
    100% { transform: translate(1px, -1px); }
  }
  @keyframes rainAnim {
    0% { background-position: 0px 0px; }
    100% { background-position: 100px 800px; }
  }
  @keyframes crtFlicker {
    0% { opacity: 0.15; }
    50% { opacity: 0.28; }
    100% { opacity: 0.15; }
  }
  @keyframes vhsSweep {
    0% { top: -10%; }
    100% { top: 110%; }
  }
  @keyframes recBlink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.2; }
  }
  @keyframes bloodFade {
    0% { transform: scale(0.3); opacity: 1; }
    100% { transform: scale(1.2); opacity: 0; }
  }

  .fnaf-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .fnaf-hud-panel {
    position: fixed; bottom: 20px; z-index: 99999;
    background: rgba(15, 0, 0, 0.85); border: 2px solid #ff0000;
    padding: 10px 15px; border-radius: 5px; font-family: monospace; text-align: center;
  }
`;

class AnimatronicHorrorEffects {
  constructor() {
    this.nodes = {};
    this.timers = {};
    this.state = {
      isJammed: false,
      isSafe: false,
      oxygen: 100,
      particles: []
    };
    this.settings = BdApi.Data.load('AnimatronicHorrorEffects', 'settings') || { ...config.defaults };
  }

  start() {
    this.injectFont();
    BdApi.DOM.addStyle('fnaf-engine-styles', buildCSS(this.settings));
    
    this.mountOverlays();
    this.bindEvents();
    this.initLoops();
  }

  stop() {
    BdApi.DOM.removeStyle('fnaf-engine-styles');
    Object.values(this.nodes).forEach(n => n?.remove?.());
    Object.values(this.timers).forEach(t => { clearTimeout(t); clearInterval(t); });
    
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    if (this.noiseFrame) cancelAnimationFrame(this.noiseFrame);

    this.unbindEvents();
    this.nodes = {};
    this.timers = {};
  }

  injectFont() {
    if (!this.settings.enableBloodFont) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Creepster&display=swap';
    document.head.appendChild(link);
    this.nodes.font = link;
  }

  mountOverlays() {
    const create = (tag, cls, css = '') => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (css) el.style.cssText = css;
      document.body.appendChild(el);
      return el;
    };

    if (this.settings.enableRain) {
      this.nodes.rain = create('div', 'fnaf-overlay', `
        background-image: linear-gradient(175deg, rgba(255,255,255,0.15) 1px, transparent 1px), radial-gradient(circle, transparent 30%, rgba(20,0,0,0.85) 100%);
        background-size: 70px 200px, 100% 100%; animation: rainAnim 1.2s linear infinite; z-index: 99991;
      `);
    }

    if (this.settings.enableCrtEffect) {
      this.nodes.crt = create('div', 'fnaf-overlay', `
        background: linear-gradient(rgba(18,16,16,0) 50%, rgba(0,0,0,0.4) 50%);
        background-size: 100% 3px; animation: crtFlicker 0.15s infinite; z-index: 99993;
      `);
      this.nodes.rec = create('div', '', `
        position: fixed; top: 15px; right: 25px; color: ${this.settings.textColor};
        font-family: monospace; font-weight: bold; animation: recBlink 1.2s infinite; z-index: 99996;
      `);
      this.nodes.rec.innerText = '● REC - CAM 01';
    }

    if (this.settings.enableTvNoise) {
      const cvs = create('canvas', 'fnaf-overlay', 'opacity: 0.08; z-index: 99992; mix-blend-mode: overlay;');
      cvs.width = cvs.height = 256;
      this.nodes.noise = cvs;
      this.initNoiseCanvas(cvs);
    }

    if (this.settings.enableJammerSystem) this.initJammerUI(create);
    if (this.settings.enableSafeRoom) this.initSafeRoomUI(create);
    if (this.settings.enableCursorTrail) this.initCursorCanvas(create);

    this.nodes.jumpscare = create('div', 'fnaf-overlay', `
      background: black url('${this.settings.jumpscareImgUrl}') center/contain no-repeat;
      z-index: 99999; display: none; opacity: 0.95;
    `);
  }

  initNoiseCanvas(cvs) {
    const ctx = cvs.getContext('2d');
    const draw = () => {
      const img = ctx.createImageData(256, 256);
      const buf = new Uint32Array(img.data.buffer);
      for (let i = 0; i < buf.length; i++) if (Math.random() < 0.5) buf[i] = 0xffffffff;
      ctx.putImageData(img, 0, 0);
      this.noiseFrame = requestAnimationFrame(draw);
    };
    draw();
  }

  initJammerUI(create) {
    const panel = create('div', 'fnaf-hud-panel', 'right: 20px;');
    panel.innerHTML = `
      <div id="jStat" style="color:#ff3333;font-weight:bold;margin-bottom:5px;">SYSTEM STATUS: OK</div>
      <button id="jBtn" style="background:#550000;color:#fff;border:1px solid #ff0000;padding:4px 8px;cursor:pointer;">HOLD TO OVERRIDE</button>
    `;
    this.nodes.jammer = panel;

    const btn = panel.querySelector('#jBtn');
    let timer = null;
    btn.onmousedown = () => {
      if (!this.state.isJammed) return;
      btn.innerText = 'FIXING...';
      timer = setTimeout(() => {
        this.state.isJammed = false;
        document.body.classList.remove('fnaf-jammed');
        panel.querySelector('#jStat').innerText = 'SYSTEM STATUS: OK';
        panel.querySelector('#jStat').style.color = '#00ff00';
        btn.innerText = 'HOLD TO OVERRIDE';
      }, 1500);
    };
    btn.onmouseup = () => { clearTimeout(timer); if (this.state.isJammed) btn.innerText = 'HOLD TO OVERRIDE'; };
  }

  initSafeRoomUI(create) {
    const panel = create('div', 'fnaf-hud-panel', 'left: 20px; border-color: #00ff00; color: #00ff00;');
    panel.innerHTML = `
      <div style="font-weight:bold;">SAFE ROOM</div>
      <div id="o2Val" style="margin: 4px 0;">O2: 100%</div>
      <button id="sBtn" style="background:#005500;color:#fff;border:1px solid #00ff00;padding:4px 8px;cursor:pointer;">HIDE IN ROOM</button>
    `;
    this.nodes.safeRoom = panel;

    const btn = panel.querySelector('#sBtn');
    btn.onclick = () => {
      this.state.isSafe = !this.state.isSafe;
      btn.innerText = this.state.isSafe ? 'LEAVE ROOM' : 'HIDE IN ROOM';
      btn.style.background = this.state.isSafe ? '#880000' : '#005500';
      document.body.classList.toggle('fnaf-safe', this.state.isSafe);
    };

    this.timers.o2 = setInterval(() => {
      this.state.oxygen = this.state.isSafe 
        ? Math.max(0, this.state.oxygen - 4) 
        : Math.min(100, this.state.oxygen + 6);

      const el = panel.querySelector('#o2Val');
      if (el) {
        el.innerText = `O2: ${this.state.oxygen}%`;
        el.style.color = this.state.oxygen < 30 ? '#ff0000' : '#00ff00';
      }
      document.body.classList.toggle('fnaf-choke', this.state.oxygen < 30);
    }, 1000);
  }

  initCursorCanvas(create) {
    const cvs = create('canvas', 'fnaf-overlay', 'z-index: 99995;');
    cvs.width = window.innerWidth; cvs.height = window.innerHeight;
    this.nodes.cursorCvs = cvs;
    const ctx = cvs.getContext('2d');

    const render = () => {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      for (let i = this.state.particles.length - 1; i >= 0; i--) {
        const p = this.state.particles[i];
        p.x += p.vx; p.y += p.vy; p.a -= 0.025;
        if (p.a <= 0) { this.state.particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      this.animFrame = requestAnimationFrame(render);
    };
    render();
  }

  bindEvents() {
    this.handlers = {
      click: (e) => {
        if (this.settings.enableClickGlitches && Math.random() < 0.2) {
          document.body.style.filter = 'invert(100%)';
          setTimeout(() => document.body.style.filter = '', 60);
        }
        if (this.settings.enableBloodSplatter) {
          const spl = document.createElement('div');
          spl.style.cssText = `
            position: fixed; top: ${e.clientY - 25}px; left: ${e.clientX - 25}px; width: 50px; height: 50px;
            background: radial-gradient(circle, rgba(180,0,0,0.9) 0%, transparent 70%); border-radius: 50%;
            pointer-events: none; z-index: 99998; animation: bloodFade 1s forwards;
          `;
          document.body.appendChild(spl);
          setTimeout(() => spl.remove(), 1000);
        }
      },
      mousemove: (e) => {
        if (!this.settings.enableCursorTrail) return;
        for (let i = 0; i < 2; i++) {
          this.state.particles.push({
            x: e.clientX, y: e.clientY, s: Math.random() * 3 + 2,
            vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 + 1,
            a: 1, c: this.settings.textColor
          });
        }
      },
      focusin: (e) => {
        if (e.target?.matches?.('div[class*="slateContainer"], textarea, input')) {
          document.body.classList.add('fnaf-panic');
        }
      },
      focusout: () => document.body.classList.remove('fnaf-panic')
    };

    Object.entries(this.handlers).forEach(([evt, fn]) => document.addEventListener(evt, fn));
  }

  unbindEvents() {
    if (this.handlers) {
      Object.entries(this.handlers).forEach(([evt, fn]) => document.removeEventListener(evt, fn));
    }
  }

  initLoops() {
    const rand = (min, max) => Math.floor(Math.random() * (max - min)) + min;

    if (this.settings.enableJumpscares) {
      const jLoop = () => {
        this.timers.jumpscare = setTimeout(() => {
          if (this.nodes.jumpscare) {
            this.nodes.jumpscare.style.display = 'block';
            setTimeout(() => this.nodes.jumpscare.style.display = 'none', 200);
          }
          jLoop();
        }, rand(15000, 35000));
      };
      jLoop();
    }

    if (this.settings.enableJammerSystem) {
      const jamLoop = () => {
        this.timers.jammer = setTimeout(() => {
          this.state.isJammed = true;
          document.body.classList.add('fnaf-jammed');
          if (this.nodes.jammer) {
            const st = this.nodes.jammer.querySelector('#jStat');
            if (st) { st.innerText = '⚠️ CRITICAL JAM'; st.style.color = '#ff0000'; }
          }
          jamLoop();
        }, rand(25000, 50000));
      };
      jamLoop();
    }
  }

  getSettingsPanel() {
    const panel = document.createElement('div');
    panel.style.padding = '10px';
    panel.style.color = '#fff';

    const buildCheckbox = (key, label) => `
      <div style="margin-bottom: 8px;">
        <label><input type="checkbox" id="${key}" ${this.settings[key] ? 'checked' : ''}> ${label}</label>
      </div>
    `;

    panel.innerHTML = `
      <h2 style="color: #ff3333; margin-bottom: 15px;">Animatronic Horror Engine Settings</h2>
      ${buildCheckbox('enableRain', 'Animated Rain & Vignette')}
      ${buildCheckbox('enableCrtEffect', 'Static Camera CRT Effect')}
      ${buildCheckbox('enableVhsFilter', 'Retro VHS Scanlines')}
      ${buildCheckbox('enableTvNoise', 'TV Canvas Noise')}
      ${buildCheckbox('enableJumpscares', 'Random Jumpscares')}
      ${buildCheckbox('enableJammerSystem', 'Interactive System Jammer')}
      ${buildCheckbox('enableSafeRoom', 'Safe Room & Oxygen System')}
      ${buildCheckbox('enableCursorTrail', 'Blood Cursor Trail')}
      ${buildCheckbox('enableBloodSplatter', 'Click Blood Splatter')}
      <br>
      <button id="fnafSave" style="background: #880000; color: white; border: none; padding: 6px 14px; cursor: pointer; font-weight: bold;">Save & Apply</button>
    `;

    panel.querySelector('#fnafSave').onclick = () => {
      const inputs = panel.querySelectorAll('input[type="checkbox"]');
      inputs.forEach(i => this.settings[i.id] = i.checked);
      BdApi.Data.save('AnimatronicHorrorEffects', 'settings', this.settings);
      this.stop();
      this.start();
      BdApi.showToast('Settings saved!', { type: 'success' });
    };

    return panel;
  }
}

module.exports = AnimatronicHorrorEffects;
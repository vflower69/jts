if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
    (() => {
      'use strict';

      /* =========================================================================
       * 1. PROCEDURAL WEB AUDIO API SOUND ENGINE (Zero external files)
       * ========================================================================= */
      class CartoonAudio {
        constructor() {
          this.ctx = null;
          this.muted = false;
          this.masterGain = null;
        }

        unlock() {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 0.42;
            this.masterGain.connect(this.ctx.destination);
          }
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        }

        setMuted(muted) {
          this.muted = muted;
          if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(muted ? 0 : 0.42, this.ctx.currentTime);
          }
        }

        toggleMute() {
          this.setMuted(!this.muted);
          return this.muted;
        }

        // Pan whoosh + cartoon upward whistle
        playFlip(hasAirbornePancakes = false) {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;

          // Filtered white noise whoosh
          const bufferSize = Math.floor(this.ctx.sampleRate * 0.16);
          const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
          }
          const noise = this.ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(320, now);
          filter.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
          filter.Q.value = 2.4;

          const noiseGain = this.ctx.createGain();
          noiseGain.gain.setValueAtTime(0.45, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(this.masterGain);
          noise.start(now);

          // Cartoon slide whistle if pancakes were launched!
          if (hasAirbornePancakes) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(1180, now + 0.22);

            gain.gain.setValueAtTime(0.01, now);
            gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.25);
          }
        }

        // Squishy low-pass resonant thud + happy pop
        playCatch(combo = 1, isGolden = false) {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;
          const pitchBoost = Math.min(combo * 28, 340);

          // Squish thud
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(175 + pitchBoost * 0.4, now);
          osc.frequency.exponentialRampToValueAtTime(68, now + 0.12);

          gain.gain.setValueAtTime(0.55, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.15);

          // Happy pop overtone
          const pop = this.ctx.createOscillator();
          const popGain = this.ctx.createGain();
          pop.type = 'sine';
          const baseFreq = (isGolden ? 660 : 440) + pitchBoost;
          pop.frequency.setValueAtTime(baseFreq, now + 0.02);
          pop.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.13);

          popGain.gain.setValueAtTime(0.26, now + 0.02);
          popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

          pop.connect(popGain);
          popGain.connect(this.masterGain);
          pop.start(now + 0.02);
          pop.stop(now + 0.16);
        }

        // Sparkly arpeggio chime for Butter / Syrup
        playPowerup(isSyrup = false) {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;
          const notes = isSyrup ? [440, 554.37, 659.25, 880, 1108.73] : [523.25, 659.25, 783.99, 1046.5, 1318.5];
          notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
            const t = now + idx * 0.055;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.26, t + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(t);
            osc.stop(t + 0.25);
          });
        }

        // Dual-oscillator pitch-bent squeaky rubber chicken toy!
        playRubberChicken() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;

          // Squeak inhale + hilarious long chaotic exhale squawk
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc1.type = 'sawtooth';
          osc2.type = 'square';

          // Pitch contour: sharp squeak up, warble, then comical drop
          osc1.frequency.setValueAtTime(520, now);
          osc1.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
          osc1.frequency.linearRampToValueAtTime(1240, now + 0.16);
          osc1.frequency.linearRampToValueAtTime(1420, now + 0.24);
          osc1.frequency.exponentialRampToValueAtTime(340, now + 0.52);

          osc2.frequency.setValueAtTime(532, now);
          osc2.frequency.exponentialRampToValueAtTime(1510, now + 0.08);
          osc2.frequency.linearRampToValueAtTime(1210, now + 0.16);
          osc2.frequency.linearRampToValueAtTime(1450, now + 0.24);
          osc2.frequency.exponentialRampToValueAtTime(325, now + 0.52);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1400, now);
          filter.Q.value = 3.2;

          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.45, now + 0.03);
          gain.gain.setValueAtTime(0.4, now + 0.26);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.55);
          osc2.stop(now + 0.55);
        }

        // Angry Bacon Sizzle
        playSizzle() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;
          const bufferSize = Math.floor(this.ctx.sampleRate * 0.28);
          const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.35 ? 1 : 0.2);
          }

          const noise = this.ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(2400, now);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.32, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

          noise.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          noise.start(now);
        }

        // Toaster crash / Burnt toast metallic boing + comical descending slide
        playHazardHit(isToaster = true) {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;

          // Metallic spring boing
          const boing = this.ctx.createOscillator();
          const mod = this.ctx.createOscillator();
          const modGain = this.ctx.createGain();
          const gain = this.ctx.createGain();

          boing.type = isToaster ? 'square' : 'sawtooth';
          boing.frequency.setValueAtTime(isToaster ? 290 : 210, now);
          boing.frequency.exponentialRampToValueAtTime(72, now + 0.45);

          mod.type = 'sine';
          mod.frequency.setValueAtTime(28, now);
          modGain.gain.setValueAtTime(45, now);

          mod.connect(modGain);
          modGain.connect(boing.frequency);

          gain.gain.setValueAtTime(0.42, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

          boing.connect(gain);
          gain.connect(this.masterGain);

          boing.start(now);
          mod.start(now);
          boing.stop(now + 0.47);
          mod.stop(now + 0.47);
        }

        // Sad cartoon brass trombone slide on Game Over
        playGameOver() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;

          const now = this.ctx.currentTime;
          const notes = [311.13, 293.66, 277.18, 261.63]; // Eb4 -> D4 -> Db4 -> C4
          notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            const start = now + i * 0.26;
            const dur = i === 3 ? 0.65 : 0.23;

            osc.frequency.setValueAtTime(freq, start);
            if (i === 3) {
              osc.frequency.linearRampToValueAtTime(freq * 0.84, start + dur);
            }

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(950, start);

            gain.gain.setValueAtTime(0.01, start);
            gain.gain.linearRampToValueAtTime(0.32, start + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);
            osc.start(start);
            osc.stop(start + dur + 0.02);
          });
        }
      }

      const audio = new CartoonAudio();

      /* =========================================================================
       * 2. CANVAS, DPR SCALING & RESPONSIVE LAYOUT SYSTEM
       * ========================================================================= */
      const container = document.getElementById('game-container');
      const canvas = document.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d');

      const layout = {
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: Math.min(window.devicePixelRatio || 1, 2.5),
        scale: 1,
        isPortrait: false,
        floorY: 0,
        chuteY: 0,
        panBaseY: 0,
        panWidth: 120,
        panHeight: 22
      };

      function updateLayoutMetrics() {
        const rect = container.getBoundingClientRect();
        layout.width = Math.max(280, rect.width);
        layout.height = Math.max(320, rect.height);
        layout.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        layout.isPortrait = layout.height > layout.width;

        canvas.width = Math.round(layout.width * layout.dpr);
        canvas.height = Math.round(layout.height * layout.dpr);
        ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);

        // Adaptive scale factor based on shorter & wider dimensions
        const minDim = Math.min(layout.width, layout.height);
        layout.scale = Math.max(0.68, Math.min(1.35, minDim / 640));

        layout.chuteY = Math.max(66, layout.height * 0.11);
        layout.floorY = layout.height - Math.max(34, layout.height * 0.055);
        layout.panBaseY = layout.floorY - 68 * layout.scale;

        // Pan scales proportionally with viewport width so mobile & desktop feel equally fair
        layout.panWidth = Math.max(88, Math.min(165, layout.width * (layout.isPortrait ? 0.24 : 0.15)));
        layout.panHeight = 20 * layout.scale;
      }

      const resizeObserver = new ResizeObserver(() => {
        updateLayoutMetrics();
        if (state.chef) {
          state.chef.x = Math.max(layout.panWidth * 0.6, Math.min(layout.width - layout.panWidth * 0.6, state.chef.x));
        }
      });
      resizeObserver.observe(container);
      window.addEventListener('resize', updateLayoutMetrics);
      window.addEventListener('orientationchange', () => setTimeout(updateLayoutMetrics, 80));

      /* =========================================================================
       * 3. GAME STATE & ENTITIES
       * ========================================================================= */
      const HIGH_SCORE_KEY = 'pancake_panic_best_v1';

      const state = {
        mode: 'START', // 'START' | 'PLAYING' | 'GAMEOVER'
        score: 0,
        bestScore: parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10) || 0,
        combo: 1,
        comboTimer: 0,
        lives: 5,
        maxLives: 5,
        tallestStack: 0,
        elapsed: 0,
        spawnTimer: 0.6,
        shakeTime: 0,
        shakeIntensity: 0,
        butterTimer: 0,
        syrupTimer: 0,
        syrupSplashes: [],
        chuteX: 0.5,
        chuteTargetX: 0.5,
        chuteSquash: 0,
        chef: {
          x: 0,
          targetX: 0,
          vx: 0,
          flipAnim: 0,       // 0 to 1 during flip swing
          flipCooldown: 0,
          squashX: 1,
          squashY: 1,
          expression: 'happy', // 'happy' | 'wow' | 'ouch' | 'fever'
          exprTimer: 0,
          panTilt: 0
        },
        stack: [],           // Caught pancakes stacked on the pan!
        items: [],           // Falling or airborne items
        particles: [],
        popups: []
      };

      /* =========================================================================
       * 4. UI REFERENCES & HELPERS
       * ========================================================================= */
      const hudScore = document.getElementById('hud-score');
      const hudBest = document.getElementById('hud-best');
      const hudCombo = document.getElementById('hud-combo');
      const comboPill = document.getElementById('combo-pill');
      const scorePill = document.getElementById('score-pill');
      const hudLives = document.getElementById('hud-lives');
      const muteBtn = document.getElementById('mute-btn');
      const flipActionBtn = document.getElementById('flip-action-btn');

      const butterBar = document.getElementById('butter-bar');
      const butterFill = document.getElementById('butter-fill');
      const syrupBar = document.getElementById('syrup-bar');
      const syrupFill = document.getElementById('syrup-fill');

      const startOverlay = document.getElementById('start-overlay');
      const gameoverOverlay = document.getElementById('gameover-overlay');
      const startBtn = document.getElementById('start-btn');
      const restartBtn = document.getElementById('restart-btn');

      const finalScoreEl = document.getElementById('final-score');
      const finalBestEl = document.getElementById('final-best');
      const finalStackEl = document.getElementById('final-stack');
      const rankTitleEl = document.getElementById('rank-title');

      hudBest.textContent = state.bestScore.toLocaleString();

      function updateHUD() {
        hudScore.textContent = state.score.toLocaleString();
        hudBest.textContent = state.bestScore.toLocaleString();

        if (state.combo > 1) {
          comboPill.classList.add('active');
          hudCombo.textContent = `${state.combo}x`;
        } else {
          comboPill.classList.remove('active');
        }

        const hearts = hudLives.querySelectorAll('.heart');
        hearts.forEach((el, idx) => {
          el.classList.toggle('lost', idx >= state.lives);
        });

        if (state.butterTimer > 0) {
          butterBar.style.display = 'flex';
          butterFill.style.width = `${Math.max(0, Math.min(100, (state.butterTimer / 7) * 100))}%`;
        } else {
          butterBar.style.display = 'none';
        }

        if (state.syrupTimer > 0) {
          syrupBar.style.display = 'flex';
          syrupFill.style.width = `${Math.max(0, Math.min(100, (state.syrupTimer / 6.5) * 100))}%`;
        } else {
          syrupBar.style.display = 'none';
        }
      }

      function addScore(points, x, y, label, color = '#FF6B2B') {
        const butterMult = state.butterTimer > 0 ? 2 : 1;
        const total = Math.round(points * state.combo * butterMult);
        state.score += total;

        if (state.score > state.bestScore) {
          state.bestScore = state.score;
          try {
            localStorage.setItem(HIGH_SCORE_KEY, String(state.bestScore));
          } catch (_) {}
        }

        scorePill.classList.remove('pop');
        void scorePill.offsetWidth;
        scorePill.classList.add('pop');

        spawnPopup(`${label} +${total}`, x, y, color);
        updateHUD();
      }

      function spawnPopup(text, x, y, color = '#FF6B2B') {
        state.popups.push({
          text,
          x,
          y,
          vy: -78 * layout.scale,
          life: 1.05,
          maxLife: 1.05,
          color,
          scale: 0.4
        });
      }

      function spawnParticles(x, y, colors, count = 14, speedMult = 1) {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (70 + Math.random() * 210) * layout.scale * speedMult;
          state.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60 * layout.scale,
            size: (4 + Math.random() * 6) * layout.scale,
            color: colors[i % colors.length],
            life: 0.45 + Math.random() * 0.4,
            maxLife: 0.85,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 12,
            shape: Math.random() > 0.4 ? 'circle' : 'rect'
          });
        }
      }

      function triggerShake(intensity = 8, duration = 0.22) {
        state.shakeIntensity = Math.max(state.shakeIntensity, intensity * layout.scale);
        state.shakeTime = Math.max(state.shakeTime, duration);
      }

      function getRankTitle(score, stack) {
        if (score >= 8000 || stack >= 22) return '👑 Supreme Flapjack Overlord';
        if (score >= 4500 || stack >= 15) return '🏆 Grandmaster Griddle Wizard';
        if (score >= 2200 || stack >= 10) return '🥞 Golden Batter Baron';
        if (score >= 900 || stack >= 6) return '🍁 Syrup Squire';
        return '🍞 Burnt Toast Rookie';
      }

      /* =========================================================================
       * 5. GAME FLOW & FLIP MECHANICS
       * ========================================================================= */
      function resetGame() {
        updateLayoutMetrics();
        state.mode = 'PLAYING';
        state.score = 0;
        state.combo = 1;
        state.comboTimer = 0;
        state.lives = state.maxLives;
        state.tallestStack = 0;
        state.elapsed = 0;
        state.spawnTimer = 0.35;
        state.shakeTime = 0;
        state.butterTimer = 0;
        state.syrupTimer = 0;
        state.syrupSplashes = [];
        state.chuteX = 0.5;
        state.chuteTargetX = 0.5;

        state.chef.x = layout.width * 0.5;
        state.chef.targetX = layout.width * 0.5;
        state.chef.vx = 0;
        state.chef.flipAnim = 0;
        state.chef.flipCooldown = 0;
        state.chef.squashX = 1;
        state.chef.squashY = 1;
        state.chef.expression = 'happy';
        state.chef.panTilt = 0;

        state.stack = [];
        state.items = [];
        state.particles = [];
        state.popups = [];

        startOverlay.classList.add('hidden');
        gameoverOverlay.classList.add('hidden');
        flipActionBtn.classList.add('visible');
        updateHUD();
      }

      function endGame() {
        state.mode = 'GAMEOVER';
        flipActionBtn.classList.remove('visible');
        audio.playGameOver();

        finalScoreEl.textContent = state.score.toLocaleString();
        finalBestEl.textContent = state.bestScore.toLocaleString();
        finalStackEl.textContent = state.tallestStack;
        rankTitleEl.textContent = getRankTitle(state.score, state.tallestStack);

        gameoverOverlay.classList.remove('hidden');
      }

      function triggerPanFlip() {
        if (state.mode !== 'PLAYING') return;
        audio.unlock();

        if (state.chef.flipCooldown > 0) return;
        state.chef.flipAnim = 1.0;
        state.chef.flipCooldown = 0.24;
        state.chef.squashX = 0.82;
        state.chef.squashY = 1.24;
        state.chef.expression = 'wow';
        state.chef.exprTimer = 0.45;

        const panX = state.chef.x;
        const panY = layout.panBaseY;
        let launchedSomething = false;

        // 1. Launch any stacked pancakes up into the air to toast them golden-brown!
        if (state.stack.length > 0) {
          launchedSomething = true;
          const count = state.stack.length;
          state.stack.forEach((p, idx) => {
            const spread = (idx - (count - 1) / 2) * 34 * layout.scale;
            state.items.push({
              type: 'pancake',
              x: panX + p.offsetX,
              y: panY - (idx + 1) * (13 * layout.scale),
              vx: spread + state.chef.vx * 0.22,
              vy: -(660 + idx * 42) * layout.scale,
              radius: 28 * layout.scale,
              rot: 0,
              vrot: (idx % 2 === 0 ? 1 : -1) * 11.5,
              cookLevel: Math.min(2, p.cookLevel + 1), // 0 = normal, 1 = golden, 2 = super crispy golden!
              isFlippedAirborne: true,
              wobblePhase: Math.random() * Math.PI * 2,
              squashX: 1.25,
              squashY: 0.75
            });
          });
          state.stack = [];
          spawnPopup('FLAPJACK FLIP!', panX, panY - 48 * layout.scale, '#FFB800');
          spawnParticles(panX, panY - 12 * layout.scale, ['#FFD23F', '#FFF3D6', '#FF8C42'], 12, 0.9);
        }

        // 2. Deflect nearby falling hazards or launch Rubber Chickens at turbo speed!
        const reachX = layout.panWidth * 0.85;
        const reachY = 85 * layout.scale;
        state.items.forEach((item) => {
          if (item.deflected) return;
          if (Math.abs(item.x - panX) < reachX && Math.abs(item.y - panY) < reachY) {
            if (item.type === 'toaster' || item.type === 'burnt') {
              item.deflected = true;
              item.vy = -780 * layout.scale;
              item.vx = (item.x >= panX ? 1 : -1) * 440 * layout.scale;
              item.vrot = (item.x >= panX ? 1 : -1) * 18;
              launchedSomething = true;
              addScore(150, item.x, item.y - 20, 'SMASH DEFLECT!', '#18B8A8');
              spawnParticles(item.x, item.y, ['#18B8A8', '#FFD23F', '#FFF'], 14, 1.1);
              triggerShake(6, 0.16);
            } else if (item.type === 'chicken') {
              item.deflected = true;
              item.vy = -880 * layout.scale;
              item.vx = (Math.random() > 0.5 ? 1 : -1) * 520 * layout.scale;
              item.vrot = 22;
              launchedSomething = true;
              audio.playRubberChicken();
              addScore(350, item.x, item.y - 24, 'MEGA SQUEAK!!', '#FF4D79');
              spawnParticles(item.x, item.y, ['#FF4D79', '#FFD23F', '#FFF'], 18, 1.3);
              triggerShake(8, 0.2);
            }
          }
        });

        audio.playFlip(launchedSomething);
      }

      /* =========================================================================
       * 6. INPUT HANDLERS (Mouse, Keyboard, Touch Drag & Tap)
       * ========================================================================= */
      const keys = { left: false, right: false };
      let activePointerId = null;
      let pointerDownX = 0;
      let pointerDownY = 0;
      let pointerDownTime = 0;
      let pointerMoved = false;

      window.addEventListener('keydown', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (state.mode === 'PLAYING') {
            e.preventDefault();
            triggerPanFlip();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      });

      // Mouse hover movement on desktop
      canvas.addEventListener('mousemove', (e) => {
        if (state.mode !== 'PLAYING') return;
        const rect = canvas.getBoundingClientRect();
        state.chef.targetX = e.clientX - rect.left;
      });

      // Pointer events unify touch drag/tap & mouse click
      canvas.addEventListener('pointerdown', (e) => {
        audio.unlock();
        if (state.mode !== 'PLAYING') return;
        activePointerId = e.pointerId;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        pointerDownTime = performance.now();
        pointerMoved = false;

        const rect = canvas.getBoundingClientRect();
        state.chef.targetX = e.clientX - rect.left;

        // Desktop left-click immediately flips
        if (e.pointerType === 'mouse' && e.button === 0) {
          triggerPanFlip();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (state.mode !== 'PLAYING') return;
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        const rect = canvas.getBoundingClientRect();
        state.chef.targetX = e.clientX - rect.left;

        if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 14) {
          pointerMoved = true;
        }
      });

      canvas.addEventListener('pointerup', (e) => {
        if (e.pointerId === activePointerId) {
          const dt = performance.now() - pointerDownTime;
          // Quick tap on touch screens triggers a flip!
          if (e.pointerType !== 'mouse' && !pointerMoved && dt < 280 && state.mode === 'PLAYING') {
            triggerPanFlip();
          }
          activePointerId = null;
        }
      });

      canvas.addEventListener('pointercancel', () => {
        activePointerId = null;
      });

      flipActionBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        triggerPanFlip();
      });

      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.unlock();
        const isMuted = audio.toggleMute();
        muteBtn.textContent = isMuted ? '🔇' : '🔊';
      });

      startBtn.addEventListener('click', () => {
        audio.unlock();
        resetGame();
      });

      restartBtn.addEventListener('click', () => {
        audio.unlock();
        resetGame();
      });

      /* =========================================================================
       * 7. SPAWNER & PHYSICS UPDATE
       * ========================================================================= */
      function spawnItem() {
        const margin = Math.max(46, layout.width * 0.08);
        const chuteWorldX = margin + state.chuteX * (layout.width - margin * 2);

        // Difficulty ramp
        const diff = Math.min(1, state.elapsed / 95);
        const r = Math.random();

        let type = 'pancake';
        if (r < 0.48) {
          type = 'pancake';
        } else if (r < 0.65) {
          type = 'bacon';
        } else if (r < 0.76) {
          type = 'butter';
        } else if (r < 0.84) {
          type = 'syrup';
        } else if (r < 0.90) {
          type = 'chicken';
        } else if (r < 0.95 + diff * 0.02) {
          type = 'burnt';
        } else {
          type = 'toaster';
        }

        // Prevent too many hazards in first 5 seconds
        if (state.elapsed < 5 && (type === 'toaster' || type === 'burnt')) {
          type = 'pancake';
        }

        const baseRadius = (type === 'toaster' ? 27 : type === 'chicken' ? 26 : 25) * layout.scale;
        const speedScale = (1 + diff * 0.55) * layout.scale;

        state.items.push({
          type,
          x: chuteWorldX + (Math.random() - 0.5) * 24 * layout.scale,
          y: layout.chuteY + 18 * layout.scale,
          vx: (Math.random() - 0.5) * 95 * layout.scale,
          vy: (165 + Math.random() * 85) * speedScale,
          radius: baseRadius,
          rot: (Math.random() - 0.5) * 0.5,
          vrot: (Math.random() - 0.5) * (type === 'bacon' ? 7 : 3.5),
          cookLevel: 0,
          isFlippedAirborne: false,
          deflected: false,
          wobblePhase: Math.random() * Math.PI * 2,
          squashX: 1,
          squashY: 1
        });

        state.chuteSquash = 1.0;
        state.chuteTargetX = 0.1 + Math.random() * 0.8;
      }

      function loseLife(x, y, reason) {
        state.lives = Math.max(0, state.lives - 1);
        state.combo = 1;
        state.comboTimer = 0;
        state.chef.expression = 'ouch';
        state.chef.exprTimer = 0.65;
        triggerShake(10, 0.25);
        spawnPopup(reason, x, y, '#FF4D79');
        updateHUD();

        if (state.lives <= 0) {
          endGame();
        }
      }

      function update(dt) {
        // Animate background splashes & particles even on overlays
        for (let i = state.syrupSplashes.length - 1; i >= 0; i--) {
          state.syrupSplashes[i].life -= dt;
          if (state.syrupSplashes[i].life <= 0) state.syrupSplashes.splice(i, 1);
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          p.vy += 520 * layout.scale * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
        }

        for (let i = state.popups.length - 1; i >= 0; i--) {
          const pop = state.popups[i];
          pop.life -= dt;
          if (pop.life <= 0) {
            state.popups.splice(i, 1);
            continue;
          }
          pop.y += pop.vy * dt;
          pop.vy *= 0.94;
          pop.scale += (1 - pop.scale) * Math.min(1, dt * 16);
        }

        if (state.shakeTime > 0) {
          state.shakeTime = Math.max(0, state.shakeTime - dt);
        }

        if (state.mode !== 'PLAYING') return;

        state.elapsed += dt;

        // Timers
        if (state.butterTimer > 0) {
          state.butterTimer = Math.max(0, state.butterTimer - dt);
          if (state.butterTimer === 0) updateHUD();
        }
        if (state.syrupTimer > 0) {
          state.syrupTimer = Math.max(0, state.syrupTimer - dt);
          if (state.syrupTimer === 0) updateHUD();
        }
        if (state.combo > 1) {
          state.comboTimer -= dt;
          if (state.comboTimer <= 0) {
            state.combo = 1;
            updateHUD();
          }
        }
        if (state.butterTimer > 0 || state.syrupTimer > 0) {
          updateHUD();
        }

        // Ceiling Chute movement
        state.chuteX += (state.chuteTargetX - state.chuteX) * Math.min(1, dt * 3.8);
        state.chuteSquash = Math.max(0, state.chuteSquash - dt * 4.5);

        // Spawn cadence
        const slowMoFactor = state.syrupTimer > 0 ? 0.52 : 1.0;
        const diff = Math.min(1, state.elapsed / 95);
        state.spawnTimer -= dt * slowMoFactor;
        if (state.spawnTimer <= 0) {
          spawnItem();
          state.spawnTimer = Math.max(0.38, (1.05 - diff * 0.52) * (0.85 + Math.random() * 0.3));
        }

        // Chef horizontal movement
        const speedBoost = state.butterTimer > 0 ? 1.55 : 1.0;
        const keySpeed = layout.width * 0.95 * speedBoost;
        if (keys.left) state.chef.targetX -= keySpeed * dt;
        if (keys.right) state.chef.targetX += keySpeed * dt;

        const halfPan = layout.panWidth * 0.55;
        state.chef.targetX = Math.max(halfPan, Math.min(layout.width - halfPan, state.chef.targetX));

        const prevX = state.chef.x;
        const responsiveness = state.butterTimer > 0 ? 22 : 15;
        state.chef.x += (state.chef.targetX - state.chef.x) * Math.min(1, dt * responsiveness);
        state.chef.vx = (state.chef.x - prevX) / Math.max(0.001, dt);

        // Chef animations & squash recovery
        if (state.chef.flipAnim > 0) {
          state.chef.flipAnim = Math.max(0, state.chef.flipAnim - dt * 4.2);
        }
        if (state.chef.flipCooldown > 0) {
          state.chef.flipCooldown = Math.max(0, state.chef.flipCooldown - dt);
        }
        if (state.chef.exprTimer > 0) {
          state.chef.exprTimer -= dt;
          if (state.chef.exprTimer <= 0) {
            state.chef.expression = state.butterTimer > 0 ? 'fever' : 'happy';
          }
        }
        state.chef.squashX += (1 - state.chef.squashX) * Math.min(1, dt * 12);
        state.chef.squashY += (1 - state.chef.squashY) * Math.min(1, dt * 12);
        state.chef.panTilt = Math.max(-0.26, Math.min(0.26, state.chef.vx * 0.00028));

        // Update stacked pancakes wobble physics
        state.stack.forEach((p, idx) => {
          const targetOffset = -state.chef.vx * 0.014 * (idx + 1) * 0.55;
          const clampedTarget = Math.max(-26 * layout.scale, Math.min(26 * layout.scale, targetOffset));
          p.offsetX += (clampedTarget - p.offsetX) * Math.min(1, dt * 10);
          p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
          p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);
        });

        // Update falling/airborne items
        const panCatchY = layout.panBaseY - state.stack.length * (11 * layout.scale);
        const catchHalfW = layout.panWidth * 0.54;

        for (let i = state.items.length - 1; i >= 0; i--) {
          const item = state.items[i];
          const itemTimeScale = item.isFlippedAirborne || item.deflected ? 1.0 : slowMoFactor;

          // Gravity
          const grav = (item.type === 'chicken' ? 420 : 510) * layout.scale;
          item.vy += grav * dt * itemTimeScale;

          // Wiggle for Angry Bacon & Rubber Chicken
          item.wobblePhase += dt * (item.type === 'bacon' ? 14 : 7);
          if (item.type === 'bacon' && !item.deflected) {
            item.vx += Math.sin(item.wobblePhase) * 260 * layout.scale * dt;
          }

          item.x += item.vx * dt * itemTimeScale;
          item.y += item.vy * dt * itemTimeScale;
          item.rot += item.vrot * dt * itemTimeScale;

          // Bounce off side walls so items stay playful inside the screen
          if (item.x < item.radius + 8 && item.vx < 0) {
            item.x = item.radius + 8;
            item.vx *= -0.78;
          } else if (item.x > layout.width - item.radius - 8 && item.vx > 0) {
            item.x = layout.width - item.radius - 8;
            item.vx *= -0.78;
          }

          // Check Pan Catch / Collision (only when descending)
          const withinX = Math.abs(item.x - state.chef.x) <= catchHalfW + item.radius * 0.45;
          const withinY = item.vy > 0 && item.y + item.radius * 0.55 >= panCatchY && item.y - item.radius * 0.5 <= layout.panBaseY + 18 * layout.scale;

          if (withinX && withinY && !item.deflected) {
            handleItemCatch(item);
            state.items.splice(i, 1);
            continue;
          }

          // Floor collision
          if (item.y - item.radius > layout.floorY + 18) {
            if (!item.deflected) {
              if (item.type === 'pancake') {
                audio.playCatch(1, false);
                spawnParticles(item.x, layout.floorY, ['#E6A15C', '#FFF3D6'], 8, 0.6);
                loseLife(item.x, layout.floorY - 24, 'SPLAT! -1 🥞');
              } else if (item.type === 'bacon') {
                audio.playSizzle();
                spawnParticles(item.x, layout.floorY, ['#FF4D4D', '#FFD23F', '#555'], 10, 0.7);
                spawnPopup('GRRR! SIZZLE!', item.x, layout.floorY - 24, '#FF4D4D');
              }
            }
            state.items.splice(i, 1);
          }
        }
      }

      function handleItemCatch(item) {
        const panX = state.chef.x;
        const panY = layout.panBaseY;

        state.chef.squashX = 1.18;
        state.chef.squashY = 0.84;

        if (item.type === 'pancake') {
          state.combo = Math.min(10, state.combo + 1);
          state.comboTimer = 3.4;

          const cookBonus = item.cookLevel === 2 ? 3 : item.cookLevel === 1 ? 2 : 1;
          const label = item.cookLevel === 2 ? 'CRISPY GOLD 3x!' : item.cookLevel === 1 ? 'GOLDEN FLIP 2x!' : 'YUM!';
          const color = item.cookLevel >= 1 ? '#FFB800' : '#FF6B2B';

          audio.playCatch(state.combo, item.cookLevel >= 1);
          addScore(100 * cookBonus, item.x, panY - 32 * layout.scale, label, color);
          spawnParticles(item.x, panY - 10, item.cookLevel >= 1 ? ['#FFD23F', '#FFF', '#FF9F1C'] : ['#F4A261', '#FFF3D6'], 10, 0.8);

          state.stack.push({
            cookLevel: item.cookLevel,
            offsetX: (item.x - panX) * 0.35,
            squashX: 1.32,
            squashY: 0.66,
            eyeBlink: 0
          });

          // Auto-serve mega stacks of 12 pancakes for a huge celebration bonus!
          if (state.stack.length >= 12) {
            const servedCount = state.stack.length;
            state.tallestStack = Math.max(state.tallestStack, servedCount);
            state.stack = [];
            audio.playPowerup(false);
            addScore(1000, panX, panY - 70 * layout.scale, 'MEGA STACK SERVED!!', '#18B8A8');
            spawnParticles(panX, panY - 40, ['#FFD23F', '#FF4D79', '#18B8A8', '#FFF'], 28, 1.3);
            if (state.lives < state.maxLives) {
              state.lives++;
              spawnPopup('+1 🥞 LIFE!', panX, panY - 105 * layout.scale, '#18B8A8');
            }
          } else {
            state.tallestStack = Math.max(state.tallestStack, state.stack.length);
          }

          state.chef.expression = 'happy';
          state.chef.exprTimer = 0.4;
          updateHUD();
        } else if (item.type === 'butter') {
          state.butterTimer = 7.0;
          state.combo = Math.min(10, state.combo + 1);
          state.comboTimer = 4.0;
          audio.playPowerup(false);
          addScore(200, item.x, panY - 30, 'BUTTERY 2x SPEED!', '#FFB800');
          spawnParticles(item.x, panY, ['#FFE66D', '#FFD23F', '#FFF'], 18, 1.0);
          state.chef.expression = 'fever';
          state.chef.exprTimer = 1.2;
          updateHUD();
        } else if (item.type === 'syrup') {
          state.syrupTimer = 6.5;
          state.combo = Math.min(10, state.combo + 1);
          state.comboTimer = 4.0;
          audio.playPowerup(true);
          addScore(200, item.x, panY - 30, 'SYRUP SLOW-MO!', '#D97706');
          spawnParticles(item.x, panY, ['#D97706', '#F59E0B', '#FDE68A'], 18, 1.0);

          // Add sticky amber syrup splashes on screen
          for (let s = 0; s < 3; s++) {
            state.syrupSplashes.push({
              x: layout.width * (0.2 + Math.random() * 0.6),
              y: layout.height * (0.25 + Math.random() * 0.45),
              r: (35 + Math.random() * 45) * layout.scale,
              life: 5.5
            });
          }
          updateHUD();
        } else if (item.type === 'bacon') {
          state.combo = Math.min(10, state.combo + 2);
          state.comboTimer = 3.8;
          audio.playSizzle();
          audio.playCatch(state.combo, false);
          addScore(175, item.x, panY - 30, 'CRISPY SIZZLE!', '#EF4444');
          spawnParticles(item.x, panY, ['#EF4444', '#FDBA74', '#FFD23F'], 14, 0.9);
          updateHUD();
        } else if (item.type === 'chicken') {
          // Rubber chicken bounces off the pan across the screen with a hilarious squeak!
          audio.playRubberChicken();
          state.combo = Math.min(10, state.combo + 2);
          state.comboTimer = 4.2;
          addScore(300, item.x, panY - 35, 'SQUEAKY BOUNCE!', '#FF4D79');
          spawnParticles(item.x, panY, ['#FFD23F', '#FF4D79', '#FFF'], 20, 1.2);
          triggerShake(6, 0.16);

          // Re-launch chicken flying across the screen
          state.items.push({
            type: 'chicken',
            x: item.x,
            y: panY - 22 * layout.scale,
            vx: (Math.random() > 0.5 ? 1 : -1) * 480 * layout.scale,
            vy: -760 * layout.scale,
            radius: item.radius,
            rot: 0,
            vrot: 20,
            deflected: true,
            wobblePhase: 0,
            squashX: 1.4,
            squashY: 0.6
          });
          updateHUD();
        } else if (item.type === 'toaster' || item.type === 'burnt') {
          const isToaster = item.type === 'toaster';
          audio.playHazardHit(isToaster);
          spawnParticles(item.x, panY, isToaster ? ['#94A3B8', '#EF4444', '#FFD23F'] : ['#3F3F46', '#71717A', '#EF4444'], 20, 1.15);

          // Knock stacked pancakes flying off the pan!
          if (state.stack.length > 0) {
            const knocked = state.stack.splice(0, Math.min(3, state.stack.length));
            knocked.forEach((p, idx) => {
              state.items.push({
                type: 'pancake',
                x: panX + p.offsetX,
                y: panY - 20 * layout.scale,
                vx: (idx % 2 === 0 ? -1 : 1) * (220 + idx * 70) * layout.scale,
                vy: -360 * layout.scale,
                radius: 26 * layout.scale,
                rot: 0,
                vrot: 9,
                cookLevel: p.cookLevel,
                deflected: true,
                wobblePhase: 0,
                squashX: 1,
                squashY: 1
              });
            });
          }

          loseLife(item.x, panY - 36, isToaster ? 'BZZZT! TOASTER!' : 'COUGH! BURNT!');
        }
      }

      /* =========================================================================
       * 8. PROCEDURAL SATURDAY-MORNING CARTOON RENDERER
       * ========================================================================= */
      function drawBackground() {
        // Warm sunny kitchen wall gradient
        const grad = ctx.createLinearGradient(0, 0, 0, layout.height);
        grad.addColorStop(0, '#FFF7E2');
        grad.addColorStop(0.75, '#FFE8B8');
        grad.addColorStop(1, '#FFD58A');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, layout.width, layout.height);

        // Subtle cheerful kitchen tile grid
        const tileSize = Math.max(48, 64 * layout.scale);
        ctx.strokeStyle = 'rgba(217, 145, 65, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < layout.width; x += tileSize) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, layout.floorY);
        }
        for (let y = 0; y < layout.floorY; y += tileSize) {
          ctx.moveTo(0, y);
          ctx.lineTo(layout.width, y);
        }
        ctx.stroke();

        // Sunny window in background
        const winW = Math.min(220, layout.width * 0.34);
        const winH = Math.min(160, layout.height * 0.22);
        const winX = layout.width * 0.5 - winW * 0.5;
        const winY = layout.chuteY + 38 * layout.scale;

        ctx.save();
        ctx.fillStyle = '#BDE8FF';
        ctx.strokeStyle = '#E09F5A';
        ctx.lineWidth = 5 * layout.scale;
        roundRect(ctx, winX, winY, winW, winH, 16 * layout.scale);
        ctx.fill();
        ctx.stroke();

        // Sunbeams & fluffy cloud in window
        ctx.fillStyle = '#FFF59D';
        ctx.beginPath();
        ctx.arc(winX + winW * 0.76, winY + winH * 0.3, 18 * layout.scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(winX + winW * 0.32, winY + winH * 0.48, 16 * layout.scale, 0, Math.PI * 2);
        ctx.arc(winX + winW * 0.44, winY + winH * 0.44, 20 * layout.scale, 0, Math.PI * 2);
        ctx.arc(winX + winW * 0.55, winY + winH * 0.5, 15 * layout.scale, 0, Math.PI * 2);
        ctx.fill();

        // Window panes
        ctx.beginPath();
        ctx.moveTo(winX + winW * 0.5, winY);
        ctx.lineTo(winX + winW * 0.5, winY + winH);
        ctx.moveTo(winX, winY + winH * 0.5);
        ctx.lineTo(winX + winW, winY + winH * 0.5);
        ctx.stroke();
        ctx.restore();

        // Sticky Syrup Slow-Mo Splashes
        state.syrupSplashes.forEach((s) => {
          ctx.save();
          ctx.globalAlpha = Math.min(0.28, s.life * 0.08);
          ctx.fillStyle = '#D97706';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.arc(s.x + s.r * 0.55, s.y + s.r * 0.4, s.r * 0.45, 0, Math.PI * 2);
          ctx.arc(s.x - s.r * 0.5, s.y + s.r * 0.5, s.r * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Kitchen Counter / Floor
        ctx.fillStyle = '#D98A4E';
        ctx.fillRect(0, layout.floorY, layout.width, layout.height - layout.floorY);

        ctx.fillStyle = '#2C1810';
        ctx.fillRect(0, layout.floorY, layout.width, 4 * layout.scale);

        // Countertop highlight strip
        ctx.fillStyle = '#F4B17A';
        ctx.fillRect(0, layout.floorY + 4 * layout.scale, layout.width, 8 * layout.scale);
      }

      function drawCeilingChute() {
        const margin = Math.max(46, layout.width * 0.08);
        const cx = margin + state.chuteX * (layout.width - margin * 2);
        const cy = layout.chuteY;
        const s = layout.scale;

        // Overhead rail bar
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, cy - 28 * s, layout.width, 8 * s);
        ctx.fillStyle = '#2C1810';
        ctx.fillRect(0, cy - 21 * s, layout.width, 2.5 * s);

        ctx.save();
        ctx.translate(cx, cy);
        const sqX = 1 + state.chuteSquash * 0.22;
        const sqY = 1 - state.chuteSquash * 0.18;
        ctx.scale(sqX, sqY);

        // Chute pipe
        ctx.fillStyle = '#94A3B8';
        ctx.strokeStyle = '#2C1810';
        ctx.lineWidth = 3.5 * s;
        roundRect(ctx, -28 * s, -32 * s, 56 * s, 34 * s, 8 * s);
        ctx.fill();
        ctx.stroke();

        // Chute flared nozzle
        ctx.fillStyle = '#FF6B2B';
        roundRect(ctx, -36 * s, -6 * s, 72 * s, 18 * s, 8 * s);
        ctx.fill();
        ctx.stroke();

        // Goofy eyes on the chute!
        drawGoofyEyes(ctx, 0, -16 * s, 8 * s, state.chef.x - cx, 40);
        ctx.restore();
      }

      function drawChefAndPan() {
        const cx = state.chef.x;
        const panY = layout.panBaseY;
        const s = layout.scale;

        ctx.save();
        ctx.translate(cx, panY);

        // Butter speed aura
        if (state.butterTimer > 0) {
          ctx.save();
          ctx.globalAlpha = 0.35 + Math.sin(state.elapsed * 14) * 0.12;
          ctx.fillStyle = '#FFD23F';
          ctx.beginPath();
          ctx.ellipse(0, 22 * s, layout.panWidth * 0.72, 46 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Chef body & head below the pan
        ctx.save();
        ctx.scale(state.chef.squashX, state.chef.squashY);

        // Chef Torso
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#2C1810';
        ctx.lineWidth = 3.5 * s;
        roundRect(ctx, -28 * s, 26 * s, 56 * s, 44 * s, 16 * s);
        ctx.fill();
        ctx.stroke();

        // Red neckerchief
        ctx.fillStyle = '#FF4D79';
        ctx.beginPath();
        ctx.moveTo(-14 * s, 28 * s);
        ctx.lineTo(14 * s, 28 * s);
        ctx.lineTo(0, 44 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chef Head
        ctx.fillStyle = '#FFCCA8';
        ctx.beginPath();
        ctx.arc(0, 14 * s, 23 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Puffy Chef Hat
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-14 * s, -12 * s, 13 * s, 0, Math.PI * 2);
        ctx.arc(0, -16 * s, 15 * s, 0, Math.PI * 2);
        ctx.arc(14 * s, -12 * s, 13 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, -18 * s, -8 * s, 36 * s, 12 * s, 4 * s);
        ctx.fill();
        ctx.stroke();

        // Chef Goofy Eyes & Mouth
        drawGoofyEyes(ctx, 0, 11 * s, 6.5 * s, state.chef.vx * 0.05, -20);

        // Handlebar mustache!
        ctx.fillStyle = '#4A2511';
        ctx.beginPath();
        ctx.ellipse(-8 * s, 21 * s, 9 * s, 4 * s, -0.2, 0, Math.PI * 2);
        ctx.ellipse(8 * s, 21 * s, 9 * s, 4 * s, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Mouth expression
        if (state.chef.expression === 'wow') {
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.arc(0, 28 * s, 5.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (state.chef.expression === 'ouch') {
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 2.5 * s;
          ctx.beginPath();
          ctx.arc(0, 31 * s, 6 * s, Math.PI, 0);
          ctx.stroke();
        }

        ctx.restore();

        // Giant Frying Pan (with flip swing animation!)
        const flipLift = Math.sin(state.chef.flipAnim * Math.PI) * 26 * s;
        const flipAngle = state.chef.panTilt - Math.sin(state.chef.flipAnim * Math.PI) * 0.42;

        ctx.save();
        ctx.translate(0, -flipLift);
        ctx.rotate(flipAngle);

        const pw = layout.panWidth;
        const ph = layout.panHeight;

        // Pan Handle
        ctx.fillStyle = '#FF6B2B';
        ctx.strokeStyle = '#2C1810';
        ctx.lineWidth = 3.5 * s;
        roundRect(ctx, pw * 0.45, -ph * 0.28, pw * 0.42, ph * 0.56, 8 * s);
        ctx.fill();
        ctx.stroke();

        // Pan Skillet Base
        ctx.fillStyle = '#334155';
        roundRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 10 * s);
        ctx.fill();
        ctx.stroke();

        // Metallic Rim Highlight
        ctx.fillStyle = '#64748B';
        roundRect(ctx, -pw * 0.44, -ph * 0.35, pw * 0.88, ph * 0.28, 4 * s);
        ctx.fill();

        // Render Stacked Pancakes right on top of the pan!
        state.stack.forEach((p, idx) => {
          const py = -ph * 0.5 - (idx + 0.55) * (11.5 * s);
          ctx.save();
          ctx.translate(p.offsetX, py);
          ctx.scale(p.squashX, p.squashY);
          drawPancakeGraphic(ctx, 27 * s, p.cookLevel, true);
          ctx.restore();
        });

        ctx.restore();
        ctx.restore();
      }

      function drawPancakeGraphic(ctx, r, cookLevel = 0, isStacked = false) {
        const h = isStacked ? r * 0.46 : r * 0.54;
        // Colors based on golden flip cook level
        const baseColor = cookLevel === 2 ? '#D97706' : cookLevel === 1 ? '#F59E0B' : '#F4A261';
        const rimColor = cookLevel === 2 ? '#92400E' : cookLevel === 1 ? '#D97706' : '#E76F51';

        ctx.fillStyle = rimColor;
        ctx.strokeStyle = '#2C1810';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, h * 0.22, r, h, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.12, r * 0.96, h * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Little melting butter pat on golden pancakes!
        if (cookLevel >= 1) {
          ctx.fillStyle = '#FFE66D';
          roundRect(ctx, -r * 0.24, -h * 0.48, r * 0.48, h * 0.36, 4);
          ctx.fill();
          ctx.stroke();
        }

        // Cute happy eyes on the pancake
        ctx.fillStyle = '#2C1810';
        ctx.beginPath();
        ctx.arc(-r * 0.28, 0, 2.6, 0, Math.PI * 2);
        ctx.arc(r * 0.28, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Happy little smile
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 1, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }

      function drawItem(item) {
        const r = item.radius;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rot);
        ctx.scale(item.squashX, item.squashY);

        if (item.type === 'pancake') {
          drawPancakeGraphic(ctx, r, item.cookLevel, false);
        } else if (item.type === 'butter') {
          // Golden Butter Pat
          ctx.fillStyle = '#FFE66D';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3.2;
          roundRect(ctx, -r * 0.85, -r * 0.62, r * 1.7, r * 1.24, 10);
          ctx.fill();
          ctx.stroke();

          // Shine
          ctx.fillStyle = '#FFF9DB';
          roundRect(ctx, -r * 0.65, -r * 0.42, r * 0.6, r * 0.25, 4);
          ctx.fill();

          drawGoofyEyes(ctx, 0, 2, r * 0.24, 0, 10);
        } else if (item.type === 'bacon') {
          // Wavy Angry Bacon Strip
          ctx.fillStyle = '#DC2626';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.roundRect(-r * 0.55, -r * 1.05, r * 1.1, r * 2.1, 12);
          ctx.fill();
          ctx.stroke();

          // Fat marbling strips
          ctx.fillStyle = '#FED7AA';
          ctx.fillRect(-r * 0.26, -r * 0.85, r * 0.18, r * 1.7);
          ctx.fillRect(r * 0.12, -r * 0.85, r * 0.16, r * 1.7);

          // Angry eyebrows + eyes
          drawGoofyEyes(ctx, 0, -2, r * 0.22, 0, 10);
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-r * 0.36, -r * 0.35);
          ctx.lineTo(-r * 0.06, -r * 0.2);
          ctx.moveTo(r * 0.36, -r * 0.35);
          ctx.lineTo(r * 0.06, -r * 0.2);
          ctx.stroke();
        } else if (item.type === 'syrup') {
          // Maple Syrup Bottle
          ctx.fillStyle = '#B45309';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3.2;
          roundRect(ctx, -r * 0.68, -r * 0.55, r * 1.36, r * 1.45, 14);
          ctx.fill();
          ctx.stroke();

          // Bottle neck & red cap
          ctx.fillStyle = '#D97706';
          roundRect(ctx, -r * 0.3, -r * 0.95, r * 0.6, r * 0.45, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#EF4444';
          roundRect(ctx, -r * 0.34, -r * 1.12, r * 0.68, r * 0.24, 5);
          ctx.fill();
          ctx.stroke();

          // Maple leaf badge
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(0, r * 0.18, r * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          drawGoofyEyes(ctx, 0, r * 0.16, r * 0.18, 0, 8);
        } else if (item.type === 'chicken') {
          // Hilarious Yellow Rubber Chicken!
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3.2;

          // Body & neck
          ctx.beginPath();
          ctx.ellipse(0, r * 0.28, r * 0.66, r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Head
          ctx.beginPath();
          ctx.arc(0, -r * 0.55, r * 0.46, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Red comb on top
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(0, -r * 1.04, r * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Screaming open beak!
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.35, r * 0.26, r * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Googly eyes
          drawGoofyEyes(ctx, 0, -r * 0.66, r * 0.2, 6, -6);
        } else if (item.type === 'toaster') {
          // Angry Flying Toaster!
          ctx.fillStyle = '#94A3B8';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 3.2;
          roundRect(ctx, -r * 0.9, -r * 0.68, r * 1.8, r * 1.36, 12);
          ctx.fill();
          ctx.stroke();

          // Toast popping out top
          ctx.fillStyle = '#D97706';
          roundRect(ctx, -r * 0.55, -r * 1.02, r * 0.45, r * 0.38, 6);
          ctx.fill();
          ctx.stroke();
          roundRect(ctx, r * 0.1, -r * 1.02, r * 0.45, r * 0.38, 6);
          ctx.fill();
          ctx.stroke();

          // Sparks / menacing eyes
          drawGoofyEyes(ctx, 0, 0, r * 0.24, 0, 12);
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-r * 0.42, -r * 0.34);
          ctx.lineTo(-r * 0.08, -r * 0.18);
          ctx.moveTo(r * 0.42, -r * 0.34);
          ctx.lineTo(r * 0.08, -r * 0.18);
          ctx.stroke();
        } else if (item.type === 'burnt') {
          // Charcoal Burnt Toast
          ctx.fillStyle = '#27272A';
          ctx.strokeStyle = '#09090B';
          ctx.lineWidth = 3.2;
          roundRect(ctx, -r * 0.78, -r * 0.75, r * 1.56, r * 1.5, 12);
          ctx.fill();
          ctx.stroke();

          // X eyes
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          [-r * 0.28, r * 0.28].forEach((ex) => {
            ctx.beginPath();
            ctx.moveTo(ex - 5, -7);
            ctx.lineTo(ex + 5, 3);
            ctx.moveTo(ex + 5, -7);
            ctx.lineTo(ex - 5, 3);
            ctx.stroke();
          });
        }

        ctx.restore();
      }

      function drawGoofyEyes(ctx, cx, cy, eyeR, lookX, lookY) {
        const angle = Math.atan2(lookY, lookX);
        const pupilDist = eyeR * 0.34;
        const px = Math.cos(angle) * pupilDist;
        const py = Math.sin(angle) * pupilDist;

        [-eyeR * 1.15, eyeR * 1.15].forEach((offsetX) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cx + offsetX, cy, eyeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#2C1810';
          ctx.beginPath();
          ctx.arc(cx + offsetX + px, cy + py, eyeR * 0.46, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      function drawParticlesAndPopups() {
        // Particles
        state.particles.forEach((p) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#2C1810';
          ctx.lineWidth = 1.8;
          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
            ctx.strokeRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
          }
          ctx.restore();
        });

        // Comic Floating Popups
        state.popups.forEach((pop) => {
          ctx.save();
          const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.6);
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.translate(pop.x, pop.y);
          ctx.scale(pop.scale, pop.scale);

          ctx.font = `700 ${Math.round(20 * layout.scale)}px 'Fredoka', sans-serif`;
          ctx.textAlign = 'center';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 5 * layout.scale;
          ctx.strokeStyle = '#2C1810';
          ctx.strokeText(pop.text, 0, 0);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, 0, 0);
          ctx.restore();
        });
      }

      function roundRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
      }

      function render() {
        ctx.save();
        if (state.shakeTime > 0) {
          const dx = (Math.random() - 0.5) * 2 * state.shakeIntensity;
          const dy = (Math.random() - 0.5) * 2 * state.shakeIntensity;
          ctx.translate(dx, dy);
        }

        drawBackground();
        drawCeilingChute();

        // Draw falling items behind/around chef
        state.items.forEach((item) => drawItem(item));

        drawChefAndPan();
        drawParticlesAndPopups();

        ctx.restore();
      }

      /* =========================================================================
       * 9. MAIN ANIMATION LOOP
       * ========================================================================= */
      let lastTime = 0;

      function gameLoop(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
        lastTime = timestamp;

        update(dt);
        render();
        requestAnimationFrame(gameLoop);
      }

      window.onload = function () {
        updateLayoutMetrics();
        state.chef.x = layout.width * 0.5;
        state.chef.targetX = layout.width * 0.5;
        requestAnimationFrame(gameLoop);
      };
    })();
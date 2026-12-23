<script setup>
import { gsap } from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { ref } from 'vue';

gsap.registerPlugin(MorphSVGPlugin, SplitText);

const emit = defineEmits(['open-postcard']);

const svgContainer = ref(null);
const envBody = ref(null);
const flap = ref(null);
const seal = ref(null);
const mail = ref(null);
const letterText = ref(null);
const btn = ref(null);

const opening = ref(false);
const started = ref(false);

function open() {
  if (opening.value) return;
  opening.value = true;

  const parts = svgContainer.value?.querySelectorAll('.envelope-part');

  const tl = gsap.timeline();
  tl.to(mail.value, { y: -470, duration: 1.05, ease: 'power2.inOut' })
    .to(mail.value, { scale: 1.65, transformOrigin: '50% 42%', duration: 0.85, ease: 'power2.out' }, '+=0.15');

  if (parts) {
    tl.to(parts, { y: 300, opacity: 0, duration: 0.8, ease: 'power2.in', stagger: 0.05 }, '<');
  }

  tl.to(mail.value, { scale: 2.35, duration: 0.65, ease: 'power3.in' }).call(() => emit('open-postcard'));
}

function startIntro() {
  if (started.value) return;
  started.value = true;

  gsap.context(() => {
    const split = new SplitText(letterText.value, { type: 'words, chars' });

    gsap.timeline()
      .to(flap.value, {
        morphSVG: { shape: '#flap-open', shapeIndex: 0 },
        duration: 1.4,
        ease: 'power2.inOut',
        onUpdate() {
          if (this.progress() >= 0.5 && flap.value.previousElementSibling !== envBody.value) {
            envBody.value.after(flap.value);
          }
        },
      })
      .to(seal.value, { opacity: 0, scale: 0.5, transformOrigin: 'center', duration: 0.4, ease: 'power2.in' }, 0.05)
      .to(mail.value, { y: -180, duration: 1, ease: 'power2.out' }, '-=0.4')
      .from(split.words, { opacity: 0, y: 12, duration: 0.6, stagger: 0.06, ease: 'power2.out' })
      .from(btn.value, { opacity: 0, duration: 0.5, ease: 'power2.out' });
  }, svgContainer.value);
}
</script>

<template>
  <div class="container" :class="{ clickable: !started }" @click="startIntro">
    <svg
      ref="svgContainer"
      id="envelope"
      viewBox="0 0 872 903"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        ref="envBody"
        class="envelope-part"
        id="env-body"
        x="6"
        y="355"
        width="860"
        height="540"
        rx="14"
        fill="#E7D083"
        stroke="#5B3A1E"
        stroke-width="12"
      />

      <g ref="mail">
        <rect
          id="mail"
          x="60"
          y="400"
          width="752"
          height="440"
          rx="14"
          fill="#B3C887"
          stroke="#5B3A1E"
          stroke-width="12"
        />

        <foreignObject id="mail-text" x="60" y="400" width="752" height="440">
          <div xmlns="http://www.w3.org/1999/xhtml" class="letter-content">
            <p ref="letterText" id="letterText">С Днём Рождения, Любимый!</p>
            <button v-show="!opening" ref="btn" class="open-button" type="button" @click="open">
              Открыть ♥
            </button>
          </div>
        </foreignObject>
      </g>

      <path
        class="envelope-part"
        id="side-left"
        d="M11 361L436 625L11 889.5V361Z"
        fill="#DFC574"
        stroke="#5B3A1E"
        stroke-width="12"
        stroke-linejoin="round"
      />

      <path
        class="envelope-part"
        id="side-right"
        d="M861 361L436 625L861 889.5V361Z"
        fill="#DFC574"
        stroke="#5B3A1E"
        stroke-width="12"
        stroke-linejoin="round"
      />

      <path
        class="envelope-part"
        id="bottom-flap"
        d="M436 589C475 589 864 889.5 864 889.5H13.5C13.5 889.5 397 589 436 589Z"
        fill="#E7D083"
        stroke="#5B3A1E"
        stroke-width="12"
        stroke-linejoin="round"
      />

      <path
        ref="flap"
        class="envelope-part"
        id="flap"
        d="M438.748 722C399.771 722 11 361 11 361L861 361C861 361 477.725 722 438.748 722Z"
        fill="#F4E3A9"
        stroke="#5B3A1E"
        stroke-width="12"
        stroke-linejoin="round"
      />

      <g ref="seal" class="envelope-part">
        <circle cx="438" cy="648" r="46" fill="#C0426B" stroke="#8E2B52" stroke-width="8" />
        <text x="438" y="664" text-anchor="middle" font-size="46" fill="#F7D9E4">♥</text>
      </g>

      <defs>
        <path
          id="flap-open"
          d="M438.748 6C399.771 6 11 361 11 361L861 361C861 361 477.725 6 438.748 6Z"
        />
      </defs>
    </svg>

    <Transition name="fade">
      <p v-if="!started" class="hint">Нажми на конверт ♥</p>
    </Transition>
  </div>
</template>

<style scoped>
.container {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

.container.clickable {
  cursor: pointer;
}

#envelope {
  width: min(86vw, 520px, 74vh);
  height: auto;
  overflow: visible;
}

#mail {
  fill: var(--leaf);
}

.hint {
  margin: 0;
  padding: 12px 26px;
  border-radius: 999px;
  background: rgba(247, 235, 200, 0.92);
  color: var(--ink);
  font-size: 17px;
  font-weight: 700;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.3);
  animation: float 2.6s ease-in-out infinite;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.35s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-6px);
  }
}

.letter-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 28px;
  width: 100%;
  height: 100%;
  padding: 30px 46px;
}

#letterText {
  margin: 0;
  max-width: 640px;
  color: var(--letter-ink);
  font-family: 'Comfortaa', 'Comic Sans MS', 'Trebuchet MS', sans-serif;
  font-size: 54px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}

.open-button {
  font-family: inherit;
  font-size: 38px;
  font-weight: 700;
  color: var(--letter-ink);
  background: var(--paper);
  border: 3px solid var(--ink);
  border-radius: 999px;
  padding: 16px 52px;
  cursor: pointer;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.18);
  transition: transform 0.2s ease, background 0.2s ease;
}

.open-button:hover {
  transform: scale(1.06) rotate(-2deg);
  background: var(--paper-bright);
}

.open-button:active {
  transform: scale(0.97);
}
</style>

<script setup>
import { gsap } from 'gsap';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { celebrate } from '@/utils/confetti';

const emit = defineEmits(['close']);

const stage = ref('closed');
const card = ref(null);
const leftFlap = ref(null);
const rightFlap = ref(null);

let busy = false;

const hint = computed(() => {
  if (stage.value === 'closed') return 'нажми на открытку';
  if (stage.value === 'half') return 'Осталась последняя створка — жми!';
  return '♥ просто любовь ♥';
});

function advance() {
  if (busy || stage.value === 'open') return;
  busy = true;

  const isLast = stage.value !== 'closed';
  const flap = isLast ? rightFlap.value : leftFlap.value;
  const from = isLast ? -180 : 180;
  stage.value = isLast ? 'open' : 'half';

  gsap.fromTo(
    flap,
    { rotationY: from },
    {
      rotationY: 0,
      duration: 1.15,
      ease: 'power2.inOut',
      immediateRender: false,
      onComplete: () => {
        busy = false;
        if (isLast) celebrate();
      },
    },
  );
}

function onKey(event) {
  if (event.key === 'Escape') emit('close');
}

onMounted(() => {
  window.addEventListener('keydown', onKey);
  gsap.from(card.value, { scale: 0.8, opacity: 0, delay: 0.3, duration: 0.7, ease: 'power2.out' });
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey);
});
</script>

<template>
  <div class="postcard-scene">
    <button class="close-btn" type="button" aria-label="Закрыть открытку" @click="emit('close')">
      ✕
    </button>

    <div class="stage">
      <div ref="card" class="card" :class="{ 'is-open': stage === 'open' }" @click="advance">
        <div ref="leftFlap" class="panel flap flap-left">
          <div class="face front photo">
            <div class="inner">
              <img src="../assets/images/happiness.png" alt="Вместе мы — счастье" draggable="false" />
            </div>
          </div>
          <div class="face back cover">
            <div class="inner">
              <p class="cover-text">С Днём Рождения,<br />любимый!</p>
              <div class="cover-hearts">♥ ♥ ♥</div>
              <span class="cover-hint">нажми на открытку</span>
            </div>
          </div>
        </div>

        <div class="panel center">
          <div class="inner">
            <img src="../assets/images/birthday.png" alt="С днём рождения" draggable="false" />
          </div>
        </div>

        <div ref="rightFlap" class="panel flap flap-right">
          <div class="face front photo">
            <div class="inner">
              <img src="../assets/images/love.png" alt="Просто любовь" draggable="false" />
            </div>
          </div>
          <div class="face back blank">
            <div class="inner">
              <span class="blank-heart">♥</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Transition name="hint" mode="out-in">
      <p v-if="stage !== 'closed'" class="hint" :key="stage">{{ hint }}</p>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.postcard-scene {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 26px;
  user-select: none;
}

.stage {
  --panel: min(29vw, 60vh, 540px);
  perspective: 2000px;
}

.card {
  position: relative;
  width: calc(var(--panel) * 3);
  height: var(--panel);
  transform-style: preserve-3d;
  cursor: pointer;

  &.is-open {
    cursor: default;
  }}

.panel {
  position: absolute;
  top: 0;
  width: var(--panel);
  height: 100%;
  transform-style: preserve-3d;
}

.center {
  left: var(--panel);
  z-index: 1;
  border-radius: 18px;
  border: 3px solid var(--ink);
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.38);
  background: var(--green);
  clip-path: inset(0 round 18px);

  .inner img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    border-radius: 14px;
  }
}

.flap-left {
  left: 0;
  z-index: 3;
  transform-origin: 100% 50%;
  transform: rotateY(180deg);
}

.flap-right {
  left: calc(var(--panel) * 2);
  z-index: 2;
  transform-origin: 0% 50%;
  transform: rotateY(-180deg);
}

.face {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  border: 3px solid var(--ink);
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.38);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  clip-path: inset(0 round 18px);
}

.face.front {
  background: var(--green);
}

.face.back {
  transform: rotateY(180deg);
  background: var(--green);
}

.inner {
  position: absolute;
  inset: 0;
  border-radius: 15px;
  overflow: hidden;
  clip-path: inset(0 round 15px);
}

.photo .inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 14px;
}

.cover .inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: calc(var(--panel) * 0.05);
  padding: calc(var(--panel) * 0.06);
  text-align: center;
  background: var(--leaf);
}

.cover-text {
  margin: 0;
  font-weight: 700;
  font-size: calc(var(--panel) * 0.088);
  line-height: 1.25;
  color: var(--letter-ink);
}

.cover-hearts {
  color: var(--letter-ink);
  font-size: calc(var(--panel) * 0.1);
  letter-spacing: 0.2em;
}

.cover-hint {
  position: absolute;
  right: 0;
  bottom: calc(var(--panel) * 0.065);
  left: 0;
  font-size: calc(var(--panel) * 0.042);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: rgba(63, 45, 18, 0.5);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.55;
  }

  50% {
    opacity: 1;
  }
}

.blank .inner {
  display: grid;
  place-items: center;
  background: var(--leaf);
}

.blank-heart {
  color: rgba(91, 58, 30, 0.16);
  font-size: calc(var(--panel) * 0.34);
}

.flap-left .face.back::after,
.flap-right .face.back::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 26px;
  pointer-events: none;
}

.flap-left .face.back::after {
  right: 0;
  border-radius: 0 14px 14px 0;
  background: linear-gradient(to right, transparent, rgba(0, 0, 0, 0.16));
}

.flap-right .face.back::after {
  left: 0;
  border-radius: 14px 0 0 14px;
  background: linear-gradient(to left, transparent, rgba(0, 0, 0, 0.16));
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

.hint-enter-active,
.hint-leave-active {
  transition: opacity 0.3s ease;
}

.hint-enter-from,
.hint-leave-to {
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

.close-btn {
  position: fixed;
  top: 22px;
  right: 26px;
  z-index: 10;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--paper);
  color: var(--letter-ink);
  border: 3px solid var(--ink);
  font-size: 22px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease, background 0.2s ease;

  &:hover {
    transform: scale(1.06) rotate(-2deg);
    background: var(--paper-bright);
  }

  &:active {
    transform: scale(0.97);
  }
}

@media (max-width: 820px) and (orientation: portrait) {
  .stage {
    --panel: min(88vw, 28vh, 340px);
    --panel: min(88vw, 28dvh, 340px);
    width: var(--panel);
    height: calc(var(--panel) * 3);
  }

  .card {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) rotate(90deg);
  }

  .face.front .inner,
  .center .inner {
    transform: rotate(-90deg);
  }

  .face.back .inner {
    transform: rotate(-90deg);
  }

  .cover-hint {
    font-size: calc(var(--panel) * 0.05);
  }

  .close-btn {
    top: 12px;
    right: 12px;
    width: 44px;
    height: 44px;
  }
}
</style>

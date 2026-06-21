<template>
  <div
    ref="mascotRef"
    class="login-mascot"
    :class="{
      'is-username': isUsernameFocused,
      'is-password': isPasswordFocused
    }"
    :style="mascotStyle"
    aria-hidden="true"
  >
    <svg viewBox="0 0 168 150" role="img" focusable="false">
      <defs>
        <linearGradient id="mascotHead" x1="38" y1="16" x2="130" y2="118" gradientUnits="userSpaceOnUse">
          <stop stop-color="#f8fbff" />
          <stop offset="0.54" stop-color="#dbeafe" />
          <stop offset="1" stop-color="#b8c9f8" />
        </linearGradient>
        <linearGradient id="mascotBody" x1="42" y1="88" x2="126" y2="145" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffffff" />
          <stop offset="1" stop-color="#d9e7ff" />
        </linearGradient>
        <linearGradient id="shieldGrad" x1="83" y1="93" x2="126" y2="139" gradientUnits="userSpaceOnUse">
          <stop stop-color="#2f6fed" />
          <stop offset="1" stop-color="#4f46e5" />
        </linearGradient>
        <linearGradient id="armGrad" x1="38" y1="78" x2="132" y2="111" gradientUnits="userSpaceOnUse">
          <stop stop-color="#f8fbff" />
          <stop offset="1" stop-color="#bfd0fb" />
        </linearGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">
          <feDropShadow dx="0" dy="11" stdDeviation="10" flood-color="#172033" flood-opacity="0.2" />
        </filter>
        <filter id="innerGlow" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
          <feDropShadow dx="0" dy="0" stdDeviation="7" flood-color="#ffffff" flood-opacity="0.72" />
        </filter>
      </defs>

      <ellipse class="ground-shadow" cx="84" cy="137" rx="48" ry="8" />

      <g filter="url(#softShadow)">
        <path class="antenna" d="M84 23V12" />
        <circle class="status-dot" cx="84" cy="10" r="5" />

        <rect class="body" x="38" y="82" width="92" height="58" rx="24" fill="url(#mascotBody)" />
        <path class="doc-sheet" d="M50 96h39l14 14v23H50V96Z" />
        <path class="doc-fold" d="M89 96v14h14" />
        <path class="doc-line doc-line-1" d="M59 113h30" />
        <path class="doc-line doc-line-2" d="M59 124h42" />
        <path class="shield" d="M110 98l22 8v14c0 13-8 22-22 27-14-5-22-14-22-27v-14l22-8Z" fill="url(#shieldGrad)" />
        <path class="shield-check" d="M99 121l7 7 15-18" />

        <rect class="head" x="31" y="27" width="106" height="82" rx="35" fill="url(#mascotHead)" />
        <path class="head-glow" d="M48 55c9-16 27-23 55-20 13 2 21 7 25 16-15-8-32-10-52-7-14 2-23 6-28 11Z" filter="url(#innerGlow)" />
        <path class="side-panel side-left" d="M31 64c-10 0-18 7-18 17s8 17 18 17" />
        <path class="side-panel side-right" d="M137 64c10 0 18 7 18 17s-8 17-18 17" />

        <g class="face">
          <g class="eye eye-left">
            <ellipse class="eye-white" cx="66" cy="68" rx="16" ry="13" />
            <circle class="pupil" cx="66" cy="68" r="6" />
            <circle class="pupil-glint" cx="63" cy="65" r="2" />
            <path class="closed-eye" d="M53 69c8 7 18 7 26 0" />
          </g>
          <g class="eye eye-right">
            <ellipse class="eye-white" cx="102" cy="68" rx="16" ry="13" />
            <circle class="pupil" cx="102" cy="68" r="6" />
            <circle class="pupil-glint" cx="99" cy="65" r="2" />
            <path class="closed-eye" d="M89 69c8 7 18 7 26 0" />
          </g>
          <path class="mouth" d="M74 88c5 4 15 4 20 0" />
        </g>

        <g class="cover-arms">
          <path class="arm arm-left" d="M38 98c12-5 23-12 31-23" />
          <path class="arm arm-right" d="M130 98c-12-5-23-12-31-23" />
          <circle class="hand hand-left" cx="69" cy="75" r="10" />
          <circle class="hand hand-right" cx="99" cy="75" r="10" />
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{
  mouseX?: number
  mouseY?: number
  isPasswordFocused?: boolean
  isUsernameFocused?: boolean
}>(), {
  mouseX: 0,
  mouseY: 0,
  isPasswordFocused: false,
  isUsernameFocused: false
})

const mascotRef = ref<HTMLElement>()
const rect = ref<DOMRect>()

const updateRect = () => {
  rect.value = mascotRef.value?.getBoundingClientRect()
}

const eyeOffset = computed(() => {
  if (props.isPasswordFocused) {
    return { x: 0, y: 0 }
  }

  if (props.isUsernameFocused) {
    return { x: -2.5, y: 3.5 }
  }

  if (!rect.value || !props.mouseX || !props.mouseY) {
    return { x: 0, y: 0 }
  }

  const centerX = rect.value.left + rect.value.width / 2
  const centerY = rect.value.top + rect.value.height / 2
  const dx = props.mouseX - centerX
  const dy = props.mouseY - centerY
  const distance = Math.max(Math.hypot(dx, dy), 1)
  const maxOffset = 6

  return {
    x: (dx / distance) * Math.min(maxOffset, Math.abs(dx) / 22),
    y: (dy / distance) * Math.min(maxOffset, Math.abs(dy) / 22)
  }
})

const mascotStyle = computed(() => ({
  '--eye-x': `${eyeOffset.value.x}px`,
  '--eye-y': `${eyeOffset.value.y}px`
}))

onMounted(() => {
  updateRect()
  window.addEventListener('resize', updateRect)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateRect)
})
</script>

<style scoped>
.login-mascot {
  width: 138px;
  min-width: 138px;
  aspect-ratio: 168 / 150;
  filter:
    drop-shadow(0 18px 24px rgba(24, 35, 56, 0.14))
    drop-shadow(0 4px 8px rgba(47, 111, 237, 0.08));
  transform: translateZ(0);
}

.login-mascot svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.ground-shadow {
  fill: rgba(23, 32, 51, 0.14);
}

.antenna {
  fill: none;
  stroke: #7b8cad;
  stroke-width: 4;
  stroke-linecap: round;
}

.status-dot {
  fill: #22c55e;
  stroke: #ffffff;
  stroke-width: 3;
}

.body,
.head {
  stroke: rgba(47, 111, 237, 0.18);
  stroke-width: 1.2;
}

.head-glow {
  fill: rgba(255, 255, 255, 0.62);
}

.side-panel {
  fill: none;
  stroke: #95a8ca;
  stroke-width: 8;
  stroke-linecap: round;
  opacity: 0.62;
}

.doc-sheet {
  fill: #ffffff;
  stroke: #c8d6ec;
  stroke-width: 1.2;
}

.doc-fold,
.doc-line {
  fill: none;
  stroke: #8fa5c7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.doc-fold {
  stroke-width: 1.2;
}

.doc-line {
  stroke-width: 2.4;
  opacity: 0.72;
}

.shield {
  stroke: rgba(255, 255, 255, 0.58);
  stroke-width: 1.4;
}

.shield-check {
  fill: none;
  stroke: #ffffff;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.eye-white {
  fill: #ffffff;
  stroke: #c8d6ec;
  stroke-width: 1.2;
}

.pupil,
.pupil-glint {
  transform: translate3d(var(--eye-x), var(--eye-y), 0);
  transition:
    transform 180ms cubic-bezier(0.2, 0, 0.2, 1),
    opacity 180ms cubic-bezier(0.2, 0, 0.2, 1);
}

.pupil {
  fill: #1e2a44;
}

.pupil-glint {
  fill: #ffffff;
  opacity: 0.86;
}

.closed-eye {
  fill: none;
  stroke: rgba(30, 42, 68, 0.58);
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0;
  transition:
    opacity 180ms cubic-bezier(0.2, 0, 0.2, 1),
    transform 180ms cubic-bezier(0.2, 0, 0.2, 1);
}

.mouth {
  fill: none;
  stroke: #52637f;
  stroke-width: 3;
  stroke-linecap: round;
}

.login-mascot.is-username .status-dot {
  fill: #38bdf8;
}

.cover-arms {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 220ms cubic-bezier(0.2, 0, 0.2, 1),
    transform 220ms cubic-bezier(0.2, 0, 0.2, 1);
}

.arm {
  fill: none;
  stroke: url(#armGrad);
  stroke-width: 14;
  stroke-linecap: round;
  filter: drop-shadow(0 4px 5px rgba(24, 35, 56, 0.14));
}

.hand {
  fill: url(#armGrad);
  stroke: rgba(47, 111, 237, 0.18);
  stroke-width: 1.2;
  filter: drop-shadow(0 4px 5px rgba(24, 35, 56, 0.12));
}

.login-mascot.is-password .eye-white,
.login-mascot.is-password .pupil,
.login-mascot.is-password .pupil-glint {
  opacity: 0;
}

.login-mascot.is-password .closed-eye {
  opacity: 1;
}

.login-mascot.is-password .cover-arms {
  opacity: 1;
  transform: translateY(0);
}

.login-mascot.is-password .status-dot {
  fill: #94a3b8;
}

@media (max-width: 520px) {
  .login-mascot {
    width: 104px;
    min-width: 104px;
  }
}
</style>

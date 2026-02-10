<template>
  <div class="relative overflow-hidden">
    <canvas ref="canvasRef" class="top-0 left-0 absolute w-full h-full" />

    <div
      v-if="outerVignette"
      class="top-0 left-0 absolute bg-[radial-gradient(circle,rgba(0,0,0,0)_60%,rgba(0,0,0,1)_100%)] w-full h-full pointer-events-none"
    />

    <div
      v-if="centerVignette"
      class="top-0 left-0 absolute bg-[radial-gradient(circle,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0)_60%)] w-full h-full pointer-events-none"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, useTemplateRef } from 'vue';
import { useAnimationSettings } from '../composables/useAnimationSettings';

interface Props {
  glitchColors?: string[];
  glitchSpeed?: number;
  centerVignette?: boolean;
  outerVignette?: boolean;
  smooth?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  glitchColors: () => ['#2b4539', '#61dca3', '#61b3dc'],
  glitchSpeed: 50,
  centerVignette: false,
  outerVignette: false,
  smooth: true
});

const { animationsEnabled } = useAnimationSettings();
const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef');
const animationRef = ref<number | null>(null);
const letters = ref<
  {
    char: string;
    r: number;
    g: number;
    b: number;
    targetR: number;
    targetG: number;
    targetB: number;
    colorProgress: number;
  }[]
>([]);
const grid = ref({ columns: 0, rows: 0 });
const context = ref<CanvasRenderingContext2D | null>(null);
const lastGlitchTime = ref(0);

const fontSize = 16;
const charWidth = 10;
const charHeight = 20;

// Pre-parse colors to RGB once
const parsedColors = props.glitchColors.map(hex => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, (_, r, g, b) => r + r + g + g + b + b));
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : { r: 0, g: 0, b: 0 };
});

const lettersAndSymbols = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
  '!',
  '@',
  '#',
  '$',
  '&',
  '*',
  '(',
  ')',
  '-',
  '_',
  '+',
  '=',
  '/',
  '[',
  ']',
  '{',
  '}',
  ';',
  ':',
  '<',
  '>',
  ',',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9'
];

const getRandomChar = () => {
  return lettersAndSymbols[Math.floor(Math.random() * lettersAndSymbols.length)];
};

const getRandomColorRgb = () => {
  return parsedColors[Math.floor(Math.random() * parsedColors.length)];
};

const initializeLetters = (columns: number, rows: number) => {
  grid.value = { columns, rows };
  const totalLetters = columns * rows;
  letters.value = Array.from({ length: totalLetters }, () => {
    const c = getRandomColorRgb();
    return {
      char: getRandomChar(),
      r: c.r, g: c.g, b: c.b,
      targetR: c.r, targetG: c.g, targetB: c.b,
      colorProgress: 1
    };
  });
};

const resizeCanvas = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const parent = canvas.parentElement;
  if (!parent) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);

  const parentWidth = parent.parentElement?.offsetWidth || parent.offsetWidth || window.innerWidth;
  const parentHeight = parent.parentElement?.offsetHeight || parent.offsetHeight || window.innerHeight;

  const width = Math.max(parentWidth, 300);
  const height = Math.max(parentHeight, 300);

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  if (context.value) {
    context.value.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const columns = Math.ceil(width / charWidth);
  const rows = Math.ceil(height / charHeight);
  initializeLetters(columns, rows);
  drawLetters();
};

const drawLetters = () => {
  if (!context.value || letters.value.length === 0) return;
  const ctx = context.value;
  const { width, height } = canvasRef.value!.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);
  ctx.font = `${fontSize}px monospace`;
  ctx.textBaseline = 'top';

  const cols = grid.value.columns;
  for (let i = 0; i < letters.value.length; i++) {
    const letter = letters.value[i];
    const x = (i % cols) * charWidth;
    const y = Math.floor(i / cols) * charHeight;
    ctx.fillStyle = `rgb(${letter.r},${letter.g},${letter.b})`;
    ctx.fillText(letter.char, x, y);
  }
};

const updateLetters = () => {
  if (!letters.value || letters.value.length === 0) return;

  const updateCount = Math.max(1, Math.floor(letters.value.length * 0.03));

  for (let i = 0; i < updateCount; i++) {
    const index = Math.floor(Math.random() * letters.value.length);
    const letter = letters.value[index];
    if (!letter) continue;

    letter.char = getRandomChar();
    const newColor = getRandomColorRgb();
    letter.targetR = newColor.r;
    letter.targetG = newColor.g;
    letter.targetB = newColor.b;

    if (!props.smooth) {
      letter.r = newColor.r;
      letter.g = newColor.g;
      letter.b = newColor.b;
      letter.colorProgress = 1;
    } else {
      letter.colorProgress = 0;
    }
  }
};

const handleSmoothTransitions = () => {
  let needsRedraw = false;
  const step = 0.08;
  for (let i = 0; i < letters.value.length; i++) {
    const letter = letters.value[i];
    if (letter.colorProgress < 1) {
      letter.colorProgress += step;
      if (letter.colorProgress > 1) letter.colorProgress = 1;
      const t = letter.colorProgress;
      letter.r = Math.round(letter.r + (letter.targetR - letter.r) * t);
      letter.g = Math.round(letter.g + (letter.targetG - letter.g) * t);
      letter.b = Math.round(letter.b + (letter.targetB - letter.b) * t);
      needsRedraw = true;
    }
  }
  return needsRedraw;
};

const animate = (timestamp: number) => {
  if (!animationsEnabled.value) {
    animationRef.value = requestAnimationFrame(animate);
    return;
  }

  if (lastGlitchTime.value === 0) {
    lastGlitchTime.value = timestamp;
  }
  
  const elapsed = timestamp - lastGlitchTime.value;
  let needsRedraw = false;
  
  if (elapsed >= props.glitchSpeed) {
    updateLetters();
    needsRedraw = true;
    lastGlitchTime.value = timestamp;
  }

  if (props.smooth && handleSmoothTransitions()) {
    needsRedraw = true;
  }
  
  if (needsRedraw) {
    drawLetters();
  }

  animationRef.value = requestAnimationFrame(animate);
};

let resizeTimeout: ReturnType<typeof setTimeout>;

const handleResize = () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    if (animationRef.value) {
      cancelAnimationFrame(animationRef.value);
    }
    resizeCanvas();
    animationRef.value = requestAnimationFrame(animate);
  }, 100);
};

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  context.value = canvas.getContext('2d');
  resizeCanvas();
  lastGlitchTime.value = 0;
  animationRef.value = requestAnimationFrame(animate);

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (animationRef.value) {
    cancelAnimationFrame(animationRef.value);
  }
  window.removeEventListener('resize', handleResize);
});

watch([() => props.glitchSpeed, () => props.smooth], () => {
  if (animationRef.value) {
    cancelAnimationFrame(animationRef.value);
  }
  lastGlitchTime.value = 0;
  animationRef.value = requestAnimationFrame(animate);
});
</script>

<style scoped>
div {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
}

:deep(canvas) {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
</style>

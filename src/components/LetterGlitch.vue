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
import { ref, onMounted, onUnmounted, watch, useTemplateRef, computed } from 'vue';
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

const { animationsEnabled, isMobile, isLowPerformance } = useAnimationSettings();

// Reduce update frequency on mobile - much more aggressive
const effectiveGlitchSpeed = computed(() => {
  if (!animationsEnabled.value) return 500; // Very slow when disabled
  if (isMobile.value) return Math.max(props.glitchSpeed, 200); // Much slower on mobile
  if (isLowPerformance.value) return Math.max(props.glitchSpeed, 120);
  return props.glitchSpeed;
});

// Reduce character density on mobile - more aggressive
const charSizeMultiplier = computed(() => {
  if (!animationsEnabled.value) return 2.5; // Much larger = much fewer
  if (isMobile.value) return 2; // Larger chars = fewer total
  if (isLowPerformance.value) return 1.5;
  return 1;
});

// Reduce update percentage on mobile
const updatePercentage = computed(() => {
  if (!animationsEnabled.value) return 0.01;
  if (isMobile.value) return 0.02;
  if (isLowPerformance.value) return 0.03;
  return 0.05;
});

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef');
const animationRef = ref<number | null>(null);
const letters = ref<
  {
    char: string;
    color: string;
    targetColor: string;
    colorProgress: number;
  }[]
>([]);
const grid = ref({ columns: 0, rows: 0 });
const context = ref<CanvasRenderingContext2D | null>(null);
const lastGlitchTime = ref(0);

const fontSize = computed(() => 16 * charSizeMultiplier.value);
const charWidth = computed(() => 10 * charSizeMultiplier.value);
const charHeight = computed(() => 20 * charSizeMultiplier.value);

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

const getRandomColor = () => {
  return props.glitchColors[Math.floor(Math.random() * props.glitchColors.length)];
};

const hexToRgb = (hex: string) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (_m, r, g, b) => {
    return r + r + g + g + b + b;
  });

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : null;
};

const interpolateColor = (
  start: { r: number; g: number; b: number },
  end: { r: number; g: number; b: number },
  factor: number
) => {
  const result = {
    r: Math.round(start.r + (end.r - start.r) * factor),
    g: Math.round(start.g + (end.g - start.g) * factor),
    b: Math.round(start.b + (end.b - start.b) * factor)
  };
  return `rgb(${result.r}, ${result.g}, ${result.b})`;
};

const calculateGrid = (width: number, height: number) => {
  const columns = Math.ceil(width / charWidth.value);
  const rows = Math.ceil(height / charHeight.value);
  return { columns, rows };
};

const initializeLetters = (columns: number, rows: number) => {
  grid.value = { columns, rows };
  const totalLetters = columns * rows;
  letters.value = Array.from({ length: totalLetters }, () => ({
    char: getRandomChar(),
    color: getRandomColor(),
    targetColor: getRandomColor(),
    colorProgress: 1
  }));
};

const resizeCanvas = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const parent = canvas.parentElement;
  if (!parent) return;

  const dpr = window.devicePixelRatio || 1;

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

  const { columns, rows } = calculateGrid(width, height);
  initializeLetters(columns, rows);
  drawLetters();
};

const drawLetters = () => {
  if (!context.value || letters.value.length === 0) return;
  const ctx = context.value;
  const { width, height } = canvasRef.value!.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);
  ctx.font = `${fontSize.value}px monospace`;
  ctx.textBaseline = 'top';

  letters.value.forEach((letter, index) => {
    const x = (index % grid.value.columns) * charWidth.value;
    const y = Math.floor(index / grid.value.columns) * charHeight.value;
    ctx.fillStyle = letter.color;
    ctx.fillText(letter.char, x, y);
  });
};

const updateLetters = () => {
  if (!letters.value || letters.value.length === 0) return;

  const updateCount = Math.max(1, Math.floor(letters.value.length * updatePercentage.value));

  for (let i = 0; i < updateCount; i++) {
    const index = Math.floor(Math.random() * letters.value.length);
    if (!letters.value[index]) continue;

    letters.value[index].char = getRandomChar();
    letters.value[index].targetColor = getRandomColor();

    if (!props.smooth || isMobile.value) {
      // Skip smooth transitions on mobile for performance
      letters.value[index].color = letters.value[index].targetColor;
      letters.value[index].colorProgress = 1;
    } else {
      letters.value[index].colorProgress = 0;
    }
  }
};

const handleSmoothTransitions = () => {
  let needsRedraw = false;
  letters.value.forEach(letter => {
    if (letter.colorProgress < 1) {
      letter.colorProgress += 0.05;
      if (letter.colorProgress > 1) letter.colorProgress = 1;

      const startRgb = hexToRgb(letter.color);
      const endRgb = hexToRgb(letter.targetColor);
      if (startRgb && endRgb) {
        letter.color = interpolateColor(startRgb, endRgb, letter.colorProgress);
        needsRedraw = true;
      }
    }
  });

  if (needsRedraw) {
    drawLetters();
  }
};

const animate = (timestamp: number) => {
  // On mobile, only draw once and stop animation loop during transitions
  if (isMobile.value && !animationsEnabled.value) {
    if (lastGlitchTime.value === 0) {
      drawLetters();
      lastGlitchTime.value = timestamp;
    }
    // Don't continue animation loop on mobile when disabled
    return;
  }
  
  // Skip animation updates when animations are disabled (but still keep loop for potential re-enable)
  if (!animationsEnabled.value) {
    // Draw once and then slow down the loop significantly
    if (lastGlitchTime.value === 0) {
      drawLetters();
      lastGlitchTime.value = timestamp;
    }
    animationRef.value = requestAnimationFrame(animate);
    return;
  }

  if (lastGlitchTime.value === 0) {
    lastGlitchTime.value = timestamp;
  }
  
  const elapsed = timestamp - lastGlitchTime.value;
  if (elapsed >= effectiveGlitchSpeed.value) {
    updateLetters();
    drawLetters();
    lastGlitchTime.value = timestamp;
  }

  // Skip smooth transitions on mobile
  if (props.smooth && !isMobile.value) {
    handleSmoothTransitions();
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

# Implementation Plan: Interactive Portfolio

## Overview

Implementação incremental do portfólio interativo cyberpunk com Vue.js 3, Vite, WebGPU shaders WGSL, Tailwind CSS e exportação PDF. Cada task constrói sobre a anterior, garantindo código funcional a cada passo.

## Tasks

- [x] 1. Setup do projeto Vue.js + Vite + Tailwind
  - [x] 1.1 Inicializar projeto com pnpm create vite (Vue + TypeScript)
    - Criar projeto com template vue-ts
    - Configurar pnpm como package manager
    - _Requirements: 6.1_
  - [x] 1.2 Configurar Tailwind CSS com tema AMOLED
    - Instalar tailwindcss, postcss, autoprefixer
    - Criar tailwind.config.js com cores AMOLED (#000000 background, neons)
    - Configurar cores cyberpunk: cyan (#00FFFF), magenta (#FF00FF), electric blue (#0066FF)
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 1.3 Configurar estrutura de pastas e tipos base
    - Criar estrutura: src/composables, src/utils, src/shaders, src/pages, src/services
    - Definir tipos TypeScript para uniforms, page state, transitions
    - _Requirements: 5.1_

- [x] 2. Implementar GPU Context Manager e WebGPU setup
  - [x] 2.1 Criar composable useWebGPU
    - Implementar inicialização WebGPU com detecção de suporte
    - Criar funções para criar shader modules e render pipelines
    - Implementar cache de shaders compilados
    - _Requirements: 5.1, 5.2, 5.5_
  - [x] 2.2 Write property test for shader caching
    - **Property 11: Shader Caching Efficiency**
    - **Validates: Requirements 5.5**
  - [x] 2.3 Implementar fallback UI para browsers sem WebGPU
    - Criar componente FallbackMessage.vue
    - Estilizar com Tailwind tema AMOLED
    - _Requirements: 5.2_

- [x] 3. Checkpoint - Verificar setup base
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implementar Vortex Shader e Página Inicial
  - [x] 4.1 Criar shader WGSL do Vortex
    - Implementar vortex.wgsl com distorção espiral
    - Adicionar noise generator para efeito cyberpunk
    - Configurar uniforms: time, resolution, vortexCenter, rotationSpeed, zoomLevel
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  - [x] 4.2 Criar página VortexPage.vue
    - Implementar canvas fullscreen com WebGPU rendering
    - Conectar shader com animation loop (requestAnimationFrame)
    - Aplicar background AMOLED preto puro
    - _Requirements: 1.1, 1.2, 6.2_
  - [x] 4.3 Write property test for background color
    - **Property 12: Background Color AMOLED Black**
    - **Validates: Requirements 6.2**

- [x] 5. Implementar Sistema de Transição
  - [x] 5.1 Criar utils de easing functions
    - Implementar easeInOutCubic, easeInExpo, easeOutExpo
    - Garantir propriedades matemáticas: f(0)=0, f(1)=1, range [0,1]
    - _Requirements: 2.6_
  - [x] 5.2 Write property test for easing functions
    - **Property 5: Easing Function Mathematical Properties**
    - **Validates: Requirements 2.6**
  - [x] 5.3 Criar composable useTransition
    - Implementar estado de transição: currentPage, isTransitioning, transitionProgress
    - Criar função startTransition com duração configurável (1.5-2.5s)
    - Implementar updateTransition com delta time
    - _Requirements: 2.3, 2.5_
  - [x] 5.4 Write property tests for transition system
    - **Property 2: Transition Duration Within Bounds**
    - **Property 4: Transition Completion Changes Page**
    - **Validates: Requirements 2.3, 2.5**
  - [x] 5.5 Implementar event listeners para input
    - Adicionar listeners de click e keypress na VortexPage
    - Disparar transição em qualquer input do usuário
    - _Requirements: 2.1, 2.2_
  - [x] 5.6 Write property test for input events
    - **Property 1: Input Events Trigger Page Transition**
    - **Validates: Requirements 2.1, 2.2**

- [x] 6. Checkpoint - Verificar transição básica
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implementar animação de zoom no Vortex
  - [x] 7.1 Criar sistema de câmera para zoom
    - Implementar CameraSystem com position, target, fov
    - Criar função zoomTo com duração e easing
    - Conectar zoom com transitionProgress
    - _Requirements: 2.3, 2.4_
  - [x] 7.2 Atualizar Vortex shader com uniforms de transição
    - Adicionar uniform zoomLevel que aumenta durante transição
    - Aumentar rotationSpeed proporcionalmente ao progresso
    - Aumentar distortion intensity durante zoom
    - _Requirements: 2.4_
  - [x] 7.3 Write property test for transition uniforms
    - **Property 3: Transition Uniforms Increase With Progress**
    - **Validates: Requirements 2.4**

- [x] 8. Implementar Light Crack Shader e Página Welcome
  - [x] 8.1 Criar shader WGSL de Light Crack
    - Implementar lightCrack.wgsl com padrão de rachaduras
    - Adicionar efeito de glow e difusão de luz
    - Implementar partículas de fogo/energia nas bordas
    - _Requirements: 3.1, 3.2, 3.6_
  - [x] 8.2 Criar página WelcomePage.vue
    - Implementar canvas com Light Crack shader
    - Adicionar textos minimalistas de boas-vindas
    - Posicionar textos ao redor das rachaduras de luz
    - Aplicar tipografia moderna com animações sutis
    - _Requirements: 3.1, 3.3, 3.4, 3.5_
  - [x] 8.3 Write property test for text contrast
    - **Property 13: Text Contrast Accessibility**
    - **Validates: Requirements 6.4**

- [x] 9. Aperfeiçoar transição entre páginas
  - [x] 9.1 Implementar blend suave entre shaders
    - Criar transição de fade/morph entre Vortex e Light Crack
    - Sincronizar fim do zoom com início das rachaduras
    - Ajustar timing para fluidez cinematográfica
    - _Requirements: 2.5_
  - [x] 9.2 Polir animações e timing
    - Fine-tune das curvas de easing
    - Ajustar velocidades de rotação e zoom
    - Testar em diferentes resoluções
    - _Requirements: 2.3, 2.4, 2.6_

- [x] 10. Checkpoint - Verificar páginas e transição completa
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implementar PDF Exporter
  - [x] 11.1 Criar serviço PDFExporter
    - Instalar jspdf e html2canvas
    - Implementar captura de canvas WebGPU
    - Criar função exportPortfolio que itera páginas
    - _Requirements: 4.1, 4.6_
  - [x] 11.2 Write property test for page capture
    - **Property 6: PDF Exporter Captures All Pages**
    - **Validates: Requirements 4.1**
  - [x] 11.3 Configurar resolução e qualidade do PDF
    - Definir dimensões 1920x1080 mínimo
    - Configurar qualidade de imagem 0.95
    - Implementar page breaks corretos
    - _Requirements: 4.2, 4.4_
  - [x] 11.4 Write property tests for PDF quality
    - **Property 7: PDF Resolution Minimum**
    - **Property 9: PDF Proper Pagination**
    - **Validates: Requirements 4.2, 4.4**
  - [x] 11.5 Implementar geração de filename com timestamp
    - Criar função generateFilename com padrão portfolio-YYYY-MM-DD-HHmmss.pdf
    - _Requirements: 4.5_
  - [x] 11.6 Write property test for filename
    - **Property 10: PDF Filename Contains Timestamp**
    - **Validates: Requirements 4.5**
  - [x] 11.7 Adicionar script pnpm run save-pdf
    - Criar script em package.json
    - Implementar modo headless para captura
    - _Requirements: 4.1_

- [ ] 12. Verificar estética AMOLED no PDF
  - [x] 12.1 Validar preservação de cores escuras
    - Testar captura mantém background preto
    - Verificar cores neon são preservadas
    - _Requirements: 4.3_
  - [x] 12.2 Write property test for dark aesthetic
    - **Property 8: PDF Preserves Dark Aesthetic**
    - **Validates: Requirements 4.3**

- [x] 13. Final Checkpoint - Verificar tudo funciona
  - Ensure all tests pass, ask the user if questions arise.
  - Testar fluxo completo: load → vortex → click → transição → welcome → export PDF

## Notes

- Todas as tasks são obrigatórias para implementação completa
- Cada task referencia requisitos específicos para rastreabilidade
- Checkpoints garantem validação incremental
- Property tests usam fast-check para validação de propriedades universais
- Unit tests validam exemplos específicos e edge cases
- Use `pnpm` para todos os comandos de package management

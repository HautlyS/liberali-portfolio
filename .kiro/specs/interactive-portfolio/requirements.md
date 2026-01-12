# Requirements Document

## Introduction

Sistema de portfólio interativo cyberpunk construído com Vue.js 3 + Vite, apresentando transições cinematográficas entre páginas usando shaders WGSL modernos, design AMOLED escuro com Tailwind CSS, e capacidade de exportação para PDF em formato de apresentação profissional.

## Glossary

- **Portfolio_App**: Aplicação Vue.js principal que gerencia páginas e transições
- **Vortex_Shader**: Shader WGSL que renderiza o efeito de buraco no espaço-tempo na página inicial
- **Light_Crack_Shader**: Shader WGSL que renderiza rachaduras de luz na página de boas-vindas
- **Page_Transition_System**: Sistema que controla animações de zoom e transição entre páginas
- **PDF_Exporter**: Módulo que captura e exporta o site como PDF paginado
- **WebGPU_Renderer**: Sistema de renderização usando WebGPU para shaders WGSL
- **Noise_Generator**: Componente que gera ruído visual estilo cyberpunk

## Requirements

### Requirement 1: Página Inicial com Vortex Cyberpunk

**User Story:** Como visitante, quero ver uma página inicial impactante com estética cyberpunk escura e um vortex animado, para ter uma primeira impressão memorável do portfólio.

#### Acceptance Criteria

1. WHEN the Portfolio_App loads THEN the Vortex_Page SHALL display a full-screen dark AMOLED background with animated noise texture
2. WHEN the Vortex_Shader initializes THEN the WebGPU_Renderer SHALL render a space-time vortex effect at 60fps minimum
3. WHILE the Vortex_Page is active THEN the Noise_Generator SHALL produce subtle high-frequency visual noise overlay
4. THE Vortex_Shader SHALL use modern WGSL syntax with optimized performance for low-light rendering
5. WHEN the page renders THEN the Portfolio_App SHALL maintain GPU memory usage below 256MB

### Requirement 2: Transição Animada de Zoom no Vortex

**User Story:** Como visitante, quero que ao clicar ou pressionar qualquer tecla a câmera faça zoom no vortex, criando uma transição cinematográfica para a próxima página.

#### Acceptance Criteria

1. WHEN a user clicks anywhere on the Vortex_Page THEN the Page_Transition_System SHALL initiate the zoom transition
2. WHEN a user presses any keyboard key on the Vortex_Page THEN the Page_Transition_System SHALL initiate the zoom transition
3. WHEN the zoom transition starts THEN the camera SHALL smoothly accelerate into the vortex center over 1.5-2.5 seconds
4. WHILE the zoom transition is active THEN the Vortex_Shader SHALL increase rotation speed and distortion intensity
5. WHEN the zoom reaches the vortex center THEN the Page_Transition_System SHALL seamlessly blend into the Welcome_Page
6. THE Page_Transition_System SHALL use easing functions for smooth acceleration and deceleration

### Requirement 3: Página de Boas-Vindas com Rachaduras de Luz

**User Story:** Como visitante, quero ver uma página de boas-vindas elegante com efeitos de rachaduras de luz e texto minimalista, para entender o propósito do portfólio.

#### Acceptance Criteria

1. WHEN the Welcome_Page loads THEN the Light_Crack_Shader SHALL render animated light cracks emanating from the screen center
2. THE Light_Crack_Shader SHALL produce realistic light diffusion and glow effects using modern WGSL techniques
3. WHEN the Welcome_Page is displayed THEN the Portfolio_App SHALL show minimal welcome text positioned around the light cracks
4. THE welcome text SHALL use modern typography with subtle animations
5. WHILE the Welcome_Page is active THEN the background SHALL maintain dark AMOLED aesthetic with accent lighting from cracks
6. THE Light_Crack_Shader SHALL render fire/energy particles along the crack edges

### Requirement 4: Exportação para PDF do Portfólio

**User Story:** Como usuário, quero exportar o portfólio completo como PDF paginado, para compartilhar uma versão estática profissional.

#### Acceptance Criteria

1. WHEN the user runs "pnpm run save-pdf" THEN the PDF_Exporter SHALL capture each page of the portfolio
2. THE PDF_Exporter SHALL render each page at high resolution (1920x1080 minimum) with accurate colors
3. WHEN exporting THEN the PDF_Exporter SHALL preserve the dark AMOLED design aesthetic
4. THE PDF_Exporter SHALL organize pages in presentation format with proper page breaks
5. WHEN the export completes THEN the PDF_Exporter SHALL save the file with timestamp in the filename
6. IF a page contains animated shaders THEN the PDF_Exporter SHALL capture a representative static frame

### Requirement 5: Performance e Compatibilidade WebGPU

**User Story:** Como desenvolvedor, quero que os shaders WGSL rodem com alta performance e tenham fallback adequado, para garantir experiência consistente.

#### Acceptance Criteria

1. WHEN the Portfolio_App initializes THEN the WebGPU_Renderer SHALL check for WebGPU support
2. IF WebGPU is not supported THEN the Portfolio_App SHALL display a graceful fallback message
3. THE Vortex_Shader SHALL maintain 60fps on mid-range GPUs (GTX 1060 equivalent or better)
4. THE Light_Crack_Shader SHALL maintain 60fps on mid-range GPUs
5. WHEN shaders compile THEN the WebGPU_Renderer SHALL cache compiled shaders for faster subsequent loads
6. THE Portfolio_App SHALL lazy-load shader resources to minimize initial load time

### Requirement 6: Design System Tailwind AMOLED

**User Story:** Como designer, quero um sistema de design consistente com tema AMOLED escuro e elementos futuristas, para manter coesão visual.

#### Acceptance Criteria

1. THE Portfolio_App SHALL use Tailwind CSS with custom AMOLED dark theme configuration
2. THE color palette SHALL use pure black (#000000) as primary background for AMOLED optimization
3. THE accent colors SHALL include cyberpunk-inspired neons (cyan, magenta, electric blue)
4. WHEN text is displayed THEN the Portfolio_App SHALL use high contrast ratios for readability
5. THE typography SHALL use modern sans-serif fonts with variable weight support
6. THE UI elements SHALL follow minimalist futuristic design principles

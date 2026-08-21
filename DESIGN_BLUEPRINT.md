# Pramiti UI/UX: The "Creative Studio" Blueprint

**Status**: Planning Phase
**Objective**: Completely abandon the "typical AI webapp" (chat bubbles, sidebars, bottom input bars) and create an immersive, Awwwards-winning interactive canvas inspired by high-end editorial and WebGL experiences.

---

## 1. Inspiration Deconstruction
We have analyzed the 7 inspiration sites to extract their core DNA:
- **Squarespace & Vero Studio**: Extreme minimalism, massive editorial typography, and high-contrast negative space. Text is treated as art.
- **Sobha Privy Collection & Moto Card**: High-end luxury. Uses smooth inertial scrolling, magnetic hover effects, and sophisticated color palettes (deep neutrals, metallic/glass accents).
- **The Watch (60fps) & Likova Space**: Pure WebGL immersion. The interface is overlaid on a living, breathing 3D canvas.
- **Luminous Labs**: Clean, clinical precision with high-tech 3D assets and crisp geometric layouts.

### How this translates to Pramiti:
Pramiti will not look like ChatGPT, Claude, or any standard dashboard. It will look like a **digital art gallery or an elite design agency website**. The AI is not a "chatbot" but a "creative collaborator" living inside this canvas.

---

## 2. Core UI/UX Concepts

### A. The "Living Canvas" (Background)
- **Free Open-Source Element**: We will use `@splinetool/react-spline` to embed a free community 3D scene (e.g., a slow-rotating, glass-morphic abstract fluid or kinetic typography sculpture).
- This 3D background will react to the user's cursor position (parallax) and the AI's "thinking" state (speeding up or changing color when generating).

### B. The "Spotlight" Input (Replacing the Chat Bar)
- **Concept**: There is no fixed input bar at the bottom.
- **Initial State**: A massive, center-screen text input (using a luxury Serif font, e.g., 80px size). It reads: *"What shall we create today?"*
- **Interaction**: As the user types, the text scales down fluidly. When they hit enter, the text physically moves up the screen, transforming into the "Header" of the conversation.

### C. Editorial Output (Replacing Chat Bubbles)
- **Concept**: We completely remove message "bubbles".
- **Visuals**: The AI's response is typeset directly onto the canvas like a high-end magazine article.
- **Typography**: 
  - We will mix **Playfair Display** (or Instrument Serif) for beautiful, large headings and conceptual statements.
  - We will use **Inter** or **Manrope** for highly readable, crisp body copy.
- **Layout**: Responses are staggered, utilizing asymmetrical grid layouts (Bento grids for data, wide editorial margins for text).

### D. The "Constellation" History (Replacing the Sidebar)
- **Concept**: Standard left-hand sidebars feel like utility apps.
- **Interaction**: We will use a full-screen overlay menu triggered by a custom animated hamburger menu (magnetic hover).
- **Visuals**: Chat history is presented not as a list, but as a visual "constellation" or a horizontal scroll timeline (using GSAP/Framer Motion) of previous sessions, with large thumbnail previews of the generated content.

---

## 3. Technology & Assets (Free & Open Source)

1. **3D & WebGL**: 
   - [React Spline](https://spline.design/) - For embedding high-quality, free interactive 3D assets without building them from scratch in Three.js.
2. **Typography**:
   - Google Fonts: **Playfair Display** (Editorial/Luxury), **Manrope** (Modern Sans).
3. **Animations**:
   - **Framer Motion** for layout transitions (the input scaling, text reveals).
   - **Lenis Scroll** (Studio Freight) for buttery-smooth inertial scrolling.
4. **Icons**:
   - **Lucide React** (clean, consistent, open-source).

---

## 4. Specific Page Layouts

### The Landing/Entry Experience
- The screen is mostly empty, featuring only the 3D Spline canvas and the massive center text input.
- A minimalist header contains only a subtle brand mark (Pramiti) and a magnetic menu button.
- No buttons—just type and hit enter to begin the journey.

### The Conversation View
- The background remains the 3D canvas (blurred or darkened slightly).
- The user's prompt acts as the page `<h1>`.
- The AI's response flows underneath in a multi-column editorial format.
- Code blocks are styled like beautiful macOS terminal windows with glassmorphism effects.
- If the AI generates UI/Widgets, they appear as floating 3D-styled cards (glass panels) that the user can interact with natively.

### The Persona Switcher
- Instead of a generic dropdown, changing the AI persona triggers a full-page color and typography shift.
- E.g., switching to a "Creative" persona makes the background vibrant and uses Serif fonts. Switching to "Coder" shifts to a brutalist, monospace-heavy dark mode.

---

## 5. Next Steps for Implementation
1. Integrate `@splinetool/react-spline`, `framer-motion`, and `lenis`.
2. Delete the current Sidebar, Header, and InputDock components.
3. Build the `LivingCanvas` background component.
4. Build the `SpotlightInput` component.
5. Build the `EditorialFeed` component.

*(End of Plan)*

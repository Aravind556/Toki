# TOKI - make time matter.

> **Time is not a commodity. It is a canvas.**
>
> Toki is a high-fidelity, minimalist Pomodoro companion engineered for creators, thinkers, and those who treat their attention as their most valuable asset.

---

## THE VISION
Toki transcends the utility of a simple timer. It is a desktop installation designed to transition you into a state of **Flow**. By blending premium aesthetics with distraction-free mechanics, Toki ensures that when you work, you are fully present.

- **Gentle Persistence**: An interface that stays out of your way until the moment of transition.
- **Cinematic Focus**: Visual environments that breathe with your task.
- **Micro-Detailing**: Every transition is powered by GSAP for physics-based, fluid motion.

---

## CORE ARCHITECTURE

### THE RADIANT DIAL
A gesture-based time selection system. Instead of rigid inputs, Toki uses a magnetic radial interface that makes setting your focus period a tactile, intentional act.

### DEEP IMMERSION
When the timer starts, the world recedes. Toki utilizes selective blurring and dimming to isolate your focus objective, creating a digital sanctuary for your work.

### HYBRID PERSISTENCE
- **Local First**: Blazing fast session logging with `Better-SQLite3`.
- **Cloud Sync**: Securely backup your focus history and profile via `Supabase`.
- **Privacy Centric**: Your data belongs to you. Period.

---

## TECHNICAL FABRIC

| Stack | Selection | Purpose |
| :--- | :--- | :--- |
| **Engine** | [Electron](https://www.electronjs.org/) | Native performance & system integration. |
| **Interface** | [React](https://reactjs.org/) | Declarative, component-driven UI. |
| **Motion** | [GSAP](https://greensock.com/gsap/) | High-performance, cinematic animations. |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Modern, utility-first design system. |
| **Backend** | [Supabase](https://supabase.com/) | Real-time auth and cloud database. |

---

## INTO THE FLOW

### System Requirements
*   **Node.js**: v18.0.0 or higher
*   **Operating System**: macOS (Intel/Silicon) or Windows 10+

### Setup
1.  **Clone the Source**
    ```bash
    git clone https://github.com/your-repo/toki.git
    cd toki
    ```

2.  **Initialize Environment**
    ```bash
    npm install
    ```

3.  **Configure Access**
    Create a `.env` file in the root directory:
    ```env
    VITE_SUPABASE_URL=https://your-project.supabase.co
    VITE_SUPABASE_ANON_KEY=your-anon-key
    ```

4.  **Launch**
    ```bash
    npm run dev
    ```

---

## DISTRIBUTION
To create a production-ready, signed executable:
```bash
npm run dist
```
*Artifacts will be generated in the `release/` directory.*

---

## ETHICAL SOURCE
Toki is built for the community. We believe in tools that empower, not exploit. 
**Make every second count.**

*Designed with care .*

import { useRef } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

export function useTomatoAnimations(
  tomatoRef: React.RefObject<HTMLImageElement>,
  shadowRef: React.RefObject<HTMLDivElement>,
  bgRef: React.RefObject<HTMLDivElement>,
  uiHomeRef: React.RefObject<HTMLDivElement>,
  uiFocusRef: React.RefObject<HTMLDivElement>,
  uiCompletionRef: React.RefObject<HTMLDivElement>,
  appStateRef: React.RefObject<string>
) {
  const idleTweenRef = useRef<gsap.core.Tween | null>(null);
  const shadowTweenRef = useRef<gsap.core.Tween | null>(null);

  const killAll = () => {
    gsap.killTweensOf([tomatoRef.current, shadowRef.current, bgRef.current]);
    if (idleTweenRef.current) idleTweenRef.current.kill();
    if (shadowTweenRef.current) shadowTweenRef.current.kill();
  };

  const startRandomIdle = () => {
    if (appStateRef.current !== 'home' || !tomatoRef.current) return;
    killAll();
    
    // Original high-quality randoms
    const destY = gsap.utils.random(-15, 5);
    const destRot = gsap.utils.random(-1.5, 1.5);
    const destScale = gsap.utils.random(0.98, 1.02);
    const dur = gsap.utils.random(3, 5);

    idleTweenRef.current = gsap.to(tomatoRef.current, {
      y: destY,
      rotation: destRot,
      scaleX: destScale,
      scaleY: destScale,
      duration: dur,
      ease: "sine.inOut",
      onComplete: startRandomIdle
    });

    shadowTweenRef.current = gsap.to(shadowRef.current, { 
      scale: 1 + (destY * 0.015), 
      opacity: 0.3 + (destY * 0.01), 
      duration: dur, 
      ease: "sine.inOut" 
    });
  };

  const animateEntrance = () => {
    killAll();
    const tl = gsap.timeline({ onComplete: startRandomIdle });
    
    // The Original Cinematic Path
    tl.fromTo(tomatoRef.current,
      { x: window.innerWidth * 0.8, y: -window.innerHeight * 0.6, scale: 0.25, rotation: -120, opacity: 0 },
      { 
        opacity: 1, 
        duration: 2.5, 
        scale: 1, 
        rotation: 0, 
        motionPath: { 
          path: [
            { x: window.innerWidth * 0.5, y: -window.innerHeight * 0.2 }, 
            { x: window.innerWidth * 0.2, y: window.innerHeight * 0.4 }, 
            { x: -60, y: -30 }, 
            { x: 0, y: -15 }
          ], 
          curviness: 2 
        }, 
        ease: "expo.out" 
      }
    ).to(tomatoRef.current, { y: 0, duration: 0.8, ease: "bounce.out" });

    tl.fromTo(shadowRef.current, { scale: 0, opacity: 0 }, { scale: 1, opacity: 0.3, duration: 1.5, ease: "expo.out" }, "-=1.5");

    if (uiHomeRef.current) {
      gsap.fromTo(uiHomeRef.current.children,
        { opacity: 0, y: 30, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, stagger: 0.1, ease: "power4.out", delay: 1.2 }
      );
    }
  };

  const transitionToFocus = () => {
    killAll();
    const tl = gsap.timeline();
    
    // Synchronized UI movement (The "Perfect" timing)
    tl.to(uiHomeRef.current, { opacity: 0, y: 30, filter: "blur(4px)", scale: 0.98, duration: 0.5, ease: "power3.in", onComplete: () => { gsap.set(uiHomeRef.current, { display: "none" }); } });
    tl.to(bgRef.current, { filter: "blur(12px) brightness(0.95)", duration: 0.8, ease: "power2.out" }, "-=0.3");
    
    tl.to(tomatoRef.current, { 
      scale: 1.10, 
      y: 20, 
      rotation: 0, 
      filter: "blur(0px) drop-shadow(0 40px 60px rgba(192,50,38,0.35))", 
      duration: 1, 
      ease: "expo.out" 
    }, "-=0.2");
    
    tl.to(shadowRef.current, { scale: 1, opacity: 0.2, duration: 1, ease: "expo.out" }, "<");
    
    tl.fromTo(uiFocusRef.current, { display: "flex", opacity: 0, filter: "blur(0px)" }, { display: "flex", opacity: 1, filter: "blur(0px)", duration: 0.01 }, "-=0.5");
    if (uiFocusRef.current) {
      tl.fromTo(uiFocusRef.current.children, { opacity: 0, y: 20, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.15, ease: "power3.out" }, "<");
    }
  };

  const transitionToHomeFromFocus = (onComplete?: () => void) => {
    killAll();
    const tl = gsap.timeline({ onComplete: () => { onComplete?.(); startRandomIdle(); } });
    tl.to(uiFocusRef.current, { opacity: 0, y: -20, filter: "blur(4px)", duration: 0.4, onComplete: () => { gsap.set(uiFocusRef.current, { display: "none" }); } });
    tl.to(bgRef.current, { filter: "blur(0px) brightness(1)", duration: 0.8, ease: "power2.out" }, "-=0.3");
    tl.to(tomatoRef.current, { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }, "-=0.2");
    tl.to(shadowRef.current, { scale: 1, opacity: 0.3, duration: 0.8, ease: "expo.out" }, "<");
    tl.fromTo(uiHomeRef.current, { opacity: 0, y: 20, filter: "blur(6px)", display: "flex", scale: 0.98 }, { opacity: 1, y: 0, filter: "blur(0px)", scale: 1, duration: 0.8, ease: "power4.out" }, "-=0.4");
  };

  const transitionToCompletion = () => {
    killAll();
    gsap.to(bgRef.current, { filter: "blur(30px) brightness(0.8)", duration: 0.8 });
    gsap.to(tomatoRef.current, { scale: 0.9, opacity: 0.4, y: -40, duration: 0.8 });
    gsap.fromTo(uiCompletionRef.current, { display: 'flex', opacity: 0, y: 40, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" });
  };

  const transitionToHomeFromCompletion = (onComplete?: () => void) => {
    killAll();
    const tl = gsap.timeline({ onComplete: () => { onComplete?.(); startRandomIdle(); } });
    tl.to(uiCompletionRef.current, { opacity: 0, scale: 0.95, y: 20, duration: 0.4, onComplete: () => { gsap.set(uiCompletionRef.current, { display: "none" }) } });
    tl.to(bgRef.current, { filter: "blur(0px) brightness(1)", duration: 0.8, ease: "power2.out" }, "-=0.3");
    tl.to(tomatoRef.current, { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }, "-=0.2");
    tl.to(shadowRef.current, { scale: 1, opacity: 0.3, duration: 0.8, ease: "expo.out" }, "<");
    tl.fromTo(uiHomeRef.current, { opacity: 0, y: 20, filter: "blur(6px)", display: "flex", scale: 0.98 }, { opacity: 1, y: 0, filter: "blur(0px)", scale: 1, duration: 0.8, ease: "power4.out" }, "-=0.4");
  };

  const toggleDialAnimations = (isOpening: boolean, dialRef: React.RefObject<HTMLDivElement>) => {
    if (isOpening) {
      gsap.to(tomatoRef.current, { filter: "blur(80px) brightness(2)", duration: 0.8, ease: "power2.out" });
      gsap.to(shadowRef.current, { opacity: 0, duration: 0.8 });
      if (dialRef.current) gsap.fromTo(dialRef.current, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.4)" });
    } else {
      if (dialRef.current) gsap.to(dialRef.current, { opacity: 0, scale: 0.95, duration: 0.4, ease: "power2.in" });
      gsap.to(tomatoRef.current, { filter: "blur(0px) drop-shadow(0 40px 60px rgba(192,50,38,0.35))", duration: 0.6, ease: "power2.in" });
      gsap.to(shadowRef.current, { opacity: 0.3, duration: 0.6 });
    }
  };

  return { animateEntrance, startRandomIdle, transitionToFocus, transitionToHomeFromFocus, transitionToCompletion, transitionToHomeFromCompletion, toggleDialAnimations, killAll };
}

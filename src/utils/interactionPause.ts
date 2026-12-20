interface InteractionPauseOptions {
  /** Element that owns focus and touch interactions. */
  stage: HTMLElement;
  /** Elements whose CSS animation is paused and resumed. */
  animated: HTMLElement[];
  /** Nodes that keep the pause while hovered, preserving node-only mouse behavior. */
  hoverTargets?: HTMLElement[];
  /** Milliseconds to keep the pause after a touch ends. */
  holdMs?: number;
  /** Called whenever the paused state changes. */
  onChange?: (paused: boolean) => void;
}

/**
 * Pauses animations while a node is hovered, the stage has focus, or a touch
 * is in progress. Returns a cleanup function that removes every listener.
 */
export function pauseOnInteraction({
  stage,
  animated,
  hoverTargets = [],
  holdMs = 0,
  onChange,
}: InteractionPauseOptions): () => void {
  let hoverCount = 0;
  let focusActive = false;
  let holdActive = false;
  let timer = 0;

  const apply = () => {
    const paused = hoverCount > 0 || focusActive || holdActive;
    for (const element of animated) element.style.animationPlayState = paused ? 'paused' : '';
    onChange?.(paused);
  };

  const onEnter = () => {
    hoverCount += 1;
    apply();
  };
  const onLeave = () => {
    hoverCount = Math.max(0, hoverCount - 1);
    apply();
  };
  const onFocusIn = () => {
    focusActive = true;
    apply();
  };
  const onFocusOut = (event: FocusEvent) => {
    if (!stage.contains(event.relatedTarget as Node)) {
      focusActive = false;
      apply();
    }
  };
  const hold = () => {
    window.clearTimeout(timer);
    holdActive = true;
    apply();
  };
  const release = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      holdActive = false;
      apply();
    }, holdMs);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'touch') hold();
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType === 'touch') release();
  };

  for (const target of hoverTargets) {
    target.addEventListener('mouseenter', onEnter);
    target.addEventListener('mouseleave', onLeave);
  }
  stage.addEventListener('focusin', onFocusIn);
  stage.addEventListener('focusout', onFocusOut);
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);

  return () => {
    window.clearTimeout(timer);
    for (const target of hoverTargets) {
      target.removeEventListener('mouseenter', onEnter);
      target.removeEventListener('mouseleave', onLeave);
    }
    stage.removeEventListener('focusin', onFocusIn);
    stage.removeEventListener('focusout', onFocusOut);
    stage.removeEventListener('pointerdown', onPointerDown);
    stage.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('pointercancel', onPointerUp);
  };
}

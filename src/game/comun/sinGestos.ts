const evitar = (event: Event) => { if (event.cancelable) event.preventDefault(); };

/**
 * `ref` para el grupo de botones que se mantienen pulsados. En el iPhone, dejar el dedo puesto elige texto, abre la lupa o
 * amplía la página, y Safari corta entonces la pulsación; eso solo se evita en `touchstart`, no en `pointerdown`, y con un
 * oyente no pasivo, que React no pone. Los eventos de puntero siguen llegando, pero no los `click`: dentro no puede haber
 * botones que dependan de él.
 */
export function sinGestosTactiles(nodo: HTMLElement | null) {
  nodo?.addEventListener("touchstart", evitar, { passive: false });
  return () => nodo?.removeEventListener("touchstart", evitar);
}

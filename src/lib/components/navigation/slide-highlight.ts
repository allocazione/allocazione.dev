import { waapi } from "animejs/waapi";

export type HighlightPosition = {
  opacity: number;
  transform?: string;
  width?: string;
  height?: string;
};

export function slideHighlight(element: HTMLElement, position: HighlightPosition) {
  let animation: ReturnType<typeof waapi.animate> | undefined;

  Object.assign(element.style, position);

  return {
    update(nextPosition: HighlightPosition) {
      const positionChanged = (Object.keys(nextPosition) as (keyof HighlightPosition)[]).some(
        (property) => nextPosition[property] !== position[property],
      );

      position = nextPosition;
      if (!positionChanged) return;

      animation?.cancel();
      const durationMs = Number(
        getComputedStyle(element).getPropertyValue("--highlight-duration-ms"),
      );
      if (!durationMs || typeof element.animate !== "function") {
        Object.assign(element.style, position);
        return;
      }

      animation = waapi.animate(element, {
        ...position,
        duration: durationMs,
        ease: "cubic-bezier(0, 0, 0.2, 1)",
      });
    },
    destroy() {
      animation?.revert();
    },
  };
}

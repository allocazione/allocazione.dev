export type HighlightPosition = {
  opacity: number;
  transform?: string;
  width?: string;
  height?: string;
};

export function slideHighlight(element: HTMLElement, position: HighlightPosition) {
  Object.assign(element.style, position);

  return {
    update(nextPosition: HighlightPosition) {
      Object.assign(element.style, nextPosition);
    },
  };
}

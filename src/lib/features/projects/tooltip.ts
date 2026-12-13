export function tooltip(anchor: HTMLElement, label: string) {
  const tooltipElement = document.createElement("div");
  tooltipElement.className =
    "pointer-events-none fixed z-[9999] whitespace-nowrap rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-black shadow-xl tracking-tight origin-bottom";
  tooltipElement.setAttribute("aria-hidden", "true");

  const text = document.createTextNode(label);
  const arrow = document.createElement("span");
  arrow.className =
    "absolute left-1/2 top-full -translate-x-1/2 -mt-px border-x-[5px] border-x-transparent border-t-[5px] border-t-accent";
  tooltipElement.append(text, arrow);

  const frames = [
    { opacity: 0, transform: "scale(0.95)" },
    { opacity: 1, transform: "scale(1)" },
  ];
  let animation: Animation | undefined;

  function showTooltip() {
    animation?.cancel();
    document.body.append(tooltipElement);

    const anchorBounds = anchor.getBoundingClientRect();
    const tooltipBounds = tooltipElement.getBoundingClientRect();
    const centeredLeft = anchorBounds.left + (anchorBounds.width - tooltipBounds.width) / 2;
    const left = Math.max(
      0,
      Math.min(centeredLeft, document.documentElement.clientWidth - tooltipBounds.width),
    );

    tooltipElement.style.left = `${left}px`;
    tooltipElement.style.top = `${anchorBounds.top - tooltipBounds.height - 8}px`;

    animation = tooltipElement.animate(frames, {
      duration: 150,
      easing: "ease-out",
      fill: "both",
    });
  }

  function hideTooltip() {
    animation?.cancel();
    animation = tooltipElement.animate(frames.toReversed(), {
      duration: 150,
      easing: "ease-out",
      fill: "both",
    });

    animation.onfinish = () => tooltipElement.remove();
  }

  anchor.addEventListener("mouseenter", showTooltip);
  anchor.addEventListener("mouseleave", hideTooltip);

  return {
    update(nextLabel: string) {
      text.data = nextLabel;
    },
    destroy() {
      animation?.cancel();
      tooltipElement.remove();
      anchor.removeEventListener("mouseenter", showTooltip);
      anchor.removeEventListener("mouseleave", hideTooltip);
    },
  };
}

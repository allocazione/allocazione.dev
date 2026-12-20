<script lang="ts">
  import Ticker from "./Ticker.svelte";

  const bolognaTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  let time = $state("00:00:00");

  function updateTime() {
    time = bolognaTime.format(new Date());
  }

  $effect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    function syncClock() {
      clearInterval(interval);
      if (document.hidden) return;

      updateTime();
      interval = setInterval(updateTime, 1000);
    }

    syncClock();
    document.addEventListener("visibilitychange", syncClock);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", syncClock);
    };
  });
</script>

<div class="relative z-10 flex flex-col h-full items-center justify-center text-center">
  <div
    class="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-700 pointer-events-none clock-glow"
  >
    <div class="w-32 h-32 bg-white/3 rounded-full blur-[50px]"></div>
  </div>

  <div class="font-space-mono text-accent flex items-end gap-1 mb-2 tracking-wider">
    <time class="sr-only" datetime={time}>{time}</time>
    <Ticker value={time} />
  </div>

  <div class="mt-4 flex flex-col items-center gap-1">
    <span lang="en" class="text-[10px] text-gray-500 tracking-widest mt-1">in Bologna, Italy</span>
  </div>
</div>

<style>
  @media (hover: hover) {
    :global(.group:hover) .clock-glow {
      opacity: 1;
    }
  }
</style>

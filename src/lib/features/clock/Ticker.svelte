<script lang="ts">
  let { value = "0" }: { value?: string } = $props();

  const decimalDigits = "0123456789";

  const characters = $derived(value.split(""));
</script>

<div class="relative flex flex-row" aria-hidden="true">
  {#each characters as character}
    {#if character === ":"}
      <span class="text-3xl sm:text-4xl font-light opacity-50 px-0.5">:</span>
    {:else}
      <div
        class="relative overflow-hidden h-10 sm:h-12 w-5 sm:w-6"
        style="transform: translateZ(0); backface-visibility: hidden;"
      >
        <div
          class="absolute w-full flex flex-col transition-transform duration-300 ease-in-out"
          style="transform: translateY(-{Number(character) * 10}%);"
        >
          {#each decimalDigits as digit}
            <div class="flex justify-center items-center h-10 sm:h-12">
              <span class="text-3xl sm:text-4xl font-light" style="backface-visibility: hidden;">
                {digit}
              </span>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  {/each}
</div>

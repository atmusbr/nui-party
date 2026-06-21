<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";

const props = defineProps({
  to: {},
  params: {},
  icon: {},
  label: {},
  variant: { default: "default" },
});

const buttonClass = computed(() =>
  props.variant === "outline"
    ? "ring-1 ring-white/50 text-white/50 hover:ring-white/75 hover:text-white/75"
    : theme.grayscale
      ? "bg-white text-black hover:bg-neutral-300"
      : "bg-main text-mainText hover:bg-mainHover",
);
</script>

<template>
  <component
    :is="to ? 'router-link' : 'button'"
    :to="{ name: to, params }"
    :class="[
      'rounded-md py-1.5 px-4 text-sm transition flex items-center gap-1',
      buttonClass,
    ]"
  >
    <component :is="icon" class="size-4 min-w-4" />
    <p>{{ label }}</p>
  </component>
</template>

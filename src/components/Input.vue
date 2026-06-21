<script setup>
import { ref, watch } from "vue";
import { theme } from "@stores/theme";

const props = defineProps({
  type: { default: "text" },
  icon: {},
  label: {},
  placeholder: {},
  modelValue: {},
});

const emit = defineEmits(["update:modelValue"]);

const focused = ref(false);
const value = ref(props.modelValue);
const inputRef = ref(null);

watch(
  () => props.modelValue,
  (v) => {
    value.value = v;
  },
);
watch(value, (v) => {
  emit("update:modelValue", v);
});

const setFocus = (state) => {
  focused.value = state;
};

defineExpose({
  focus: () => {
    inputRef.value?.focus?.();
  },
});
</script>

<template>
  <div
    :class="[
      'relative bg-from/60 ring-1 rounded-lg flex flex-col items-start transition-all',
      focused
        ? theme.grayscale
          ? 'ring-white'
          : 'ring-main'
        : 'ring-white/10',
    ]"
  >
    <label
      :class="[
        'absolute flex items-center justify-center gap-2 pointer-events-none transition-all left-4',
        focused || value ? 'top-4 text-xs' : 'top-1/2 -translate-y-1/2',
      ]"
    >
      <component
        :is="icon"
        :class="[
          'transition-all',
          [
            theme.grayscale ? 'text-white/50' : 'text-main',
            focused || value ? 'size-3 min-w-3' : 'size-4 min-w-4',
          ],
        ]"
      />
      <span class="text-white/50 whitespace-nowrap">{{ label }}</span>
    </label>
    <p
      :class="[
        'absolute top-1/2 -translate-y-1/2 left-4 text-white/50 pointer-events-none mt-3 transition-opacity',
        { 'opacity-0': !focused || value },
      ]"
    >
      {{ placeholder }}
    </p>
    <input
      v-model="value"
      :type="type"
      class="w-full bg-transparent flex items-center px-4 pb-4 pt-10"
      @focus="setFocus(true)"
      @blur="setFocus(false)"
      ref="inputRef"
    />
  </div>
</template>

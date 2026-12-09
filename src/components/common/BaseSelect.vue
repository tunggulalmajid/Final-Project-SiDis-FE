<template>
  <div ref="containerRef" class="relative space-y-1.5">
    <label v-if="label" class="block text-sm font-semibold text-midnight-harbor">
      {{ label }}
      <span v-if="required" class="text-signal-blue">*</span>
    </label>

    <button
      type="button"
      :disabled="disabled"
      @click="toggleOpen"
      :class="[
        'w-full flex items-center justify-between gap-2 bg-canvas-white border rounded-input px-4 py-3 text-sm text-left transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
        isOpen
          ? 'border-signal-blue shadow-xl-2'
          : 'border-sea-fog hover:border-pale-steel'
      ]"
    >
      <span :class="selectedOption ? 'text-midnight-harbor font-medium truncate' : 'text-pale-steel truncate'">
        {{ selectedOption ? selectedOption.label : placeholder }}
      </span>
      <ChevronDown
        :class="[
          'w-4 h-4 text-slate-channel shrink-0 transition-transform duration-150',
          isOpen ? 'rotate-180 text-signal-blue' : ''
        ]"
      />
    </button>

    <!-- Dropdown Menu (always opens below input) -->
    <div
      v-if="isOpen"
      class="absolute top-full left-0 right-0 mt-1.5 z-50 bg-canvas-white border border-sea-fog rounded-input shadow-xl overflow-hidden"
    >
      <div v-if="searchable && options.length > 6" class="p-2 border-b border-sea-fog bg-ice-tint/40">
        <div class="flex items-center gap-2 bg-canvas-white border border-sea-fog rounded-input px-3 py-1.5">
          <Search class="w-3.5 h-3.5 text-pale-steel shrink-0" />
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            placeholder="Cari pilihan..."
            class="w-full bg-transparent text-xs text-midnight-harbor placeholder:text-pale-steel focus:outline-none"
          />
        </div>
      </div>

      <div class="max-h-56 overflow-y-auto py-1">
        <div v-if="filteredOptions.length === 0" class="px-4 py-3 text-xs text-pale-steel text-center">
          Pilihan tidak ditemukan.
        </div>
        <button
          v-for="opt in filteredOptions"
          :key="String(opt.value)"
          type="button"
          @click="selectOption(opt)"
          :class="[
            'w-full flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-left transition-colors cursor-pointer',
            opt.value === modelValue
              ? 'bg-ice-tint text-midnight-harbor font-bold'
              : 'text-midnight-harbor hover:bg-ice-tint/60'
          ]"
        >
          <span class="truncate">{{ opt.label }}</span>
          <Check v-if="opt.value === modelValue" class="w-4 h-4 text-signal-blue shrink-0" />
        </button>
      </div>
    </div>

    <p v-if="error" class="text-xs font-semibold text-midnight-harbor">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { ChevronDown, Check, Search } from 'lucide-vue-next';

const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: '' },
  options: { type: Array, default: () => [] }, // [{ label, value }]
  label: { type: String, default: '' },
  placeholder: { type: String, default: 'Pilih salah satu...' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  searchable: { type: Boolean, default: true },
  error: { type: String, default: '' }
});

const emit = defineEmits(['update:modelValue', 'change']);

const containerRef = ref(null);
const searchInputRef = ref(null);
const isOpen = ref(false);
const searchQuery = ref('');

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue) || null
);

const filteredOptions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter((opt) => String(opt.label).toLowerCase().includes(q));
});

function toggleOpen() {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    searchQuery.value = '';
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
}

function selectOption(opt) {
  emit('update:modelValue', opt.value);
  emit('change', opt.value);
  isOpen.value = false;
  searchQuery.value = '';
}

function handleClickOutside(e) {
  if (containerRef.value && !containerRef.value.contains(e.target)) {
    isOpen.value = false;
  }
}

function handleEscape(e) {
  if (e.key === 'Escape') isOpen.value = false;
}

watch(
  () => props.disabled,
  (val) => {
    if (val) isOpen.value = false;
  }
);

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('keydown', handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('keydown', handleEscape);
});
</script>

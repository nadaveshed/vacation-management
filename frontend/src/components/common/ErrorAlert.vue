<template>
  <Transition name="fade">
    <div v-if="message" class="alert" :class="`alert--${variant}`">
      <span>{{ message }}</span>
      <button v-if="dismissible" class="dismiss" @click="emit('dismiss')">✕</button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  message: string;
  variant?: 'error' | 'success' | 'warning';
  dismissible?: boolean;
}>(), { variant: 'error', dismissible: false });

const emit = defineEmits<{ dismiss: [] }>();
</script>

<style scoped>
.alert {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0.65rem 1rem; border-radius: 6px;
  font-size: 0.875rem; margin-bottom: 1rem;
}
.alert--error   { background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
.alert--success { background: #d1fae5; color: #065f46; border: 1px solid #6ee7b7; }
.alert--warning { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }

.dismiss { background: none; border: none; cursor: pointer; font-size: 0.85rem; color: inherit; opacity: 0.7; }
.dismiss:hover { opacity: 1; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

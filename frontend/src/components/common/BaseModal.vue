<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="modal-overlay"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @click.self="emit('close')"
        @keydown.escape="emit('close')"
      >
        <div class="modal-box">
          <div class="modal-header">
            <h3 :id="titleId">{{ title }}</h3>
            <button class="close-btn" aria-label="Close dialog" @click="emit('close')">✕</button>
          </div>
          <div class="modal-body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="modal-footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue';

const props = defineProps<{ show: boolean; title: string }>();
const emit = defineEmits<{ close: [] }>();

const titleId = computed(() => `modal-title-${props.title.replace(/\s+/g, '-').toLowerCase()}`);

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.show) emit('close');
};

watch(() => props.show, open => {
  if (open) {
    document.addEventListener('keydown', onKeydown);
    document.body.style.overflow = 'hidden';
  } else {
    document.removeEventListener('keydown', onKeydown);
    document.body.style.overflow = '';
  }
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
});
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex; justify-content: center; align-items: center;
  z-index: 1000;
}
.modal-box {
  background: #fff;
  border-radius: 12px;
  width: 440px; max-width: 95vw;
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.15);
  overflow: hidden;
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.modal-header h3 { margin: 0; font-size: 1.05rem; color: #111827; }
.close-btn { background: none; border: none; cursor: pointer; font-size: 1rem; color: #6b7280; padding: 0.25rem; }
.close-btn:hover { color: #111827; }

.modal-body { padding: 1.5rem; }
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  display: flex; justify-content: flex-end; gap: 0.5rem;
}

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>

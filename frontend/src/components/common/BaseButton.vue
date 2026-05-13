<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="['base-btn', `base-btn--${variant}`, { 'base-btn--loading': loading }]"
    v-bind="$attrs"
  >
    <span v-if="loading" class="spinner" />
    <slot />
  </button>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  disabled?: boolean;
}>(), {
  variant: 'primary',
  type: 'button',
  loading: false,
  disabled: false,
});
</script>

<style scoped>
.base-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  border: none;
  transition: background-color 0.2s, opacity 0.2s;
}
.base-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.base-btn--primary   { background: #2563eb; color: #fff; }
.base-btn--primary:hover:not(:disabled)   { background: #1d4ed8; }
.base-btn--secondary { background: #e5e7eb; color: #374151; }
.base-btn--secondary:hover:not(:disabled) { background: #d1d5db; }
.base-btn--danger    { background: #ef4444; color: #fff; }
.base-btn--danger:hover:not(:disabled)    { background: #dc2626; }
.base-btn--success   { background: #10b981; color: #fff; }
.base-btn--success:hover:not(:disabled)   { background: #059669; }

.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>

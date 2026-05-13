<template>
  <div class="loader-wrap">
    <div class="spinner" />
    <span v-if="message" class="message">{{ message }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message?: string }>();
</script>

<style scoped>
.loader-wrap {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 0.75rem; padding: 2rem;
}
.spinner {
  width: 32px; height: 32px;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
.message { font-size: 0.875rem; color: #6b7280; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>

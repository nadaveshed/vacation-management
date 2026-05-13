<template>
  <div class="empty-state">
    <span class="icon">{{ icon }}</span>
    <p>{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ message: string; icon?: string }>(), { icon: '📭' });
</script>

<style scoped>
.empty-state {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 3rem 1rem; gap: 0.5rem; color: #9ca3af;
}
.icon { font-size: 2rem; }
p { margin: 0; font-size: 0.9rem; }
</style>

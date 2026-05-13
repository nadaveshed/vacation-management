<template>
  <div class="app-layout">
    <AppSidebar />
    <div class="main-area">
      <AppTopbar />
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppTopbar from '@/components/layout/AppTopbar.vue';
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100%;
  background: #f3f4f6;
  overflow: hidden;
}

.main-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

/* On mobile the sidebar is fixed/absolute, so the main area should fill the full width */
@media (max-width: 767px) {
  .app-layout { display: block; }
  .main-area { width: 100%; height: 100%; }
}
</style>

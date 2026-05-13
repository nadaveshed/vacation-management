<template>
  <header class="topbar">
    <button class="hamburger" @click="toggle" :aria-label="isOpen ? 'Close menu' : 'Open menu'">
      <span class="bar" :class="{ open: isOpen }" />
      <span class="bar" :class="{ open: isOpen }" />
      <span class="bar" :class="{ open: isOpen }" />
    </button>

    <div class="user-info">
      <span v-if="currentUser">👋 Welcome, <strong>{{ currentUser.name }}</strong></span>
      <span v-else>Welcome</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/stores/userStore';
import { useSidebar } from '@/composables/useSidebar';

const { currentUser } = storeToRefs(useUserStore());
const { isOpen, toggle } = useSidebar();
</script>

<style scoped>
.topbar {
  background: white;
  height: 60px;
  min-height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.25rem 0 1rem;
  box-shadow: 0 1px 4px rgba(0,0,0,0.07);
  z-index: 10;
}

.hamburger {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: background 0.15s;
}
.hamburger:hover { background: #f3f4f6; }

.bar {
  display: block;
  width: 20px;
  height: 2px;
  background: #4b5563;
  border-radius: 2px;
  transform-origin: center;
  transition: transform 0.25s, opacity 0.25s;
}

/* Animate to X when open */
.bar:nth-child(1).open { transform: translateY(7px) rotate(45deg); }
.bar:nth-child(2).open { opacity: 0; transform: scaleX(0); }
.bar:nth-child(3).open { transform: translateY(-7px) rotate(-45deg); }

.user-info { font-size: 0.9rem; color: #4b5563; }
</style>

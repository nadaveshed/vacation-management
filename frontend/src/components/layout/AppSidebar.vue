<template>
  <!-- Mobile overlay -->
  <Transition name="fade">
    <div v-if="isOpen" class="overlay" @click="close" />
  </Transition>

  <Transition name="slide">
    <nav v-show="isOpen" class="sidebar">
      <div class="sidebar-header">
        <h3>Vacation Mgr</h3>
      </div>

      <ul class="nav-links">
        <li>
          <router-link to="/requester" active-class="active" @click="onNavClick">
            <span class="icon">📝</span> Requester
          </router-link>
        </li>
        <li>
          <router-link to="/validator" active-class="active" @click="onNavClick">
            <span class="icon">👁️</span> Validator
          </router-link>
        </li>
      </ul>

      <div class="sidebar-footer">
        <button class="btn-add-user" @click="showModal = true">+ Add User</button>
      </div>

      <BaseModal :show="showModal" title="Add New User" @close="closeModal">
        <ErrorAlert :message="error" dismissible @dismiss="error = ''" />
        <BaseInput
          id="new-user-name"
          v-model="name"
          label="Name"
          placeholder="Full name"
          required
          @keyup.enter="submit"
        />
        <template #footer>
          <BaseButton variant="secondary" @click="closeModal">Cancel</BaseButton>
          <BaseButton variant="primary" :loading="loading" @click="submit">Add User</BaseButton>
        </template>
      </BaseModal>
    </nav>
  </Transition>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useUserStore } from '@/stores/userStore';
import { useSidebar } from '@/composables/useSidebar';
import { getErrorMessage } from '@/api/axios';
import BaseModal from '@/components/common/BaseModal.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';

const userStore = useUserStore();
const { isOpen, close } = useSidebar();

const showModal = ref(false);
const name = ref('');
const loading = ref(false);
const error = ref('');

const isMobile = () => window.innerWidth < 768;

const onNavClick = () => {
  if (isMobile()) close();
};

const closeModal = () => {
  showModal.value = false;
  name.value = '';
  error.value = '';
};

const submit = async () => {
  if (!name.value.trim()) { error.value = 'Name is required.'; return; }
  error.value = '';
  loading.value = true;
  try {
    await userStore.createUser(name.value.trim());
    closeModal();
  } catch (err) {
    error.value = getErrorMessage(err);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.sidebar {
  width: 240px;
  flex-shrink: 0;
  height: 100%;
  background-color: #2f4050;
  color: #a7b1c2;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  z-index: 200;
}

.sidebar-header {
  padding: 1.5rem;
  background-color: #233140;
  color: white;
  text-align: center;
}
.sidebar-header h3 { margin: 0; font-size: 1.25rem; }

.nav-links { list-style: none; padding: 0; margin: 0; flex: 1; }
.nav-links li { border-bottom: 1px solid #233140; }
.nav-links a {
  display: flex; align-items: center;
  padding: 1rem 1.5rem;
  color: #a7b1c2; text-decoration: none;
  transition: all 0.2s;
}
.nav-links a:hover, .nav-links a.active { color: white; background-color: #293846; }
.nav-links a.active { border-left: 4px solid #1ab394; }
.icon { margin-right: 0.75rem; }

.sidebar-footer { padding: 1rem 1.5rem; border-top: 1px solid #233140; }
.btn-add-user {
  width: 100%; padding: 0.6rem 1rem;
  background-color: #1ab394; color: white;
  border: none; border-radius: 6px;
  font-size: 0.875rem; font-weight: 600;
  cursor: pointer; transition: background-color 0.2s;
}
.btn-add-user:hover { background-color: #178a74; }

/* Mobile: fixed overlay drawer */
@media (max-width: 767px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    box-shadow: 4px 0 20px rgba(0,0,0,0.25);
  }

  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.45);
    z-index: 199;
  }
}

/* Slide transition */
.slide-enter-active, .slide-leave-active { transition: transform 0.28s ease; }
.slide-enter-from, .slide-leave-to { transform: translateX(-100%); }

/* Fade transition for overlay */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

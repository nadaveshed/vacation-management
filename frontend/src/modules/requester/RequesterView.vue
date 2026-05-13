<template>
  <div class="page">
    <h2 class="page-title">My Vacation Requests</h2>

    <!-- Submit form -->
    <div class="card">
      <h3 class="card-title">New Request</h3>

      <ErrorAlert :message="formError" dismissible @dismiss="formError = ''" />
      <ErrorAlert v-if="formSuccess" :message="formSuccess" variant="success" dismissible @dismiss="formSuccess = ''" />

      <form @submit.prevent="submitForm" class="form">
        <div class="form-field form-field--inline">
          <label for="user-select">Requester <span class="req">*</span></label>
            <select id="user-select" v-model="selectedUserId" @change="onUserChange">
              <option disabled :value="null">— Select a requester —</option>
              <option v-for="u in userStore.requesterUsers" :key="u.id" :value="u.id">{{ u.name }}</option>
            </select>
        </div>

        <div class="form-row form-row--dates">
          <BaseInput
            id="start-date"
            v-model="form.start_date"
            type="date"
            label="Start Date"
            :min="today"
            :max="form.end_date || undefined"
            required
            @update:modelValue="form.end_date = form.end_date && form.end_date < form.start_date ? '' : form.end_date"
          />
          <BaseInput
            id="end-date"
            v-model="form.end_date"
            type="date"
            label="End Date"
            :min="form.start_date || today"
            required
          />
        </div>

        <BaseInput
          id="reason"
          v-model="form.reason"
          type="textarea"
          label="Reason"
          placeholder="Optional reason for the request"
        />

        <div class="form-actions">
          <BaseButton type="submit" :loading="submitting">Submit Request</BaseButton>
        </div>
      </form>
    </div>

    <!-- Requests list -->
    <div class="card">
      <h3 class="card-title">My Requests</h3>

      <Loader v-if="vacationStore.loading" message="Loading requests..." />
      <ErrorAlert v-else-if="vacationStore.error" :message="vacationStore.error" />
      <EmptyState v-else-if="!vacationStore.requests.length" message="You haven't submitted any requests yet." />

      <template v-else>
        <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="sortable" @click="toggleSort('start_date')">
                Start Date <span class="sort-icon">{{ sortIndicator('start_date') }}</span>
              </th>
              <th class="sortable" @click="toggleSort('end_date')">
                End Date <span class="sort-icon">{{ sortIndicator('end_date') }}</span>
              </th>
              <th>Reason</th>
              <th>Status</th>
              <th>Comments</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in vacationStore.requests" :key="r.id">
              <td>{{ r.start_date }}</td>
              <td>{{ r.end_date }}</td>
              <td>{{ r.reason || '—' }}</td>
              <td><span :class="['badge', `badge--${r.status.toLowerCase()}`]">{{ r.status }}</span></td>
              <td>{{ r.comments || '—' }}</td>
              <td>{{ new Date(r.created_at).toLocaleDateString() }}</td>
            </tr>
          </tbody>
        </table>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/stores/userStore';
import { useVacationStore } from '@/stores/vacationStore';
import { getErrorMessage } from '@/api/axios';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';
import Loader from '@/components/common/Loader.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const userStore = useUserStore();
const vacationStore = useVacationStore();
const { currentUser } = storeToRefs(userStore);

const today = new Date().toISOString().slice(0, 10);

const selectedUserId = ref<number | null>(null);
const form = ref({ start_date: '', end_date: '', reason: '' });
const formError = ref('');
const formSuccess = ref('');
const submitting = ref(false);
const sortBy = ref<'start_date' | 'end_date' | null>(null);
const sortOrder = ref<'asc' | 'desc'>('asc');

const onUserChange = () => {
  const user = userStore.users.find(u => u.id === selectedUserId.value);
  if (user) userStore.setCurrentUser(user);
  loadRequests();
};

const loadRequests = () => {
  if (!selectedUserId.value) return;
  vacationStore.fetchRequests({
    user_id: selectedUserId.value,
    ...(sortBy.value ? { sort_by: sortBy.value, sort_order: sortOrder.value } : {}),
  });
};

const toggleSort = (col: 'start_date' | 'end_date') => {
  if (sortBy.value === col) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = col;
    sortOrder.value = 'asc';
  }
  loadRequests();
};

const sortIndicator = (col: 'start_date' | 'end_date') => {
  if (sortBy.value !== col) return '↕';
  return sortOrder.value === 'asc' ? '↑' : '↓';
};

const submitForm = async () => {
  if (!selectedUserId.value) { formError.value = 'Please select a user.'; return; }
  if (!form.value.start_date || !form.value.end_date) { formError.value = 'Start and end dates are required.'; return; }
  formError.value = '';
  formSuccess.value = '';
  submitting.value = true;
  try {
    await vacationStore.submitRequest({
      user_id: selectedUserId.value,
      start_date: form.value.start_date,
      end_date: form.value.end_date,
      reason: form.value.reason || undefined,
    });
    form.value = { start_date: '', end_date: '', reason: '' };
    formSuccess.value = 'Request submitted successfully!';
    loadRequests();
  } catch (err) {
    formError.value = getErrorMessage(err);
  } finally {
    submitting.value = false;
  }
};

onMounted(async () => {
  await userStore.fetchUsers();
  if (currentUser.value) selectedUserId.value = currentUser.value.id;
  loadRequests();
});
</script>

<style scoped>
.page { padding: 2rem; max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; width: 100%; }
.table-wrap { overflow-x: auto; width: 100%; }
.page-title { margin: 0 0 0.5rem; font-size: 1.5rem; color: #111827; }

.card { background: white; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); padding: 1.5rem; }
.card-title { margin: 0 0 1.25rem; font-size: 1.1rem; color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.75rem; }

.form { display: flex; flex-direction: column; gap: 1rem; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.form-row--dates { grid-template-columns: 180px 180px; }

.form-field { display: flex; flex-direction: column; gap: 0.25rem; }
.form-field--inline { width: fit-content; min-width: 220px; }
.form-field label { font-size: 0.875rem; font-weight: 500; color: #374151; }
.form-field select { padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.875rem; min-width: 0; }
.req { color: #ef4444; }
.form-actions { display: flex; justify-content: flex-end; }

.table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
.table th { background: #f9fafb; padding: 0.75rem; text-align: left; border-bottom: 2px solid #e5e7eb; font-weight: 600; color: #374151; white-space: nowrap; }
.table td { padding: 0.75rem; border-bottom: 1px solid #f3f4f6; color: #4b5563; }
.table tr:last-child td { border-bottom: none; }

.sortable { cursor: pointer; user-select: none; }
.sortable:hover { background: #f0f9ff; }
.sort-icon { font-size: 0.75rem; color: #9ca3af; }

.badge { padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
.badge--pending  { background: #fef3c7; color: #92400e; }
.badge--approved { background: #d1fae5; color: #065f46; }
.badge--rejected { background: #fee2e2; color: #b91c1c; }

@media (max-width: 640px) {
  .form-row, .form-row--dates { grid-template-columns: 1fr; }
  .form-field--inline { width: 100%; }
  .page { padding: 1rem; }
}
</style>

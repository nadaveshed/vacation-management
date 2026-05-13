<template>
  <div class="page">
    <h2 class="page-title">All Vacation Requests</h2>

    <!-- Filters -->
    <div class="card filters-card">
      <div class="filters">
        <div class="filter-field">
          <label for="filter-status">Status</label>
          <select id="filter-status" v-model="filterStatus" @change="loadRequests">
            <option value="">All</option>
            <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
        <div class="filter-field">
          <label for="filter-user">Requester</label>
          <select id="filter-user" v-model="filterUserId" @change="loadRequests">
            <option value="">All</option>
            <option v-for="u in userStore.requesterUsers" :key="u.id" :value="String(u.id)">{{ u.name }}</option>
          </select>
        </div>
        <BaseButton variant="secondary" @click="clearFilters">Clear</BaseButton>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <Loader v-if="vacationStore.loading" message="Loading requests..." />
      <ErrorAlert v-else-if="vacationStore.error" :message="vacationStore.error" />
      <EmptyState v-else-if="!vacationStore.requests.length" message="No vacation requests found." />

      <template v-else>
        <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Employee</th>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in vacationStore.requests" :key="r.id">
              <td>{{ r.user?.name ?? `User #${r.user_id}` }}</td>
              <td>{{ r.start_date }}</td>
              <td>{{ r.end_date }}</td>
              <td>{{ r.reason || '—' }}</td>
              <td><span :class="['badge', `badge--${r.status.toLowerCase()}`]">{{ r.status }}</span></td>
              <td>{{ r.comments || '—' }}</td>
              <td>{{ new Date(r.created_at).toLocaleDateString() }}</td>
              <td>
                <div v-if="r.status === 'Pending'" class="actions">
                  <BaseButton variant="success" @click="openAction(r, 'Approved')">Approve</BaseButton>
                  <BaseButton variant="danger"  @click="openAction(r, 'Rejected')">Reject</BaseButton>
                </div>
                <span v-else class="no-action">—</span>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </template>
    </div>

    <!-- Action modal -->
    <BaseModal :show="!!activeRequest" :title="actionTitle" @close="closeModal">
      <ErrorAlert :message="modalError" dismissible @dismiss="modalError = ''" />

      <p class="confirm-text">
        {{ actionVerb }} vacation request for <strong>{{ activeRequest?.user?.name }}</strong>
        ({{ activeRequest?.start_date }} → {{ activeRequest?.end_date }})?
      </p>

      <BaseInput
        v-if="pendingStatus === 'Rejected'"
        id="modal-comment"
        v-model="comment"
        type="textarea"
        label="Rejection reason"
        placeholder="Required when rejecting"
        required
      />
      <BaseInput
        v-else
        id="modal-comment-opt"
        v-model="comment"
        type="textarea"
        label="Comment (optional)"
        placeholder="Optional note"
      />

      <template #footer>
        <BaseButton variant="secondary" @click="closeModal">Cancel</BaseButton>
        <BaseButton :variant="pendingStatus === 'Approved' ? 'success' : 'danger'" :loading="acting" @click="confirmAction">
          {{ actionVerb }}
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '@/stores/userStore';
import { useVacationStore } from '@/stores/vacationStore';
import { getErrorMessage } from '@/api/axios';
import { RequestStatus, type VacationRequest } from '@/types';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseInput from '@/components/common/BaseInput.vue';
import BaseModal from '@/components/common/BaseModal.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';
import Loader from '@/components/common/Loader.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const userStore = useUserStore();
const vacationStore = useVacationStore();

const statuses = Object.values(RequestStatus);

const filterStatus = ref('');
const filterUserId = ref<string>('');
const sortBy = ref<'start_date' | 'end_date' | null>(null);
const sortOrder = ref<'asc' | 'desc'>('asc');

const activeRequest = ref<VacationRequest | null>(null);
const pendingStatus = ref<'Approved' | 'Rejected'>('Approved');
const comment = ref('');
const acting = ref(false);
const modalError = ref('');

const actionTitle = computed(() =>
  pendingStatus.value === 'Approved' ? 'Approve Request' : 'Reject Request'
);
const actionVerb = computed(() =>
  pendingStatus.value === 'Approved' ? 'Approve' : 'Reject'
);

const loadRequests = () => {
  vacationStore.fetchRequests({
    ...(filterStatus.value ? { status: filterStatus.value as RequestStatus } : {}),
    ...(filterUserId.value ? { user_id: Number(filterUserId.value) } : {}),
    ...(sortBy.value ? { sort_by: sortBy.value, sort_order: sortOrder.value } : {}),
  });
};

const clearFilters = () => {
  filterStatus.value = '';
  filterUserId.value = '';
  sortBy.value = null;
  loadRequests();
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

const openAction = (r: VacationRequest, status: 'Approved' | 'Rejected') => {
  activeRequest.value = r;
  pendingStatus.value = status;
  comment.value = '';
  modalError.value = '';
};

const closeModal = () => {
  activeRequest.value = null;
  comment.value = '';
  modalError.value = '';
};

const confirmAction = async () => {
  if (!activeRequest.value) return;
  if (pendingStatus.value === 'Rejected' && !comment.value.trim()) {
    modalError.value = 'A comment is required when rejecting.';
    return;
  }
  acting.value = true;
  modalError.value = '';
  try {
    await vacationStore.updateStatus(activeRequest.value.id, {
      status: pendingStatus.value as RequestStatus,
      comments: comment.value.trim() || undefined,
    });
    closeModal();
    loadRequests();
  } catch (err) {
    modalError.value = getErrorMessage(err);
  } finally {
    acting.value = false;
  }
};

onMounted(async () => {
  await userStore.fetchUsers();
  loadRequests();
});
</script>

<style scoped>
.page { padding: 2rem; max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; width: 100%; }
.table-wrap { overflow-x: auto; width: 100%; }
.page-title { margin: 0 0 0.5rem; font-size: 1.5rem; color: #111827; }

.card { background: white; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); padding: 1.5rem; }
.filters-card { padding: 1rem 1.5rem; }

.filters { display: flex; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }
.filter-field { display: flex; flex-direction: column; gap: 0.25rem; }
.filter-field label { font-size: 0.8rem; font-weight: 500; color: #374151; }
.filter-field select { padding: 0.45rem 0.75rem; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.875rem; min-width: 140px; }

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

.actions { display: flex; gap: 0.4rem; }
.no-action { color: #d1d5db; }

.confirm-text { margin: 0 0 1rem; color: #374151; font-size: 0.9rem; }

@media (max-width: 768px) { .page { padding: 1rem; } }
</style>

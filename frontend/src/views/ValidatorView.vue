<template>
  <div class="view-container">
    <h1>Validator Dashboard</h1>
    
    <div class="card filter-card">
      <div class="filter-group">
        <label for="status-filter">Filter by Status:</label>
        <select id="status-filter" v-model="filterStatus" @change="fetchRequests">
          <option value="">All</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>
    </div>

    <div class="card list-card">
      <h2>All Requests</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Requester</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="req in requests" :key="req.id">
              <td>{{ req.user?.name || 'Unknown' }}</td>
              <td>{{ req.start_date }}</td>
              <td>{{ req.end_date }}</td>
              <td>{{ req.reason }}</td>
              <td>
                <span :class="['status-badge', req.status.toLowerCase()]">{{ req.status }}</span>
              </td>
              <td>
                <div v-if="req.status === 'Pending'" class="actions">
                  <button @click="openActionModal(req, 'Approved')" class="btn btn-success btn-sm">Approve</button>
                  <button @click="openActionModal(req, 'Rejected')" class="btn btn-danger btn-sm">Reject</button>
                </div>
                <span v-else>{{ req.comments || '-' }}</span>
              </td>
            </tr>
            <tr v-if="requests.length === 0">
              <td colspan="6" class="text-center">No requests found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Action (Approve/Reject) -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>{{ modalAction }} Request</h3>
        <p>Are you sure you want to <strong>{{ modalAction.toLowerCase() }}</strong> this request?</p>
        
        <div v-if="modalAction === 'Rejected'" class="form-group">
          <label for="comments">Comments (Required)*</label>
          <textarea id="comments" v-model="comments" placeholder="Reason for rejection..."></textarea>
        </div>
        
        <div class="modal-actions">
          <button @click="closeModal" class="btn btn-secondary">Cancel</button>
          <button @click="submitAction" class="btn" :class="modalAction === 'Approved' ? 'btn-success' : 'btn-danger'">Confirm</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const requests = ref([]);
const filterStatus = ref('');
const showModal = ref(false);
const modalAction = ref('');
const selectedRequest = ref(null);
const comments = ref('');

const fetchRequests = async () => {
  try {
    let url = 'http://localhost:3000/api/vacations';
    if (filterStatus.value) {
      url += `?status=${filterStatus.value}`;
    }
    const response = await axios.get(url);
    requests.value = response.data;
  } catch (error) {
    console.error("Error fetching requests:", error);
  }
};

const openActionModal = (request, action) => {
  selectedRequest.value = request;
  modalAction.value = action;
  showModal.value = true;
  comments.value = '';
};

const closeModal = () => {
  showModal.value = false;
  selectedRequest.value = null;
  modalAction.value = '';
  comments.value = '';
};

const submitAction = async () => {
  if (modalAction.value === 'Rejected' && !comments.value) {
    alert("Comments are required when rejecting a request");
    return;
  }

  try {
    await axios.patch(`http://localhost:3000/api/vacations/${selectedRequest.value.id}`, {
      status: modalAction.value,
      comments: comments.value
    });
    closeModal();
    fetchRequests();
  } catch (error) {
    console.error("Error updating request:", error);
  }
};

onMounted(() => {
  fetchRequests();
});
</script>

<style scoped>
.view-container {
  padding: 2rem;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  margin-bottom: 2rem;
}

.filter-card {
  display: flex;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

label {
  font-weight: 500;
  color: #374151;
}

select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
  color: #1f2937;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th, td {
  padding: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
}

th {
  font-weight: 600;
  color: #4b5563;
  font-size: 0.875rem;
}

td {
  font-size: 0.875rem;
  color: #1f2937;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.pending {
  background-color: #fef3c7;
  color: #d97706;
}

.status-badge.approved {
  background-color: #d1fae5;
  color: #059669;
}

.status-badge.rejected {
  background-color: #fee2e2;
  color: #dc2626;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: background-color 0.2s;
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}

.btn-success {
  background-color: #10b981;
  color: white;
}

.btn-success:hover {
  background-color: #059669;
}

.btn-danger {
  background-color: #ef4444;
  color: white;
}

.btn-danger:hover {
  background-color: #dc2626;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover {
  background-color: #d1d5db;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 1rem;
}

.form-group {
  margin-top: 1rem;
  margin-bottom: 1rem;
}

textarea {
  width: 100%;
  height: 100px;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  resize: vertical;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.text-center {
  text-align: center;
}
</style>

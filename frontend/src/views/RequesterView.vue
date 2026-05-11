<template>
  <div class="view-container">
    <h1>Requester Dashboard</h1>
    <div class="dashboard-grid">
      <div class="card form-card">
        <h2>Submit Vacation Request</h2>
        <form @submit.prevent="submitRequest">
          <div class="form-group">
            <label for="start_date">Start Date*</label>
            <input type="date" id="start_date" v-model="form.start_date" required />
          </div>
          <div class="form-group">
            <label for="end_date">End Date*</label>
            <input type="date" id="end_date" v-model="form.end_date" required />
          </div>
          <div class="form-group">
            <label for="reason">Reason</label>
            <textarea id="reason" v-model="form.reason" placeholder="Optional reason..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Submit</button>
        </form>
      </div>

      <div class="card list-card">
        <h2>My Requests</h2>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Comments</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req in requests" :key="req.id">
                <td>{{ req.start_date }}</td>
                <td>{{ req.end_date }}</td>
                <td>{{ req.reason }}</td>
                <td>
                  <span :class="['status-badge', req.status.toLowerCase()]">{{ req.status }}</span>
                </td>
                <td>{{ req.comments || '-' }}</td>
              </tr>
              <tr v-if="requests.length === 0">
                <td colspan="5" class="text-center">No requests found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const form = ref({
  start_date: '',
  end_date: '',
  reason: ''
});

const requests = ref([]);
const userId = 1; // Mock user ID for now

const fetchRequests = async () => {
  try {
    const response = await axios.get(`http://localhost:3000/api/vacations?user_id=${userId}`);
    requests.value = response.data;
  } catch (error) {
    console.error("Error fetching requests:", error);
  }
};

const submitRequest = async () => {
  try {
    await axios.post('http://localhost:3000/api/vacations', {
      user_id: userId,
      ...form.value
    });
    // Reset form
    form.value = { start_date: '', end_date: '', reason: '' };
    // Refresh list
    fetchRequests();
  } catch (error) {
    console.error("Error submitting request:", error);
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

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  margin-top: 1rem;
}

@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
  color: #1f2937;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.25rem;
}

input[type="date"],
textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

textarea {
  height: 100px;
  resize: vertical;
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

.btn-primary {
  background-color: #2563eb;
  color: white;
}

.btn-primary:hover {
  background-color: #1d4ed8;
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

.text-center {
  text-align: center;
}
</style>

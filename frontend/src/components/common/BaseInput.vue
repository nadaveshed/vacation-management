<template>
  <div class="input-group">
    <label v-if="label" :for="id">{{ label }}<span v-if="required" class="required">*</span></label>
    <textarea
      v-if="type === 'textarea'"
      :id="id"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :class="{ 'has-error': error }"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <input
      v-else
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      :required="required"
      :class="{ 'has-error': error }"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="error" class="error-text">{{ error }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue?: string;
  label?: string;
  id?: string;
  type?: string;
  placeholder?: string;
  min?: string;
  max?: string;
  required?: boolean;
  error?: string;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<style scoped>
.input-group { display: flex; flex-direction: column; gap: 0.25rem; }

label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}
.required { color: #ef4444; margin-left: 2px; }

input, textarea {
  width: 100%;
  min-width: 0;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  font-family: inherit;
  box-sizing: border-box;
  transition: border-color 0.15s;
}
input:focus, textarea:focus { outline: none; border-color: #2563eb; }
input.has-error, textarea.has-error { border-color: #ef4444; }
textarea { resize: vertical; min-height: 90px; }

.error-text { font-size: 0.75rem; color: #dc2626; }
</style>

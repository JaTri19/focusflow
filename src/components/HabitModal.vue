<template>
    <div class="modal" v-if="visible">
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Add Habit</h3>
                <button class="modal-close" @click="$emit('close')">&times;</button>
            </div>
            <form @submit.prevent="handleSubmit">
                <div class="form-group">
                    <label for="habit-name">Habit Name</label>
                    <input type="text" id="habit-name" v-model="form.name" required placeholder="e.g., Morning Exercise">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="habit-icon">Icon</label>
                        <select id="habit-icon" v-model="form.icon">
                            <option v-for="icon in predefinedIcons" :key="icon.value" :value="icon.value">
                                {{ icon.value }} - {{ icon.label }}
                            </option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="habit-color">Color</label>
                        <input type="color" id="habit-color" v-model="form.color" style="height: 48px; padding: 4px;">
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" @click="$emit('close')">Cancel</button>
                    <button type="submit" class="btn-primary">Save Habit</button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
    visible: Boolean
})

const emit = defineEmits(['close', 'save'])

const predefinedIcons = [
    { value: '🏃', label: 'Exercise' },
    { value: '💧', label: 'Drink Water' },
    { value: '📚', label: 'Read' },
    { value: '🧘', label: 'Meditate' },
    { value: '💪', label: 'Workout' },
    { value: '💤', label: 'Sleep Well' },
    { value: '🥗', label: 'Eat Healthy' },
    { value: '💻', label: 'Code/Work' },
    { value: '🎨', label: 'Creativity' },
    { value: '🎵', label: 'Music/Practice' },
    { value: '🧹', label: 'Chores' },
    { value: '📝', label: 'Journaling' },
    { value: '💊', label: 'Vitamins/Meds' },
    { value: '💰', label: 'Save Money' },
    { value: '🚫', label: 'Quit Bad Habit' }
]

const form = ref({
    name: '',
    icon: '🏃',
    color: '#6366f1'
})

watch(() => props.visible, (newVal) => {
    if (newVal) {
        form.value = {
            name: '',
            icon: '🏃',
            color: '#6366f1'
        }
    }
})

const handleSubmit = () => {
    emit('save', { ...form.value })
    emit('close')
}
</script>

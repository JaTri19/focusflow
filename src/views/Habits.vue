<template>
    <section class="view active" id="habits-view">
        <div class="view-header">
            <h2 class="view-title">Habit Tracker</h2>
            <button class="btn-primary" @click="showModal = true">
                <span>+</span> Add Habit
            </button>
        </div>

        <div class="habits-container" id="habits-container">
            <p v-if="habits.length === 0" class="empty-state">No habits yet. Start building good habits!</p>
            <HabitItem 
                v-for="habit in habits" 
                :key="habit.id" 
                :habit="habit" 
                @delete="handleDeleteRequest" 
                @toggle="toggleHabitDate" 
            />
        </div>

        <HabitModal :visible="showModal" @close="showModal = false" @save="addHabit" />
        
        <ConfirmDialog
            :visible="showConfirm"
            title="Delete Habit"
            message="Are you sure you want to delete this habit? All progress will be lost."
            confirmText="Delete"
            cancelText="Cancel"
            @confirm="confirmDelete"
            @cancel="showConfirm = false"
        />
    </section>
</template>

<script setup>
import { ref } from 'vue'
import { useHabits } from '../composables/useHabits'
import HabitItem from '../components/HabitItem.vue'
import HabitModal from '../components/HabitModal.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const { habits, addHabit, deleteHabit, toggleHabitDate } = useHabits()
const showModal = ref(false)
const showConfirm = ref(false)
const habitToDelete = ref(null)

const handleDeleteRequest = (habitId) => {
    habitToDelete.value = habitId
    showConfirm.value = true
}

const confirmDelete = () => {
    if (habitToDelete.value) {
        deleteHabit(habitToDelete.value)
        habitToDelete.value = null
    }
    showConfirm.value = false
}
</script>

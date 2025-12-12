<template>
    <section class="view active" id="tasks-view">
        <div class="view-header">
            <h2 class="view-title">Tasks</h2>
            <button class="btn-primary" @click="openAddModal">
                <span>+</span> Add Task
            </button>
        </div>

        <div class="tasks-container">
            <div class="kanban-board">
                <!-- Todo Column -->
                <div 
                    class="kanban-column" 
                    data-status="todo"
                    @dragover.prevent
                    @drop="onDrop($event, 'todo')"
                >
                    <h3 class="kanban-header">To Do <span class="task-count">{{ todoTasks.length }}</span></h3>
                    <div class="kanban-tasks" id="todo-tasks">
                        <div 
                            v-for="task in todoTasks" 
                            :key="task.id"
                            class="task-card"
                            draggable="true"
                            @dragstart="onDragStart($event, task)"
                            @dragend="onDragEnd"
                        >
                           <TaskCardContent :task="task" @edit="openEditModal" @delete="handleDeleteRequest" />
                        </div>
                    </div>
                </div>

                <!-- Doing Column -->
                <div 
                    class="kanban-column" 
                    data-status="doing"
                    @dragover.prevent
                    @drop="onDrop($event, 'doing')"
                >
                    <h3 class="kanban-header">Doing <span class="task-count">{{ doingTasks.length }}</span></h3>
                    <div class="kanban-tasks" id="doing-tasks">
                         <div 
                            v-for="task in doingTasks" 
                            :key="task.id"
                            class="task-card"
                            draggable="true"
                            @dragstart="onDragStart($event, task)"
                            @dragend="onDragEnd"
                        >
                           <TaskCardContent :task="task" @edit="openEditModal" @delete="handleDeleteRequest" />
                        </div>
                    </div>
                </div>

                <!-- Done Column -->
                <div 
                    class="kanban-column" 
                    data-status="done"
                    @dragover.prevent
                    @drop="onDrop($event, 'done')"
                >
                    <h3 class="kanban-header">Done <span class="task-count">{{ doneTasks.length }}</span></h3>
                    <div class="kanban-tasks" id="done-tasks">
                         <div 
                            v-for="task in doneTasks" 
                            :key="task.id"
                            class="task-card"
                            draggable="true"
                            @dragstart="onDragStart($event, task)"
                            @dragend="onDragEnd"
                        >
                           <TaskCardContent :task="task" @edit="openEditModal" @delete="handleDeleteRequest" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <TaskModal 
            :visible="showModal" 
            :taskToEdit="selectedTask" 
            @close="closeModal"
            @save="handleSaveTask"
        />

        <ConfirmDialog
            :visible="showConfirm"
            title="Delete Task"
            message="Are you sure you want to delete this task? This action cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            @confirm="confirmDelete"
            @cancel="showConfirm = false"
        />
    </section>
</template>

<script setup>
import { ref } from 'vue'
import { useTodos } from '../composables/useTodos'
import TaskModal from '../components/TaskModal.vue'
import TaskCardContent from '../components/TaskCardContent.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const { todoTasks, doingTasks, doneTasks, addTask, updateTask, moveTask, deleteTask } = useTodos()

const showModal = ref(false)
const selectedTask = ref(null)
const showConfirm = ref(false)
const taskToDelete = ref(null)

const openAddModal = () => {
    selectedTask.value = null
    console.log('Opening add modal, selectedTask:', selectedTask.value)
    showModal.value = true
}

const openEditModal = (task) => {
    selectedTask.value = { ...task } // Create a copy to avoid direct mutation
    console.log('Opening edit modal, selectedTask:', selectedTask.value)
    showModal.value = true
}

const handleSaveTask = (taskData) => {
    console.log('handleSaveTask received:', taskData)
    if (taskData.id) {
        console.log('Calling updateTask with id:', taskData.id)
        updateTask(taskData.id, taskData)
    } else {
        console.log('Calling addTask')
        addTask(taskData)
    }
    closeModal()
}

const closeModal = () => {
    showModal.value = false
    selectedTask.value = null
    console.log('Modal closed, selectedTask reset')
}

const handleDeleteRequest = (taskId) => {
    taskToDelete.value = taskId
    showConfirm.value = true
}

const confirmDelete = () => {
    if (taskToDelete.value) {
        deleteTask(taskToDelete.value)
        taskToDelete.value = null
    }
    showConfirm.value = false
}

// Drag and Drop Logic
const onDragStart = (event, task) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', task.id)
    event.dataTransfer.dropEffect = 'move'
    event.target.classList.add('dragging')
}

const onDragEnd = (event) => {
    event.target.classList.remove('dragging')
    // Fallback cleanup
    document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'))
}

const onDrop = (event, newStatus) => {
    event.preventDefault()
    const taskId = event.dataTransfer.getData('text/plain')
    if (taskId) {
        moveTask(taskId, newStatus)
    }
    // Visual cleanup is handled by dragend, but we can do it here too just in case
    document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'))
}
</script>

<style scoped>
/* Scoped styles specific to this view if any not covered by global css */
</style>

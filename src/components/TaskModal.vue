<template>
    <div class="modal" v-if="visible">
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">{{ isEdit ? 'Edit Task' : 'Add Task' }}</h3>
                <button class="modal-close" @click="handleClose">&times;</button>
            </div>
            <form @submit.prevent="handleSubmit">
                <div class="form-group">
                    <label for="task-title">Task Title</label>
                    <input type="text" id="task-title" v-model="form.title" required placeholder="Enter task title">
                </div>
                <div class="form-group">
                    <label for="task-description">Description</label>
                    <textarea id="task-description" v-model="form.description" rows="3" placeholder="Optional description"></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="task-category">Category</label>
                        <select id="task-category" v-model="form.category">
                            <option value="work">Work</option>
                            <option value="personal">Personal</option>
                            <option value="study">Study</option>
                            <option value="health">Health</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="task-priority">Priority</label>
                        <select id="task-priority" v-model="form.priority">
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="task-deadline">Deadline</label>
                    <input type="date" id="task-deadline" v-model="form.deadline">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" @click="handleClose">Cancel</button>
                    <button type="submit" class="btn-primary">Save Task</button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
    visible: Boolean,
    taskToEdit: Object
})

const emit = defineEmits(['close', 'save'])

const isEdit = ref(false)
const form = ref({
    id: undefined,
    title: '',
    description: '',
    category: 'work',
    priority: 'medium',
    deadline: ''
})

watch(() => props.visible, (newVal) => {
    if (newVal) {
        console.log('Modal opened, taskToEdit:', props.taskToEdit)
        if (props.taskToEdit) {
            isEdit.value = true
            // Ensure we copy the ID and all fields
            form.value = { 
                id: props.taskToEdit.id,
                title: props.taskToEdit.title || '',
                description: props.taskToEdit.description || '',
                category: props.taskToEdit.category || 'work',
                priority: props.taskToEdit.priority || 'medium',
                deadline: props.taskToEdit.deadline || ''
            }
            console.log('Form populated for edit:', form.value)
        } else {
            isEdit.value = false
            resetForm()
            console.log('Form reset for new task')
        }
    }
})

const resetForm = () => {
    form.value = {
        id: undefined,
        title: '',
        description: '',
        category: 'work',
        priority: 'medium',
        deadline: ''
    }
}

const handleSubmit = () => {
    console.log('TaskModal handleSubmit, form:', form.value)
    // Emit the form directly. It contains the ID if editing.
    emit('save', { ...form.value })
    resetForm()
    emit('close')
}

const handleClose = () => {
    resetForm()
    emit('close')
}
</script>

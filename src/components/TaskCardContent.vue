<template>
    <div class="task-card-content">
        <div class="task-card-header">
            <div class="task-card-title">{{ task.title }}</div>
            <div class="task-card-actions">
                <button class="task-action-btn" @click.stop="$emit('edit', task)">✏️</button>
                <button class="task-action-btn" @click.stop="$emit('delete', task.id)">🗑️</button>
            </div>
        </div>
        <div v-if="task.description" class="task-card-description">{{ task.description }}</div>
        <div class="task-card-footer">
            <div>
                <span class="task-category-badge" :class="task.category">{{ task.category }}</span>
                <span class="task-priority" :class="task.priority">{{ task.priority }}</span>
            </div>
            <div v-if="task.deadline" class="task-deadline" :class="{ overdue: isOverdue(task.deadline) }">
                📅 {{ formatDate(task.deadline) }}
            </div>
        </div>
    </div>
</template>

<script setup>
import { Utils } from '../utils'

const props = defineProps({
    task: Object
})

defineEmits(['edit', 'delete'])

const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
}

const isOverdue = (dateString) => {
    const isDone = props.task.status === 'done'
    return !isDone && Utils.isPast(dateString)
}
</script>

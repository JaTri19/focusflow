import { ref, computed } from 'vue'
import { useStorage } from './useStorage'
import { Utils } from '../utils'

// Global state for tasks to ensure reactivity across components (Dashboard + Tasks view)
const tasks = ref([])
const initialized = ref(false)

export function useTodos() {
    const { get, set, KEYS } = useStorage()

    const init = () => {
        if (!initialized.value) {
            tasks.value = get(KEYS.TASKS, [])
            console.log('Tasks loaded:', tasks.value)
            initialized.value = true
        }
    }

    const saveTasks = () => {
        set(KEYS.TASKS, tasks.value)
        console.log('Tasks saved:', tasks.value)
    }

    const addTask = (taskData) => {
        // Don't include id from taskData, generate new one
        const { id, ...cleanData } = taskData
        const newTask = {
            id: Utils.generateId(),
            status: taskData.status || 'todo',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            completedAt: null,
            ...cleanData
        }
        console.log('Adding new task:', newTask)
        tasks.value.push(newTask)
        saveTasks()
        Utils.showNotification('Task added successfully!', 'success')
    }

    const updateTask = (id, updates) => {
        console.log('Updating task with id:', id, 'updates:', updates)
        const index = tasks.value.findIndex(t => t.id === id)
        console.log('Found task at index:', index)

        if (index !== -1) {
            // Remove id from updates to prevent overwriting
            const { id: _, status, createdAt, completedAt, ...updateData } = updates

            tasks.value[index] = {
                ...tasks.value[index],
                ...updateData,
                updatedAt: new Date().toISOString()
            }
            console.log('Task updated:', tasks.value[index])
            saveTasks()
            Utils.showNotification('Task updated successfully!', 'success')
        } else {
            console.error('Task not found with id:', id)
        }
    }

    const deleteTask = (id) => {
        console.log('Deleting task with id:', id)
        const beforeCount = tasks.value.length
        tasks.value = tasks.value.filter(t => t.id !== id)
        const afterCount = tasks.value.length
        console.log(`Deleted ${beforeCount - afterCount} task(s)`)
        saveTasks()
        Utils.showNotification('Task deleted', 'info')
    }

    const moveTask = (id, newStatus) => {
        console.log('Moving task:', id, 'to status:', newStatus)
        const task = tasks.value.find(t => t.id === id)
        if (task) {
            task.status = newStatus
            task.updatedAt = new Date().toISOString()
            if (newStatus === 'done') {
                task.completedAt = new Date().toISOString()
            } else {
                task.completedAt = null
            }
            console.log('Task moved:', task)
            saveTasks()
        } else {
            console.error('Task not found for move:', id)
        }
    }

    // Computed properties
    const todoTasks = computed(() => tasks.value.filter(t => t.status === 'todo'))
    const doingTasks = computed(() => tasks.value.filter(t => t.status === 'doing'))
    const doneTasks = computed(() => tasks.value.filter(t => t.status === 'done'))

    const todayTasks = computed(() => {
        const today = Utils.getDateString()
        return tasks.value.filter(task => {
            if (!task.deadline) return false
            return Utils.getDateString(new Date(task.deadline)) === today
        })
    })

    const todayCompletedCount = computed(() => {
        const today = Utils.getDateString()
        return tasks.value.filter(task => {
            if (!task.completedAt) return false
            return Utils.getDateString(new Date(task.completedAt)) === today
        }).length
    })

    // Initialize on first use
    init()

    return {
        tasks,
        todoTasks,
        doingTasks,
        doneTasks,
        todayTasks,
        todayCompletedCount,
        addTask,
        updateTask,
        deleteTask,
        moveTask
    }
}

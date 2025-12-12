import { ref, computed } from 'vue'
import { useStorage } from './useStorage'
import { Utils } from '../utils'

const habits = ref([])
const initialized = ref(false)

export function useHabits() {
    const { get, set, KEYS } = useStorage()

    const init = () => {
        if (!initialized.value) {
            habits.value = get(KEYS.HABITS, [])
            initialized.value = true
        }
    }

    const saveHabits = () => {
        set(KEYS.HABITS, habits.value)
    }

    const addHabit = (habit) => {
        const newHabit = {
            id: Utils.generateId(),
            completedDates: [],
            createdAt: new Date().toISOString(),
            ...habit
        }
        habits.value.push(newHabit)
        saveHabits()
        Utils.showNotification('Habit added successfully!', 'success')
    }

    const deleteHabit = (id) => {
        habits.value = habits.value.filter(h => h.id !== id)
        saveHabits()
        Utils.showNotification('Habit deleted', 'info')
    }

    const toggleHabitDate = (habitId, dateString) => {
        const habit = habits.value.find(h => h.id === habitId)
        if (!habit) return

        const index = habit.completedDates.indexOf(dateString)
        if (index > -1) {
            habit.completedDates.splice(index, 1)
        } else {
            habit.completedDates.push(dateString)
        }
        saveHabits()
    }

    const getStreak = (habit) => {
        return Utils.calculateStreak(habit.completedDates)
    }

    // Computed
    const todayCompletedCount = computed(() => {
        const today = Utils.getDateString()
        return habits.value.filter(h => h.completedDates.includes(today)).length
    })

    const bestStreak = computed(() => {
        if (habits.value.length === 0) return 0
        const streaks = habits.value.map(h => Utils.calculateStreak(h.completedDates))
        return Math.max(...streaks)
    })

    // Initialize
    init()

    return {
        habits,
        addHabit,
        deleteHabit,
        toggleHabitDate,
        getStreak,
        todayCompletedCount,
        bestStreak
    }
}

import { ref } from 'vue'

const KEYS = {
    TASKS: 'focusflow_tasks',
    HABITS: 'focusflow_habits',
    POMODORO: 'focusflow_pomodoro',
    THEME: 'focusflow_theme',
    SETTINGS: 'focusflow_settings',
    PLAYLIST: 'focusflow_playlist',
    REFLECTIONS: 'focusflow_reflections'
}

export function useStorage() {

    const get = (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error reading ${key} from localStorage:`, error);
            return defaultValue;
        }
    }

    const set = (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error writing ${key} to localStorage:`, error);
            return false;
        }
    }

    const remove = (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing ${key} from localStorage:`, error);
            return false;
        }
    }

    const performExport = () => {
        const data = {}
        Object.values(KEYS).forEach(key => {
            data[key] = get(key)
        })
        data.exportDate = new Date().toISOString()

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `focusflow_backup_${new Date().toISOString().slice(0, 10)}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    const performImport = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result)

                    // Validate basic structural integrity?
                    // Just overwrite keys present in backup
                    Object.values(KEYS).forEach(key => {
                        if (data[key] !== undefined) {
                            set(key, data[key])
                        }
                    })
                    resolve(true)
                } catch (err) {
                    reject(err)
                }
            }
            reader.readAsText(file)
        })
    }

    return {
        KEYS,
        get,
        set,
        remove,
        performExport,
        performImport
    }
}

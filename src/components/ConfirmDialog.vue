<template>
    <div class="modal confirm-modal" v-if="visible" @click.self="onCancel">
        <div class="modal-content confirm-content">
            <div class="confirm-header">
                <div class="confirm-icon-wrapper">
                    <div class="confirm-icon-circle">
                        <svg class="confirm-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                        </svg>
                    </div>
                </div>
            </div>
            
            <div class="confirm-body">
                <h3 class="confirm-title">{{ title }}</h3>
                <p class="confirm-message">{{ message }}</p>
            </div>
            
            <div class="confirm-actions">
                <button class="btn-cancel" @click="onCancel">
                    <span class="btn-icon">✕</span>
                    {{ cancelText }}
                </button>
                <button class="btn-delete" @click="onConfirm">
                    <span class="btn-icon">🗑️</span>
                    {{ confirmText }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    visible: Boolean,
    title: {
        type: String,
        default: 'Confirm Action'
    },
    message: {
        type: String,
        default: 'Are you sure you want to proceed?'
    },
    confirmText: {
        type: String,
        default: 'Delete'
    },
    cancelText: {
        type: String,
        default: 'Cancel'
    }
})

const emit = defineEmits(['confirm', 'cancel'])

const onConfirm = () => {
    emit('confirm')
}

const onCancel = () => {
    emit('cancel')
}
</script>

<style scoped>
.confirm-modal {
    animation: fadeIn 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    backdrop-filter: blur(8px);
    background: rgba(0, 0, 0, 0.7);
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.confirm-content {
    max-width: 440px;
    padding: 0;
    overflow: hidden;
    animation: slideUpBounce 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: 1px solid var(--border-color);
}

@keyframes slideUpBounce {
    0% {
        opacity: 0;
        transform: translateY(40px) scale(0.9);
    }
    100% {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.confirm-header {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    padding: 2rem 2rem 1.5rem;
    position: relative;
    overflow: hidden;
}

.confirm-header::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% {
        opacity: 0.5;
        transform: scale(1);
    }
    50% {
        opacity: 0.8;
        transform: scale(1.1);
    }
}

.confirm-icon-wrapper {
    display: flex;
    justify-content: center;
    position: relative;
    z-index: 1;
}

.confirm-icon-circle {
    width: 80px;
    height: 80px;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px solid rgba(255, 255, 255, 0.3);
    animation: iconBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

@keyframes iconBounce {
    0% {
        transform: scale(0) rotate(-180deg);
    }
    60% {
        transform: scale(1.1) rotate(10deg);
    }
    100% {
        transform: scale(1) rotate(0deg);
    }
}

.confirm-icon-svg {
    width: 40px;
    height: 40px;
    color: white;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.confirm-body {
    padding: 2rem 2rem 1.5rem;
    text-align: center;
    background: var(--bg-secondary);
}

.confirm-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 0.75rem;
    letter-spacing: -0.02em;
}

.confirm-message {
    color: var(--text-secondary);
    font-size: 1rem;
    line-height: 1.6;
    margin: 0;
}

.confirm-actions {
    display: flex;
    gap: 0.75rem;
    padding: 1.5rem 2rem 2rem;
    background: var(--bg-secondary);
    border-top: 1px solid var(--border-color);
}

.confirm-actions button {
    flex: 1;
    padding: 0.875rem 1.5rem;
    border-radius: var(--radius-md);
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    position: relative;
    overflow: hidden;
}

.btn-icon {
    font-size: 1.1rem;
    display: inline-flex;
    align-items: center;
}

.btn-cancel {
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border: 2px solid var(--border-color);
}

.btn-cancel:hover {
    background: var(--bg-hover);
    border-color: var(--text-tertiary);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-cancel:active {
    transform: translateY(0);
}

.btn-delete {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
    border: 2px solid transparent;
}

.btn-delete::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s;
}

.btn-delete:hover::before {
    left: 100%;
}

.btn-delete:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(239, 68, 68, 0.5);
}

.btn-delete:active {
    transform: translateY(0);
}
</style>

interface AlertProps {
  type: 'info' | 'warning' | 'error';
  message: string;
  onDismiss?: () => void;
}

const styles: Record<AlertProps['type'], { container: string; icon: string }> = {
  info: {
    container: 'border-blue-200 bg-blue-50 text-blue-800',
    icon: 'text-blue-500',
  },
  warning: {
    container: 'border-yellow-200 bg-yellow-50 text-yellow-800',
    icon: 'text-yellow-500',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-800',
    icon: 'text-red-500',
  },
};

const icons: Record<AlertProps['type'], string> = {
  info: '\u2139',
  warning: '\u26A0',
  error: '\u2716',
};

export function Alert({ type, message, onDismiss }: AlertProps) {
  const style = styles[type];

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${style.container}`}
      role="alert"
    >
      <span className={`text-lg leading-none ${style.icon}`}>{icons[type]}</span>
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-current opacity-50 hover:opacity-100 transition-opacity text-lg leading-none"
          aria-label="Dismiss"
        >
          &times;
        </button>
      )}
    </div>
  );
}

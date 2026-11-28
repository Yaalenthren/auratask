interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={onDismiss}
      >
        Dismiss
      </button>
    </div>
  );
}

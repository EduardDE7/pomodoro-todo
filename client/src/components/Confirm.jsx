export const Confirm = ({
  message,
  isOpen,
  onConfirm,
  onCancel,
  position = 'top',
}) => {
  if (!isOpen) return null;

  return (
    <dialog className={`modal modal-${position}`} open={isOpen}>
      <div className="modal-box flex items-center justify-between flex-wrap gap-6">
        <div className="modal-text flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="stroke-warning h-6 w-6 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <p className="py-4">{message}</p>
        </div>
        <div className="modal-action flex items-center mt-0 gap-2">
          <button className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-warning" onClick={onConfirm}>
            Confirm
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onCancel}>close</button>
      </form>
    </dialog>
  );
};

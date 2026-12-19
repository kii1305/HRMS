/**
 * Modal Dialog System
 */

let modalContainer = null;

function ensureModalContainer() {
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'hrms-modal-root';
    document.body.appendChild(modalContainer);
  }
  return modalContainer;
}

export function showModal({
  title = 'Informasi',
  content = '',
  confirmText = 'Simpan',
  confirmClass = 'btn-primary',
  cancelText = 'Batal',
  showFooter = true,
  onConfirm = null,
  onCancel = null
}) {
  const container = ensureModalContainer();

  container.innerHTML = `
    <div class="modal-overlay active" id="current-modal-overlay">
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="btn-icon" id="modal-close-x" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        ${showFooter ? `
          <div class="modal-footer">
            <button class="btn btn-secondary" id="modal-cancel-btn">${cancelText}</button>
            <button class="btn ${confirmClass}" id="modal-confirm-btn">${confirmText}</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  const overlay = container.querySelector('#current-modal-overlay');
  const closeBtn = container.querySelector('#modal-close-x');
  const cancelBtn = container.querySelector('#modal-cancel-btn');
  const confirmBtn = container.querySelector('#modal-confirm-btn');

  function handleClose() {
    closeModal();
    if (onCancel) onCancel();
  }

  if (closeBtn) closeBtn.addEventListener('click', handleClose);
  if (cancelBtn) cancelBtn.addEventListener('click', handleClose);

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      if (onConfirm) {
        const shouldClose = onConfirm();
        if (shouldClose !== false) {
          closeModal();
        }
      } else {
        closeModal();
      }
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) handleClose();
  });

  // ESC key handler
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      handleClose();
      window.removeEventListener('keydown', escHandler);
    }
  };
  window.addEventListener('keydown', escHandler);
}

export function closeModal() {
  const overlay = document.querySelector('#current-modal-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    setTimeout(() => {
      if (modalContainer) modalContainer.innerHTML = '';
    }, 200);
  }
}

export function showConfirmModal({ title = 'Konfirmasi Tindakan', message = 'Apakah Anda yakin ingin melanjutkan?', confirmText = 'Ya, Lanjutkan', confirmClass = 'btn-danger', onConfirm }) {
  showModal({
    title,
    content: `<p style="font-size: 14px; color: var(--text-muted); line-height: 1.6;">${message}</p>`,
    confirmText,
    confirmClass,
    onConfirm
  });
}

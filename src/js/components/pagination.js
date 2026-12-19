/**
 * Reusable Pagination Component
 */

export function renderPagination({ totalItems, currentPage = 1, pageSize = 8, onPageChange }) {
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  let buttonsHtml = '';
  // Previous button
  buttonsHtml += `
    <button class="page-btn prev-btn" ${currentPage <= 1 ? 'disabled' : ''} aria-label="Halaman sebelumnya">
      &lsaquo;
    </button>
  `;

  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      buttonsHtml += `
        <button class="page-btn num-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">
          ${i}
        </button>
      `;
    } else if (
      (i === currentPage - 2 && currentPage > 3) ||
      (i === currentPage + 2 && currentPage < totalPages - 2)
    ) {
      buttonsHtml += `<span style="padding: 0 4px; color: var(--text-subtle);">...</span>`;
    }
  }

  // Next button
  buttonsHtml += `
    <button class="page-btn next-btn" ${currentPage >= totalPages ? 'disabled' : ''} aria-label="Halaman berikutnya">
      &rsaquo;
    </button>
  `;

  const container = document.createElement('div');
  container.className = 'table-pagination';
  container.innerHTML = `
    <div class="pagination-info">
      Menampilkan <strong>${startItem}-${endItem}</strong> dari <strong>${totalItems}</strong> data
    </div>
    <div class="pagination-controls">
      ${buttonsHtml}
    </div>
  `;

  // Event handlers
  const prevBtn = container.querySelector('.prev-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1 && onPageChange) onPageChange(currentPage - 1);
    });
  }

  const nextBtn = container.querySelector('.next-btn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages && onPageChange) onPageChange(currentPage + 1);
    });
  }

  container.querySelectorAll('.num-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = parseInt(btn.dataset.page, 10);
      if (page !== currentPage && onPageChange) onPageChange(page);
    });
  });

  return container;
}

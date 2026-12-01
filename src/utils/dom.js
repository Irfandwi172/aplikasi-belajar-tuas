// Helper modal berbasis class (dipakai engine game untuk membuka/menutup overlay).
export function openModalWithAnim(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}
export function closeModalWithAnim(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
}

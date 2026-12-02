export function generateLoaderTemplate() {
  return '<div class="loader"></div>';
}

export function generateLoaderAbsoluteTemplate() {
  return '<div class="loader loader-absolute"></div>';
}

export function generateMainNavigationListTemplate() {
  const activeRoute = window.location.hash.split('/')[1] || '';
  const link = (route, href, label) =>
    `<li class="nav-item"><a class="nav-link ${activeRoute === route ? 'active' : ''}" href="${href}"${activeRoute === route ? ' aria-current="page"' : ''}>${label}</a></li>`;
  return `${link('', '#/', 'Beranda')}${link('predict', '#/predict', 'Prediksi Harga')}${link('about', '#/about', 'Tentang')}`;
}

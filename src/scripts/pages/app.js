import { getActiveRoute } from '../routes/url-parser';
import { generateMainNavigationListTemplate } from '../templates';
import { setupSkipToContent } from '../utils';
import { routes } from '../routes/routes';

export default class App {
  #content;
  #skipLinkButton;
  #dataContext;
  #page;
  #renderToken = 0;

  constructor({ content, skipLinkButton, dataContext }) {
    this.#content = content;
    this.#skipLinkButton = skipLinkButton;
    this.#dataContext = dataContext;
    this.#init();
  }

  #init() {
    setupSkipToContent(this.#skipLinkButton, this.#content);
    this.#updateShadow();
    window.addEventListener('scroll', () => this.#updateShadow(), { passive: true });
  }

  #updateShadow() {
    document.querySelector('.navbar')?.classList.toggle('shadow-sm', window.scrollY > 0);
  }

  #setupNavigationList() {
    const navlist = document.querySelector('#navlist');
    if (navlist) navlist.innerHTML = generateMainNavigationListTemplate();
  }

  async renderPage() {
    const token = ++this.#renderToken;
    const route = routes[getActiveRoute()] || routes['/'];
    const page = route(this.#dataContext);
    this.#page?.unmount?.();
    const render = async () => {
      const html = await page.render();
      if (token !== this.#renderToken) return;
      this.#content.innerHTML = html;
      this.#page = page;
      await page.afterRender?.();
      if (token === this.#renderToken) {
        this.#setupNavigationList();
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    if (document.startViewTransition) document.startViewTransition(render);
    else await render();
  }
}

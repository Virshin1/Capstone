import type { Page } from '@playwright/test';

export class DocumentsPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.getByRole('link', { name: 'Documents', exact: true }).click();
  }

  async search(query: string) {
    await this.page.getByPlaceholder('Search by title or type...').fill(query);
  }

  title(title: string) {
    return this.page.getByRole('heading', { name: title, exact: true });
  }

  async requestDelete(title: string) {
    await this.page.getByRole('button', { name: `Delete ${title}`, exact: true }).click();
  }
}

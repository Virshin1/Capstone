import type { Page } from '@playwright/test';

export class LessonPlanPage {
  constructor(private readonly page: Page) {}

  get topic() {
    return this.page.getByRole('textbox', { name: 'Topic', exact: true });
  }

  async open() {
    await this.page.goto('/tools/lesson-plan');
  }

  async fill(lesson: Record<'subject' | 'topic' | 'gradeLevel' | 'duration' | 'objectives' | 'materials', string>) {
    await this.page.getByLabel('Subject', { exact: true }).selectOption(lesson.subject);
    await this.topic.fill(lesson.topic);
    await this.page.getByLabel('Grade Level', { exact: true }).selectOption(lesson.gradeLevel);
    await this.page.getByLabel('Duration', { exact: true }).selectOption(lesson.duration);
    await this.page.getByLabel('Learning Objectives').fill(lesson.objectives);
    await this.page.getByLabel('Materials Needed').fill(lesson.materials);
  }

  async submit() {
    await this.page.getByRole('button', { name: 'Generate Lesson Plan' }).click();
  }
}

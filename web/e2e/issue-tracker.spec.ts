import { expect, Page, test } from '@playwright/test';

const PASSWORD = 'password123';
let sequence = 0;

function uniqueSuffix() {
    sequence += 1;
    return `${Date.now().toString(36)}${sequence}`;
}

function uniqueProjectKey() {
    sequence += 1;
    return `E${Date.now().toString().slice(-4)}${sequence}`.slice(0, 6);
}

async function registerUser(page: Page) {
    const suffix = uniqueSuffix();
    const user = {
        name: `E2E User ${suffix}`,
        email: `e2e-${suffix}@example.com`,
        password: PASSWORD,
    };

    await page.goto('/register');
    await page.getByLabel('Name').fill(user.name);
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password').fill(user.password);
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page).toHaveURL(/\/dashboard/);

    return user;
}

async function createProject(page: Page, name = 'Engineering') {
    const key = uniqueProjectKey();

    await page.getByTestId('project-name-input').fill(name);
    await page.getByTestId('project-key-input').fill(key);
    await page.getByTestId('create-project-button').click();

    await expect(page.getByTestId(`project-${key}`)).toBeVisible();
    await expect(page.getByRole('heading', { name })).toBeVisible();

    return { name, key };
}

async function createIssue(page: Page, title: string) {
    await page.getByTestId('new-issue-title-input').fill(title);
    await page.getByTestId('create-issue-button').click();
    await expect(page.getByText(title).first()).toBeVisible();
}

async function dragIssueToColumn(page: Page, title: string, columnTestId: string) {
    const source = page.locator('[data-testid^="issue-card-"]').filter({ hasText: title });
    const target = page.getByTestId(columnTestId);

    await expect(source).toBeVisible();
    await expect(target).toBeVisible();

    const sourceBox = await source.boundingBox();
    const targetBox = await target.boundingBox();

    if (!sourceBox || !targetBox) {
        throw new Error('Unable to resolve drag source or target bounds');
    }

    await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(sourceBox.x + sourceBox.width / 2 + 8, sourceBox.y + sourceBox.height / 2 + 8, { steps: 4 });
    await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 120, { steps: 24 });
    await page.mouse.up();
}

test.describe.serial('issue tracker flows', () => {
    test('register, login, and logout', async ({ page }) => {
        const user = await registerUser(page);

        await page.getByTestId('logout-button').click();
        await expect(page).toHaveURL(/\/login/);

        await page.getByLabel('Email').fill(user.email);
        await page.getByLabel('Password').fill(user.password);
        await page.getByRole('button', { name: 'Login' }).click();

        await expect(page).toHaveURL(/\/dashboard/);
        await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();

        await page.getByTestId('logout-button').click();
        await expect(page).toHaveURL(/\/login/);
    });

    test('redirects protected dashboard route to login', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page).toHaveURL(/\/login/);
    });

    test('creates a project and edits then deletes an issue', async ({ page }) => {
        await registerUser(page);
        await createProject(page, 'Product');
        await createIssue(page, 'Edit issue from E2E');

        await page.getByText('Edit issue from E2E').click();
        await page.getByTestId('edit-issue-title').fill('Edited issue from E2E');
        await page.getByTestId('edit-issue-description').fill('Updated from Playwright');
        await page.getByLabel('Issue status').selectOption('REVIEW');
        await page.getByLabel('Issue priority').selectOption('HIGH');
        await page.getByTestId('edit-issue-labels').fill('playwright, edit');
        await page.getByTestId('edit-issue-due-date').fill('2026-06-01');
        await page.getByTestId('save-issue-button').click();

        const editedCard = page.locator('[data-testid^="issue-card-"]').filter({ hasText: 'Edited issue from E2E' });
        await expect(editedCard).toBeVisible();
        await expect(editedCard).toContainText('playwright');

        await page.getByText('Edited issue from E2E').click();
        await page.getByTestId('delete-issue-button').click();
        await expect(page.getByText('Edited issue from E2E')).toHaveCount(0);
    });

    test('creates an issue, drags it on kanban, and filters the list', async ({ page }) => {
        await registerUser(page);
        await createProject(page, 'Operations');
        await createIssue(page, 'Drag target issue');
        await createIssue(page, 'Backlog only issue');

        await dragIssueToColumn(page, 'Drag target issue', 'kanban-column-TODO');
        await expect(page.getByTestId('kanban-column-TODO')).toContainText('Drag target issue');

        await page.getByLabel('Status filter').selectOption('TODO');
        await expect(page.getByText('Drag target issue')).toBeVisible();
        await expect(page.getByText('Backlog only issue')).toHaveCount(0);

        await page.getByTestId('list-view-button').click();
        await page.getByTestId('issue-search-input').fill('target');
        await expect(page.getByTestId('issue-list')).toContainText('Drag target issue');
        await expect(page.getByText('Backlog only issue')).toHaveCount(0);
    });
});

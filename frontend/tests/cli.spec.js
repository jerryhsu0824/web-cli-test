
// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Web CLI Interface', () => {
  test('should execute a command and display the output', async ({ page }) => {
    // 1. 前往前端應用的網址
    await page.goto('http://localhost:3000/');

    // 2. 定位輸入框並輸入指令
    const commandInput = page.getByPlaceholder('Enter command...');
    await commandInput.fill('echo MCP-TEST-SUCCESS');

    // 3. 點擊執行按鈕
    await page.getByRole('button', { name: 'Execute' }).click();

    // 4. 驗證輸出結果
    // Playwright 的 expect 會自動等待元素出現
    const outputArea = page.locator('.output-area');
    await expect(outputArea).toContainText('MCP-TEST-SUCCESS');

    // 5. (可選) 驗證指令本身也顯示在輸出中
    await expect(outputArea).toContainText('> echo MCP-TEST-SUCCESS');
  });
});

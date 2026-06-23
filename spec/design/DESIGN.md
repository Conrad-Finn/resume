# Notion-Inspired Design System

> 参照 Notion 视觉语言，适配简历分析工具场景。内容优先、克制留白、极低装饰密度。

---

## 核心哲学

- **内容即界面**：UI 退到背景，用户的文字/数据才是主角
- **克制装饰**：不用渐变、不用图标堆砌、不用色块填充空白
- **一致的中性**：色彩永远为信息服务，不为「好看」服务
- **密度适中**：不拥挤、不空洞，8px 栅格，留白是设计语言的一部分

---

## 颜色系统

### 基础色板（CSS 变量）

```css
:root {
  /* 背景层次 */
  --color-bg-primary:    #ffffff;
  --color-bg-secondary:  #f7f6f3;   /* 页面侧边栏 / 内嵌区块 */
  --color-bg-tertiary:   #eeece9;   /* hover 状态 / 分割区域 */

  /* 文字层次 */
  --color-text-primary:   #37352f;  /* 正文、标题 */
  --color-text-secondary: #787774;  /* 辅助说明、placeholder */
  --color-text-tertiary:  #a8a59f;  /* 禁用态、最弱提示 */

  /* 边框 / 分割线 */
  --color-border:         rgba(55, 53, 47, 0.09);
  --color-border-strong:  rgba(55, 53, 47, 0.16);

  /* 强调色（极少使用） */
  --color-accent-blue:    #2383e2;  /* 链接、主操作按钮 */
  --color-accent-blue-bg: #e8f0fd;  /* 蓝色背景标注 */

  /* 状态色 */
  --color-success:        #0f7b0f;
  --color-success-bg:     #dff3df;
  --color-warning:        #b35c00;
  --color-warning-bg:     #fef3e2;
  --color-danger:         #c4322a;
  --color-danger-bg:      #fde8e7;

  /* 高亮 tag（Notion 彩色 badge 风格，低饱和） */
  --color-tag-gray:       #e3e2e0;
  --color-tag-brown:      #eee0da;
  --color-tag-orange:     #fadf9f;
  --color-tag-green:      #dbeddb;
  --color-tag-blue:       #d3e5ef;
  --color-tag-purple:     #e8deee;
  --color-tag-pink:       #f5e0e9;
  --color-tag-red:        #ffe2dd;
}
```

### 使用原则

- 页面 90% 的区域只用 `bg-primary` + `text-primary` + `border`
- `accent-blue` 仅用于：主操作按钮、文字链接、focus ring
- tag 颜色用于状态标注（结果评级、技能匹配度等），每种最多同时出现 2-3 个
- 禁止使用纯黑 `#000000`，禁止使用纯白以外的彩色背景大面积铺底

---

## 字体系统

```css
:root {
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;

  /* 字号阶梯 */
  --text-xs:   11px;
  --text-sm:   12px;
  --text-base: 14px;   /* 默认正文 */
  --text-md:   16px;
  --text-lg:   18px;
  --text-xl:   20px;
  --text-2xl:  24px;
  --text-3xl:  30px;

  /* 行高 */
  --leading-tight:  1.2;
  --leading-normal: 1.5;
  --leading-loose:  1.75;

  /* 字重 */
  --font-regular:   400;
  --font-medium:    500;
  --font-semibold:  600;
}
```

### 层次规范

| 用途 | 字号 | 字重 | 颜色 |
|------|------|------|------|
| 页面大标题 | `text-2xl` | `semibold` | `text-primary` |
| 区块标题 | `text-lg` | `semibold` | `text-primary` |
| 正文 | `text-base` | `regular` | `text-primary` |
| 辅助说明 | `text-sm` | `regular` | `text-secondary` |
| 标签 / 元信息 | `text-xs` | `medium` | `text-secondary` |
| 代码 / 技术内容 | `text-sm` | `regular` | `text-primary`（mono 字体）|

---

## 间距系统

```css
:root {
  --space-1:  4px;
  --space-2:  8px;
  --space-3:  12px;
  --space-4:  16px;
  --space-5:  20px;
  --space-6:  24px;
  --space-8:  32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
}
```

- 元素内间距（padding）：优先 `space-2` / `space-3` / `space-4`
- 区块间距（margin/gap）：优先 `space-4` / `space-6` / `space-8`
- 页面级留白（页边距）：`space-8` ~ `space-12`

---

## 圆角策略

```css
:root {
  --radius-sm:  3px;   /* 小标签、checkbox、input */
  --radius-md:  6px;   /* 卡片、按钮、下拉菜单 */
  --radius-lg:  8px;   /* 弹窗、侧边面板 */
  --radius-xl:  12px;  /* 大型模态框 */
}
```

- 输入框、按钮：`radius-sm` 或 `radius-md`
- 卡片容器：`radius-md`
- 禁止使用 `border-radius: 50%` 做非头像用途的圆形装饰

---

## 阴影系统

```css
:root {
  /* elevation 1：浮动工具栏、下拉面板 */
  --shadow-sm: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px,
               rgba(15, 15, 15, 0.08) 0px 2px 4px;

  /* elevation 2：卡片、侧边弹出 */
  --shadow-md: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px,
               rgba(15, 15, 15, 0.10) 0px 3px 6px,
               rgba(15, 15, 15, 0.15) 0px 9px 24px;

  /* elevation 3：模态框 */
  --shadow-lg: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px,
               rgba(15, 15, 15, 0.15) 0px 5px 10px,
               rgba(15, 15, 15, 0.25) 0px 15px 40px;
}
```

- 阴影颜色始终用 `rgba(15,15,15,...)` 深棕黑，不用纯黑
- 大多数静态卡片只需 1px border（`var(--color-border)`），不需要阴影

---

## 动效规范

```css
:root {
  --ease-default: cubic-bezier(0.25, 0.1, 0.25, 1);
  --ease-enter:   cubic-bezier(0, 0, 0.2, 1);   /* 元素出现 */
  --ease-exit:    cubic-bezier(0.4, 0, 1, 1);   /* 元素消失 */

  --duration-fast:   100ms;   /* hover 色变 */
  --duration-base:   200ms;   /* 展开/折叠、下拉 */
  --duration-slow:   300ms;   /* 模态框、页面转场 */
}
```

- 所有交互反馈必须有过渡（无骤变）
- 动效服务于「感知到了」，不服务于「注意我」
- 禁止使用弹簧动效、夸张缓动、超过 400ms 的动画

---

## 组件规范摘要

### 按钮

```
主按钮：bg=accent-blue, text=white, radius-sm, padding=space-2 space-4
次按钮：bg=bg-tertiary, text=text-primary, border=color-border
危险按钮：bg=danger-bg, text=danger, border=danger（outline 风格）
禁用态：opacity: 0.4, cursor: not-allowed
```

### 输入框

```
border: 1px solid color-border
border-radius: radius-sm
padding: space-2 space-3
focus: border-color=accent-blue, box-shadow=0 0 0 2px accent-blue-bg
placeholder: text-tertiary
```

### 卡片

```
bg=bg-primary, border=1px solid color-border, radius-md
hover: bg=bg-secondary（轻微背景变化，无阴影跳跃）
无需默认阴影，悬浮时才升级到 shadow-sm
```

### 标签 / Badge

```
使用 --color-tag-* 系列，radius-sm，padding=space-1 space-2
文字 text-xs / medium，颜色从 tag 背景色派生的深色文字
```

---

## 禁止的设计模式

- **禁止**：大面积渐变背景（包括 hero 区域）
- **禁止**：左边框高亮卡片（accent left-border card）
- **禁止**：堆叠的统计数字卡片（数字大、说明小的「dashboard 式」堆砌）
- **禁止**：不必要的图标（每个功能点旁边都放 icon）
- **禁止**：超过 3 种颜色同时出现在一个区块
- **禁止**：正文字体小于 13px

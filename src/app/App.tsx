import { useState } from 'react';

type Theme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);

  return (
    <main className={`app app--${theme}`}>
      <header className="topbar">
        <div className="brand">
          <div className="brand__mark">SLD</div>
          <div><div className="brand__name">SLD Designer</div><div className="brand__status">Новый проект · не сохранён</div></div>
        </div>
        <nav className="toolbar" aria-label="Основные действия">
          <button type="button" className="toolbar__button" disabled>Новый</button>
          <button type="button" className="toolbar__button" disabled>Открыть</button>
          <button type="button" className="toolbar__button toolbar__button--primary" disabled>Сохранить</button>
          <span className="toolbar__divider" />
          <button type="button" className="toolbar__button" disabled>Отменить</button>
          <button type="button" className="toolbar__button" disabled>Повторить</button>
        </nav>
        <div className="topbar__actions">
          <button type="button" className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Переключить тему">{theme === 'light' ? '☾' : '☀'}</button>
          <button type="button" className="icon-button" aria-label="Настройки" disabled>⚙</button>
        </div>
      </header>
      <div className="workspace">
        <aside className={`equipment-panel ${leftPanelOpen ? '' : 'equipment-panel--collapsed'}`}>
          <div className="panel-heading">
            <button type="button" className="panel-heading__toggle" onClick={() => setLeftPanelOpen(!leftPanelOpen)} aria-label="Свернуть библиотеку">{leftPanelOpen ? '‹' : '›'}</button>
            {leftPanelOpen && <span>Библиотека</span>}
          </div>
          {leftPanelOpen && <div className="panel-content">
            <label className="search"><span>⌕</span><input type="search" placeholder="Поиск оборудования" /></label>
            <section className="library-group"><h2>Среднее напряжение · 6–10 кВ</h2><p>Библиотека оборудования будет добавлена на следующем этапе.</p></section>
            <section className="library-group"><h2>Низкое напряжение · 0,4 кВ</h2><p>Библиотека оборудования будет добавлена на следующем этапе.</p></section>
          </div>}
        </aside>
        <section className="canvas-area" aria-label="Рабочее поле">
          <div className="canvas-toolbar"><span className="canvas-toolbar__label">Рабочее поле</span><span className="canvas-toolbar__hint">SVG-редактор · этап Foundation</span></div>
          <div className="drawing-surface">
            <div className="empty-state"><div className="empty-state__icon">＋</div><h1>Рабочее поле готово</h1><p>Здесь будет размещаться однолинейная электрическая схема.</p><span>Добавление оборудования и построение соединений — следующие этапы разработки.</span></div>
          </div>
        </section>
        <aside className="properties-panel"><div className="panel-heading">Свойства</div><div className="properties-empty"><div className="properties-empty__icon">◇</div><p>Выберите элемент схемы,<br />чтобы просмотреть его свойства.</p></div></aside>
      </div>
      <footer className="statusbar"><span>Проект: без названия</span><span>Координаты: —</span><span>Масштаб: 100%</span><span>Сетка: 10 мм</span><span className="statusbar__right">Электрические соединения: нет данных</span></footer>
    </main>
  );
}
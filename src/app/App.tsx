import { useCallback, useEffect, useRef, useState } from 'react';
import { projectService } from '../domain/project/project.service';
import type { SldProject } from '../domain/project/project.types';

type Theme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [project, setProject] = useState<SldProject>(() => projectService.create());
  const [dirty, setDirty] = useState(false);
  const [recent, setRecent] = useState<SldProject[]>([]);
  const [dialog, setDialog] = useState(false);
  const [notice, setNotice] = useState('');
  const importRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<number | undefined>(undefined);

  const refreshRecent = useCallback(async () => {
    try { setRecent(await projectService.list()); } catch { setNotice('Не удалось прочитать локальное хранилище.'); }
  }, []);

  const save = useCallback(async () => {
    try {
      const saved = await projectService.save(project);
      setProject(saved);
      setDirty(false);
      await refreshRecent();
      setNotice('Проект сохранён локально.');
    } catch { setNotice('Ошибка сохранения. Проверьте доступность IndexedDB в браузере.'); }
  }, [project, refreshRecent]);

  useEffect(() => { void refreshRecent(); }, [refreshRecent]);
  useEffect(() => {
    if (!dirty) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => { void save(); }, 900);
    return () => window.clearTimeout(saveTimer.current);
  }, [dirty, project, save]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void save();
      }
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirty) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', onBeforeUnload); };
  }, [dirty, save]);

  const newProject = () => {
    if (dirty && !window.confirm('Есть несохранённые изменения. Создать новый проект?')) return;
    const name = window.prompt('Название проекта', 'Новый проект');
    if (name === null) return;
    setProject(projectService.create(name.trim() || 'Новый проект'));
    setDirty(true);
    setDialog(false);
  };

  const openProject = async (id: string) => {
    if (dirty && !window.confirm('Есть несохранённые изменения. Открыть другой проект?')) return;
    const selected = await projectService.open(id);
    if (selected) { setProject(selected); setDirty(false); setDialog(false); }
    else setNotice('Проект не найден или повреждён.');
  };

  const importProject = async (file?: File) => {
    if (!file) return;
    try {
      const imported = await projectService.importFile(file);
      setProject(imported); setDirty(true); setNotice('Проект импортирован. Сохраните его для добавления в локальные проекты.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Ошибка импорта.'); }
  };

  const updateName = (name: string) => {
    setProject(current => ({ ...current, properties: { ...current.properties, name } }));
    setDirty(true);
  };

  return (
    <main className={`app app--${theme}`}>
      <header className="topbar">
        <div className="brand"><div className="brand__mark">SLD</div><div><div className="brand__name">SLD Designer</div><div className="brand__status">{project.properties.name || 'Без названия'} · {dirty ? 'есть изменения' : 'сохранён'}</div></div></div>
        <nav className="toolbar" aria-label="Основные действия">
          <button type="button" className="toolbar__button" onClick={newProject}>Новый</button>
          <button type="button" className="toolbar__button" onClick={() => setDialog(true)}>Открыть</button>
          <button type="button" className="toolbar__button" onClick={() => importRef.current?.click()}>Импорт .sld</button>
          <button type="button" className="toolbar__button toolbar__button--primary" onClick={() => void save()}>Сохранить</button>
          <button type="button" className="toolbar__button" onClick={() => projectService.exportFile(project)}>Экспорт .sld</button>
        </nav>
        <div className="topbar__actions"><button type="button" className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Переключить тему">{theme === 'light' ? '☾' : '☀'}</button></div>
        <input ref={importRef} hidden type="file" accept=".sld,.json,application/json" onChange={event => { void importProject(event.target.files?.[0]); event.target.value = ''; }} />
      </header>
      <div className="workspace">
        <aside className={`equipment-panel ${leftPanelOpen ? '' : 'equipment-panel--collapsed'}`}>
          <div className="panel-heading"><button type="button" className="panel-heading__toggle" onClick={() => setLeftPanelOpen(!leftPanelOpen)} aria-label="Свернуть библиотеку">{leftPanelOpen ? '‹' : '›'}</button>{leftPanelOpen && <span>Библиотека</span>}</div>
          {leftPanelOpen && <div className="panel-content"><label className="search"><span>⌕</span><input type="search" placeholder="Поиск оборудования" /></label><section className="library-group"><h2>Среднее напряжение · 6–10 кВ</h2><p>Библиотека оборудования будет добавлена на следующем этапе.</p></section><section className="library-group"><h2>Низкое напряжение · 0,4 кВ</h2><p>Библиотека оборудования будет добавлена на следующем этапе.</p></section></div>}
        </aside>
        <section className="canvas-area" aria-label="Рабочее поле">
          <div className="canvas-toolbar"><span className="canvas-toolbar__label">Рабочее поле</span><span className="canvas-toolbar__hint">Этап 1 · Управление проектами</span></div>
          <div className="drawing-surface"><div className="empty-state"><div className="empty-state__icon">＋</div><h1>{project.properties.name || 'Новый проект'}</h1><p>Проект создан. Рабочая область готова к построению однолинейной схемы.</p><span>Автосохранение включено · Ctrl+S — сохранить</span></div></div>
        </section>
        <aside className="properties-panel"><div className="panel-heading">Свойства проекта</div><div className="project-properties"><label>Название проекта<input value={project.properties.name ?? ''} onChange={event => updateName(event.target.value)} /></label><label>Тип объекта<select value={project.properties.objectType ?? 'KTP'} onChange={event => { setProject(p => ({ ...p, properties: { ...p.properties, objectType: event.target.value as SldProject['properties']['objectType'] } })); setDirty(true); }}><option value="TP">ТП</option><option value="KTP">КТП</option><option value="STP">СТП</option><option value="RP">РП</option><option value="RU">РУ</option></select></label><label>Класс напряжения<select value={project.properties.voltageClass ?? '10'} onChange={event => { setProject(p => ({ ...p, properties: { ...p.properties, voltageClass: event.target.value as SldProject['properties']['voltageClass'] } })); setDirty(true); }}><option value="0.4">0,4 кВ</option><option value="6">6 кВ</option><option value="10">10 кВ</option></select></label><label>Примечание<textarea value={project.properties.notes ?? ''} onChange={event => { setProject(p => ({ ...p, properties: { ...p.properties, notes: event.target.value } })); setDirty(true); }} /></label><div className="project-meta">Формат: v{project.metadata.formatVersion}<br/>Создан: {new Date(project.metadata.createdAt).toLocaleString('ru-RU')}</div></div></aside>
      </div>
      <footer className="statusbar"><span>Проект: {project.properties.name || 'без названия'}</span><span>{dirty ? 'Изменения не сохранены' : 'Сохранено'}</span><span>Масштаб: 100%</span><span>Сетка: 10 мм</span><span className="statusbar__right">{notice || 'Локальное хранилище · IndexedDB'}</span></footer>
      {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(false); }}><section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="open-title"><div className="dialog-heading"><h2 id="open-title">Открыть проект</h2><button className="icon-button" onClick={() => setDialog(false)} aria-label="Закрыть">×</button></div>{recent.length ? <div className="recent-list">{recent.map(item => <button key={item.metadata.id} className="recent-item" onClick={() => void openProject(item.metadata.id)}><strong>{item.properties.name || 'Без названия'}</strong><span>{item.properties.objectType ?? '—'} · {new Date(item.metadata.updatedAt).toLocaleString('ru-RU')}</span></button>)}</div> : <p className="no-projects">Сохранённых проектов пока нет.</p>}<div className="dialog-actions"><button className="toolbar__button" onClick={() => void refreshRecent()}>Обновить список</button><button className="toolbar__button toolbar__button--primary" onClick={newProject}>Новый проект</button></div></section></div>}
    </main>
  );
}

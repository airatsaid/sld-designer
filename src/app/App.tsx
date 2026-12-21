import { useCallback, useEffect, useRef, useState } from 'react';
import { projectService } from '../domain/project/project.service';
import type { SldProject } from '../domain/project/project.types';
import { EQUIPMENT_LIBRARY } from '../domain/electrical/equipment.library';
import type { EquipmentDefinition, EquipmentInstance } from '../domain/electrical/equipment.types';
import { symbolMarkup } from '../domain/drawing/symbols';
import { routeOrthogonal, pointsToSvgPath } from '../domain/drawing/orthogonal-router';
import type { ElectricalConnection, TerminalRef, Junction, ConnectionEndpoint } from '../domain/electrical/connection.types';
import { isTerminalRef } from '../domain/electrical/connection.types';
import { nearestPointOnRoute } from '../domain/drawing/junction-geometry';
import { terminalWorldPosition, rotateSvgTransform } from '../domain/drawing/equipment-geometry';

type Theme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [project, setProject] = useState<SldProject>(() => projectService.create());
  const projectRef = useRef(project);
  const historyRef = useRef<{ past: SldProject[]; future: SldProject[] }>({ past: [], future: [] });
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false });
  const [dirty, setDirty] = useState(false);
  const [recent, setRecent] = useState<SldProject[]>([]);
  const [dialog, setDialog] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTool, setSelectedTool] = useState<EquipmentDefinition | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [grid, setGrid] = useState(true);
  const [connectMode, setConnectMode] = useState(false);
  const [junctionMode, setJunctionMode] = useState(false);
  const [firstEquipmentId, setFirstEquipmentId] = useState<string | null>(null);
  const [firstTerminal, setFirstTerminal] = useState<TerminalRef | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const canvasRef = useRef<HTMLDivElement>(null);

  const syncHistory = () => setHistoryState({ canUndo: historyRef.current.past.length > 0, canRedo: historyRef.current.future.length > 0 });
  const commitProject = (updater: (current: SldProject) => SldProject) => {
    const current = projectRef.current;
    const next = updater(current);
    if (next === current) return;
    historyRef.current = { past: [...historyRef.current.past, structuredClone(current)].slice(-50), future: [] };
    projectRef.current = next; setProject(next); setDirty(true); syncHistory();
  };
  const replaceProject = (next: SldProject) => { projectRef.current = next; historyRef.current = { past: [], future: [] }; setProject(next); syncHistory(); };
  const undo = () => { const h=historyRef.current; if (!h.past.length) return; const previous=h.past[h.past.length-1]; historyRef.current={past:h.past.slice(0,-1),future:[structuredClone(projectRef.current),...h.future].slice(0,50)}; projectRef.current=previous;setProject(previous);setDirty(true);syncHistory(); };
  const redo = () => { const h=historyRef.current; if (!h.future.length) return; const next=h.future[0]; historyRef.current={past:[...h.past,structuredClone(projectRef.current)].slice(-50),future:h.future.slice(1)};projectRef.current=next;setProject(next);setDirty(true);syncHistory(); };
  const equipment = (project.electricalModel.equipment ?? []) as EquipmentInstance[];
  const refreshRecent = useCallback(async () => {
    try { setRecent(await projectService.list()); } catch { setNotice('Не удалось прочитать локальное хранилище.'); }
  }, []);
  const save = useCallback(async () => {
    try { const saved = await projectService.save(projectRef.current); projectRef.current = saved; setProject(saved); setDirty(false); await refreshRecent(); setNotice('Проект сохранён локально.'); }
    catch { setNotice('Ошибка сохранения. Проверьте доступность IndexedDB.'); }
  }, [project, refreshRecent]);
  useEffect(() => { void projectService.list().then(setRecent).catch(() => setNotice('Не удалось прочитать локальное хранилище.')); }, []);
  useEffect(() => {
    if (!dirty) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => { void save(); }, 900);
    return () => window.clearTimeout(saveTimer.current);
  }, [dirty, project, save]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); void save(); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) { event.preventDefault(); undo(); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') { event.preventDefault(); redo(); }
      if (event.key === 'Escape') { setSelectedTool(null); setSelectedId(null); setFirstTerminal(null); setFirstEquipmentId(null); setConnectMode(false); setJunctionMode(false); }
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) {
        commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).filter(item => item.id !== selectedId), connections: p.electricalModel.connections.filter(raw => { const c=raw as ElectricalConnection; return !( (isTerminalRef(c.from) && c.from.equipmentId===selectedId) || (isTerminalRef(c.to) && c.to.equipmentId===selectedId)); }) }, drawingModel: { ...p.drawingModel, elements: p.drawingModel.elements.filter(raw => (raw as {equipmentId?:string}).equipmentId !== selectedId) } }));
        setSelectedId(null); setDirty(true);
      }
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('keydown', onKey); window.addEventListener('beforeunload', onBeforeUnload);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', onBeforeUnload); };
  }, [dirty, save, selectedId]);

  const newProject = () => {
    if (dirty && !window.confirm('Есть несохранённые изменения. Создать новый проект?')) return;
    const name = window.prompt('Название проекта', 'Новый проект'); if (name === null) return;
    replaceProject(projectService.create(name.trim() || 'Новый проект')); setDirty(true); setDialog(false); setSelectedId(null);
  };
  const openProject = async (id: string) => {
    if (dirty && !window.confirm('Есть несохранённые изменения. Открыть другой проект?')) return;
    const selected = await projectService.open(id);
    if (selected) { replaceProject(selected); setDirty(false); setDialog(false); setSelectedId(null); } else setNotice('Проект не найден или повреждён.');
  };
  const importProject = async (file?: File) => {
    if (!file) return;
    try { const imported = await projectService.importFile(file); replaceProject(imported); setDirty(true); setNotice('Проект импортирован.'); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Ошибка импорта.'); }
  };
  const updateProperties = (patch: Partial<SldProject['properties']>) => {
    commitProject(p => ({ ...p, properties: { ...p.properties, ...patch } })); setDirty(true);
  };
  const addEquipment = (definition: EquipmentDefinition, x: number, y: number) => {
    const section = 1;
    const prefix: Record<string,string> = { 'load-break-switch':'QS','vacuum-breaker':'QF','disconnector':'QS','fuse':'FU','voltage-transformer':'TV','current-transformer':'TA','surge-arrester':'FV','power-transformer':'T','cable-terminal':'X','busbar':'Ш','circuit-breaker':'QF','isolator':'QS','switch':'QS','meter':'Wh','ats':'АВР' };
    const base = prefix[definition.kind] ?? 'E';
    const used = equipment.map(item => item.designation);
    let n = 1; while (used.includes(base === 'T' ? `T${n}` : `${section}${base}${n}`)) n++;
    const designation = base === 'T' ? `T${n}` : `${section}${base}${n}`;
    const item: EquipmentInstance = { id: crypto.randomUUID(), kind: definition.kind, designation, name: definition.name, x, y, rotation: 0, properties: {} };
    commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: [...p.electricalModel.equipment, item] }, drawingModel: { ...p.drawingModel, elements: [...p.drawingModel.elements, { id: crypto.randomUUID(), equipmentId: item.id, x, y, width: definition.width, height: definition.height, rotation: 0 }] } }));
    setSelectedId(item.id); setSelectedTool(null); setDirty(true);
  };
  const onCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTool || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    let x = event.clientX - rect.left + canvasRef.current.scrollLeft;
    let y = event.clientY - rect.top + canvasRef.current.scrollTop;
    if (grid) { x = Math.round(x / 10) * 10; y = Math.round(y / 10) * 10; }
    addEquipment(selectedTool, x, y);
  };
  const visibleLibrary = EQUIPMENT_LIBRARY.filter(item => (item.voltage === 'any' || (project.properties.voltageClass === '0.4' ? item.voltage === '0.4' : item.voltage === '6-10')) && item.name.toLowerCase().includes(search.toLowerCase()));
  const selectedEquipment = equipment.find(item => item.id === selectedId);
  const connections = project.electricalModel.connections as ElectricalConnection[];
  const junctions = (project.electricalModel.junctions ?? []) as Junction[];
  const endpointPosition = (endpoint: ConnectionEndpoint) => {
    if (isTerminalRef(endpoint)) { const item=equipment.find(e=>e.id===endpoint.equipmentId); return item ? terminalPosition(item,endpoint.terminalId) : null; }
    const node=junctions.find(j=>j.id===endpoint.junctionId); return node ? {x:node.x,y:node.y} : null;
  };
  const routeForConnection = (connection: ElectricalConnection) => {
    const a=endpointPosition(connection.from), b=endpointPosition(connection.to);
    return a && b ? routeOrthogonal(a,b) : [];
  };
  const handleWireJunction = (connection: ElectricalConnection, event: React.MouseEvent<SVGPathElement>) => {
    if (!junctionMode) return;
    event.stopPropagation();
    const svg=event.currentTarget.ownerSVGElement; if(!svg) return;
    const rect=svg.getBoundingClientRect();
    const click={x:event.clientX-rect.left,y:event.clientY-rect.top};
    const route=routeForConnection(connection);
    const nearest=nearestPointOnRoute(click,route);
    if(!nearest || nearest.distance>18) { setNotice('Щёлкните ближе к линии соединения.'); return; }
    const a=endpointPosition(connection.from), b=endpointPosition(connection.to); if(!a||!b)return;
    if(Math.hypot(nearest.point.x-a.x,nearest.point.y-a.y)<8 || Math.hypot(nearest.point.x-b.x,nearest.point.y-b.y)<8) { setNotice('Узел нельзя размещать непосредственно на конце линии.'); return; }
    const node:Junction={id:crypto.randomUUID(),x:Math.round(nearest.point.x),y:Math.round(nearest.point.y),designation:`У${junctions.length+1}`};
    const left:ElectricalConnection={id:crypto.randomUUID(),from:connection.from,to:{junctionId:node.id}};
    const right:ElectricalConnection={id:crypto.randomUUID(),from:{junctionId:node.id},to:connection.to};
    commitProject(p =>({...p,electricalModel:{...p.electricalModel,junctions:[...(p.electricalModel.junctions??[]),node],connections:p.electricalModel.connections.filter(raw=>(raw as ElectricalConnection).id!==connection.id).concat(left,right)}}));
    setDirty(true); setJunctionMode(false); setNotice(`Создан узел ${node.designation}. Теперь к нему можно подключать другие присоединения.`);
  };
  const chooseJunction = (node: Junction) => {
    if (!connectMode || !firstTerminal) return;
    const endpoint={junctionId:node.id};
    const connection:ElectricalConnection={id:crypto.randomUUID(),from:firstTerminal,to:endpoint};
    commitProject(p =>({...p,electricalModel:{...p.electricalModel,connections:[...p.electricalModel.connections,connection]}}));
    setDirty(true);setFirstTerminal(null);setFirstEquipmentId(null);setNotice(`Присоединение подключено к узлу ${node.designation ?? ''}.`);
  };
  const terminalPosition = (item: EquipmentInstance, terminalId: string) => {
    const def = EQUIPMENT_LIBRARY.find(d => d.kind === item.kind);
    const tapMatch = /^tap-(\d+)$/.exec(terminalId);
    const terminal = tapMatch && def?.kind === 'busbar' ? {x:Number(tapMatch[1]),y:def.height/2} : def?.terminals.find(t => t.id === terminalId);
    return terminal && def ? terminalWorldPosition(item, terminal, def) : {x:item.x,y:item.y};
  };
  const chooseTerminal = (ref: TerminalRef) => {
    if (!firstTerminal) { setFirstTerminal(ref); setFirstEquipmentId(ref.equipmentId); setNotice('Выберите вторую точку подключения.'); return; }
    if (firstTerminal.equipmentId === ref.equipmentId && firstTerminal.terminalId === ref.terminalId) return;
    const same = (a: TerminalRef, b: TerminalRef) => a.equipmentId === b.equipmentId && a.terminalId === b.terminalId;
    const exists = connections.some(c => isTerminalRef(c.from) && isTerminalRef(c.to) && ((same(c.from, firstTerminal) && same(c.to, ref)) || (same(c.to, firstTerminal) && same(c.from, ref))));
    if (exists) { setNotice('Эти точки уже соединены.'); setFirstTerminal(null); setFirstEquipmentId(null); return; }
    const connection: ElectricalConnection = { id: crypto.randomUUID(), from: firstTerminal, to: ref };
    commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, connections: [...p.electricalModel.connections, connection] } }));
    setDirty(true); setFirstTerminal(null); setFirstEquipmentId(null); setNotice('Электрическое соединение создано.');
  };
  const handleEquipmentClick = (item: EquipmentInstance) => {
    if (!connectMode) { setSelectedId(item.id); return; }
    const def = EQUIPMENT_LIBRARY.find(d => d.kind === item.kind);
    if (def?.terminals[0]) chooseTerminal({ equipmentId: item.id, terminalId: def.terminals[0].id });
    return;

  };
  const moveByPointer = (id: string, event: React.PointerEvent<SVGGElement>) => {
    if (draggingId !== id || connectMode || selectedTool) return;
    const rect=canvasRef.current?.getBoundingClientRect(); if(!rect)return;
    let x=event.clientX-rect.left+(canvasRef.current?.scrollLeft??0), y=event.clientY-rect.top+(canvasRef.current?.scrollTop??0);
    if(grid){x=Math.round(x/10)*10;y=Math.round(y/10)*10;}
    commitProject(p =>({...p,electricalModel:{...p.electricalModel,equipment:(p.electricalModel.equipment as EquipmentInstance[]).map(e=>e.id===id?{...e,x,y}:e)},drawingModel:{...p.drawingModel,elements:p.drawingModel.elements.map(el=>{const element=el as {equipmentId?:string};return element.equipmentId===id?{...element,x,y}:el;})}}));
    setDirty(true);
  };
  return (
    <main className={`app app--${theme}`}>
      <header className="topbar">
        <div className="brand"><div className="brand__mark">SLD</div><div><div className="brand__name">SLD Designer</div><div className="brand__status">{project.properties.name || 'Без названия'} · {dirty ? 'есть изменения' : 'сохранён'}</div></div></div>
        <nav className="toolbar" aria-label="Основные действия">
          <button className="toolbar__button" onClick={newProject}>Новый</button><button className="toolbar__button" onClick={undo} disabled={!historyState.canUndo} title="Ctrl+Z">↶</button><button className="toolbar__button" onClick={redo} disabled={!historyState.canRedo} title="Ctrl+Y">↷</button><button className="toolbar__button" onClick={() => setDialog(true)}>Открыть</button><button className="toolbar__button" onClick={() => importRef.current?.click()}>Импорт .sld</button><button className="toolbar__button toolbar__button--primary" onClick={() => void save()}>Сохранить</button><button className="toolbar__button" onClick={() => projectService.exportFile(project)}>Экспорт .sld</button>
        </nav>
        <div className="topbar__actions"><button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Переключить тему">{theme === 'light' ? '☾' : '☀'}</button></div>
        <input ref={importRef} hidden type="file" accept=".sld,.json,application/json" onChange={event => { void importProject(event.target.files?.[0]); event.target.value = ''; }} />
      </header>
      <div className="workspace">
        <aside className={`equipment-panel ${leftPanelOpen ? '' : 'equipment-panel--collapsed'}`}>
          <div className="panel-heading"><button className="panel-heading__toggle" onClick={() => setLeftPanelOpen(!leftPanelOpen)} aria-label="Свернуть библиотеку">{leftPanelOpen ? '‹' : '›'}</button>{leftPanelOpen && <span>Библиотека оборудования</span>}</div>
          {leftPanelOpen && <div className="panel-content"><label className="search"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} type="search" placeholder="Поиск оборудования" /></label>
            {['Коммутационные аппараты','Защита','Измерительные трансформаторы','Трансформаторы','Присоединения','Шины','Учёт','Автоматика'].map(category => {
              const items = visibleLibrary.filter(item => item.category === category); if (!items.length) return null;
              return <section className="library-group" key={category}><h2>{category}</h2>{items.map(item => <button key={item.kind} className={`library-item ${selectedTool?.kind === item.kind ? 'library-item--active' : ''}`} onClick={() => setSelectedTool(item)} title="Выберите элемент, затем щёлкните на рабочем поле"><span className="library-item__symbol">◇</span><span>{item.name}</span></button>)}</section>;
            })}
            <p className="library-hint">Выберите оборудование и щёлкните на поле для размещения. Esc — отмена.</p>
          </div>}
        </aside>
        <section className="canvas-area" aria-label="Рабочее поле">
          <div className="canvas-toolbar"><span className="canvas-toolbar__label">Рабочее поле</span><div className="canvas-toolbar__controls"><span>{selectedTool ? `Размещение: ${selectedTool.name}` : 'Выбор и перемещение'}</span><button className={`toolbar__button ${grid ? 'toolbar__button--primary' : ''}`} onClick={() => setGrid(v => !v)}>Сетка 10 мм</button><button className={`toolbar__button ${connectMode ? 'toolbar__button--primary' : ''}`} onClick={() => {setConnectMode(v=>!v);setJunctionMode(false);setFirstEquipmentId(null);setFirstTerminal(null);setSelectedTool(null);}}>Соединение</button><button className={`toolbar__button ${junctionMode ? 'toolbar__button--primary' : ''}`} onClick={()=>{setJunctionMode(v=>!v);setConnectMode(false);setFirstTerminal(null);setFirstEquipmentId(null);setSelectedTool(null);}}>Ответвление</button></div></div>
          <div className="drawing-surface drawing-surface--editor" ref={canvasRef} onClick={onCanvasClick}>
            <svg className="drawing-svg" width="2400" height="1600" viewBox="0 0 2400 1600" onClick={event => { if (event.target === event.currentTarget) setSelectedId(null); }}>
              {connections.map(c=>{const route=routeForConnection(c);return route.length>1?<path key={c.id} className={`electrical-wire ${junctionMode?'electrical-wire--junction':''}`} d={pointsToSvgPath(route)} onClick={e=>handleWireJunction(c,e)}/>:null;})}
              {junctions.map(node=><g key={node.id} className="junction-node" onClick={e=>{e.stopPropagation();chooseJunction(node);}}><circle cx={node.x} cy={node.y} r={connectMode?7:4}/><text x={node.x+9} y={node.y-8}>{node.designation}</text></g>)}
              {equipment.map(item => { const def = EQUIPMENT_LIBRARY.find(d => d.kind === item.kind); if (!def) return null; return <g key={item.id} transform={rotateSvgTransform(item, def.width, def.height)} onClick={e => { e.stopPropagation(); if (!selectedTool) handleEquipmentClick(item); }} onPointerDown={e=>{if(!selectedTool&&!connectMode){e.stopPropagation();setSelectedId(item.id);setDraggingId(item.id);e.currentTarget.setPointerCapture(e.pointerId);}}} onPointerMove={e=>moveByPointer(item.id,e)} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setDraggingId(null);}} className={`equipment-symbol ${selectedId===item.id?'equipment-symbol--selected':''} ${firstEquipmentId===item.id?'equipment-symbol--connection-start':''}`}><rect x="-7" y="-7" width={def.width+14} height={def.height+30} fill="transparent" pointerEvents="all" /><g dangerouslySetInnerHTML={{ __html: symbolMarkup(item.kind, def.width, def.height, String(item.properties.windingGroup ?? 'D/Y-0')) }} />{connectMode && (item.kind === 'busbar' ? Array.from({length: Math.floor(def.width/20)+1},(_,i)=>({id:`tap-${i*20}`,x:i*20,y:def.height/2})) : def.terminals).map(t => <circle key={t.id} cx={t.x} cy={t.y} r={5} className={firstTerminal?.equipmentId===item.id && firstTerminal.terminalId===t.id ? 'terminal-point terminal-point--active' : 'terminal-point'} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();chooseTerminal({equipmentId:item.id,terminalId:t.id});}} />)}<text x={def.width/2} y={def.height + 16} textAnchor="middle" className="equipment-designation">{item.designation}</text></g>; })}
            </svg>
            {equipment.length === 0 && <div className="canvas-empty-hint">{selectedTool ? 'Щёлкните, чтобы разместить оборудование' : 'Выберите оборудование в библиотеке слева'}</div>}
          </div>
        </section>
        <aside className="properties-panel"><div className="panel-heading">{selectedEquipment ? 'Свойства оборудования' : 'Свойства проекта'}</div>
          {selectedEquipment ? <div className="project-properties"><label>Обозначение<input value={selectedEquipment.designation} onChange={e => { commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).map(item => item.id === selectedId ? { ...item, designation: e.target.value } : item) } })); setDirty(true); }} /></label><label>Наименование<input value={selectedEquipment.name} onChange={e => { commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).map(item => item.id === selectedId ? { ...item, name: e.target.value } : item) } })); setDirty(true); }} /></label>{selectedEquipment.kind === 'power-transformer' && <label>Группа соединения обмоток<select value={String(selectedEquipment.properties.windingGroup ?? 'D/Y-0')} onChange={e => { const windingGroup=e.target.value; commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).map(item => item.id === selectedId ? { ...item, properties: { ...item.properties, windingGroup } } : item) } })); setDirty(true); }}><option value="D/Y-0">Д/Ун-0</option><option value="Y/Y-0">У/Ун-0</option></select></label>}<label>Координата X, мм<input type="number" value={Math.round(selectedEquipment.x)} onChange={e => { const x=Number(e.target.value); commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).map(item => item.id === selectedId ? { ...item, x } : item) } })); setDirty(true); }} /></label><label>Координата Y, мм<input type="number" value={Math.round(selectedEquipment.y)} onChange={e => { const y=Number(e.target.value); commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).map(item => item.id === selectedId ? { ...item, y } : item) } })); setDirty(true); }} /></label><button className="toolbar__button" onClick={() => { const id=selectedId; commitProject(p => ({ ...p, electricalModel: { ...p.electricalModel, equipment: (p.electricalModel.equipment as EquipmentInstance[]).filter(item => item.id !== id), connections: p.electricalModel.connections.filter(raw => { const c=raw as ElectricalConnection; return !((isTerminalRef(c.from) && c.from.equipmentId===id) || (isTerminalRef(c.to) && c.to.equipmentId===id)); }) }, drawingModel: { ...p.drawingModel, elements: p.drawingModel.elements.filter(raw => (raw as {equipmentId?:string}).equipmentId !== id) } })); setSelectedId(null); setDirty(true); }}>Удалить элемент</button></div>
          : <div className="project-properties"><label>Название проекта<input value={project.properties.name ?? ''} onChange={e => updateProperties({ name: e.target.value })} /></label><label>Тип объекта<select value={project.properties.objectType ?? 'KTP'} onChange={e => updateProperties({ objectType: e.target.value as SldProject['properties']['objectType'] })}><option value="TP">ТП</option><option value="KTP">КТП</option><option value="STP">СТП</option><option value="RP">РП</option><option value="RU">РУ</option></select></label><label>Класс напряжения<select value={project.properties.voltageClass ?? '10'} onChange={e => updateProperties({ voltageClass: e.target.value as SldProject['properties']['voltageClass'] })}><option value="0.4">0,4 кВ</option><option value="6">6 кВ</option><option value="10">10 кВ</option></select></label><label>Примечание<textarea value={project.properties.notes ?? ''} onChange={e => updateProperties({ notes: e.target.value })} /></label><div className="project-meta">Оборудование: {equipment.length}<br/>Формат проекта: v{project.metadata.formatVersion}</div></div>}
        </aside>
      </div>
      <footer className="statusbar"><span>Проект: {project.properties.name || 'без названия'}</span><span>{dirty ? 'Изменения не сохранены' : 'Сохранено'}</span><span>Масштаб: 100%</span><span>Сетка: {grid ? '10 мм' : 'выключена'}</span><span className="statusbar__right">{notice || (selectedTool ? 'Режим размещения оборудования' : 'Локальное хранилище · IndexedDB')}</span></footer>
      {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setDialog(false); }}><section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="open-title"><div className="dialog-heading"><h2 id="open-title">Открыть проект</h2><button className="icon-button" onClick={() => setDialog(false)} aria-label="Закрыть">×</button></div>{recent.length ? <div className="recent-list">{recent.map(item => <button key={item.metadata.id} className="recent-item" onClick={() => void openProject(item.metadata.id)}><strong>{item.properties.name || 'Без названия'}</strong><span>{item.properties.objectType ?? '—'} · {new Date(item.metadata.updatedAt).toLocaleString('ru-RU')}</span></button>)}</div> : <p className="no-projects">Сохранённых проектов пока нет.</p>}<div className="dialog-actions"><button className="toolbar__button" onClick={() => void refreshRecent()}>Обновить список</button><button className="toolbar__button toolbar__button--primary" onClick={newProject}>Новый проект</button></div></section></div>}
    </main>
  );
}

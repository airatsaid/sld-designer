import type { EquipmentDefinition } from './equipment.types';

export const EQUIPMENT_LIBRARY: EquipmentDefinition[] = [
  { kind: 'load-break-switch', name: 'Выключатель нагрузки с заземляющими ножами', voltage: '6-10', category: 'Коммутационные аппараты', width: 260, height: 160, terminals: [{ id: 'top', x: 90, y: 0 }, { id: 'bottom', x: 90, y: 160 }, { id: 'earth', x: 260, y: 110, label: 'Заземление' }] },
  { kind: 'vacuum-breaker', name: 'Вакуумный выключатель', voltage: '6-10', category: 'Коммутационные аппараты', width: 52, height: 72, terminals: [{ id: 'top', x: 26, y: 0 }, { id: 'bottom', x: 26, y: 72 }] },
  { kind: 'disconnector', name: 'Разъединитель с заземляющими ножами', voltage: '6-10', category: 'Коммутационные аппараты', width: 146, height: 140, terminals: [{ id: 'top', x: 28, y: 0 }, { id: 'bottom', x: 48, y: 140 }, { id: 'earth', x: 146, y: 100, label: 'Заземление' }] },
  { kind: 'fuse', name: 'Предохранитель', voltage: '6-10', category: 'Защита', width: 42, height: 64, terminals: [{ id: 'top', x: 21, y: 0 }, { id: 'bottom', x: 21, y: 64 }] },
  { kind: 'voltage-transformer', name: 'Трансформатор напряжения', voltage: '6-10', category: 'Измерительные трансформаторы', width: 58, height: 58, terminals: [{ id: 'top', x: 29, y: 0 }, { id: 'bottom', x: 29, y: 58 }] },
  { kind: 'current-transformer', name: 'Трансформатор тока', voltage: 'any', category: 'Измерительные трансформаторы', width: 54, height: 54, terminals: [{ id: 'left', x: 0, y: 27 }, { id: 'right', x: 54, y: 27 }] },
  { kind: 'surge-arrester', name: 'Ограничитель перенапряжений', voltage: '6-10', category: 'Защита', width: 44, height: 58, terminals: [{ id: 'top', x: 22, y: 0 }, { id: 'bottom', x: 22, y: 58 }] },
  { kind: 'power-transformer', name: 'Силовой трансформатор', voltage: 'any', category: 'Трансформаторы', width: 160, height: 180, terminals: [{ id: 'primary', x: 80, y: 0 }, { id: 'secondary', x: 80, y: 180 }, { id: 'neutral-earth', x: 0, y: 120, label: 'Заземление нейтрали' }] },
  { kind: 'cable-terminal', name: 'Кабельный ввод / вывод', voltage: 'any', category: 'Присоединения', width: 42, height: 48, terminals: [{ id: 'terminal', x: 21, y: 0 }] },
  { kind: 'busbar', name: 'Сборные шины', voltage: 'any', category: 'Шины', width: 140, height: 10, terminals: [{ id: 'left', x: 0, y: 5 }, { id: 'right', x: 140, y: 5 }] },
  { kind: 'circuit-breaker', name: 'Автоматический выключатель 0,4 кВ', voltage: '0.4', category: 'Коммутационные аппараты', width: 100, height: 130, terminals: [{ id: 'top', x: 50, y: 0 }, { id: 'bottom', x: 50, y: 130 }] },
  { kind: 'isolator', name: 'Разъединитель 0,4 кВ', voltage: '0.4', category: 'Коммутационные аппараты', width: 100, height: 130, terminals: [{ id: 'top', x: 50, y: 0 }, { id: 'bottom', x: 50, y: 130 }] },
  { kind: 'switch', name: 'Рубильник 0,4 кВ', voltage: '0.4', category: 'Коммутационные аппараты', width: 100, height: 130, terminals: [{ id: 'top', x: 50, y: 0 }, { id: 'bottom', x: 50, y: 130 }] },
  { kind: 'meter', name: 'Счётчик электроэнергии', voltage: '0.4', category: 'Учёт', width: 58, height: 58, terminals: [{ id: 'left', x: 0, y: 29 }, { id: 'right', x: 58, y: 29 }] },
  { kind: 'ats', name: 'АВР', voltage: '0.4', category: 'Автоматика', width: 70, height: 54, terminals: [{ id: 'top-left', x: 18, y: 0 }, { id: 'top-right', x: 52, y: 0 }, { id: 'bottom', x: 35, y: 54 }] },
];

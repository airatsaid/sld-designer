import type { EquipmentKind } from '../electrical/equipment.types';

/**
 * УГО для однолинейных схем 6(10)/0,4 кВ.
 * Геометрия выполняется в локальной системе координат элемента.
 * Электрические выводы задаются отдельно в equipment.library.ts.
 */
export function symbolMarkup(kind: EquipmentKind, width: number, height: number, variant?: string) {
  const cx = width / 2;
  const cy = height / 2;
  const stroke = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const conductor = (x: number, y1: number, y2: number) => `<path d="M${x} ${y1} V${y2}"/>`;
  const switchSymbol = (withBody = false, withEarth = true) => `
    <g ${stroke}>
      ${conductor(cx, 0, cy - 7)}
      ${conductor(cx, cy + 10, height)}
      ${withBody ? `<rect x="${cx - 7}" y="${cy - 9}" width="14" height="18"/>` : `<circle cx="${cx}" cy="${cy - 7}" r="2"/><path d="M${cx} ${cy - 7} L${cx + 16} ${cy - 23}"/>`}
      ${withEarth ? `<path d="M${cx + 4} ${cy + 1} L${cx + 20} ${cy + 1} M${cx + 20} ${cy + 1} L${cx + 29} ${cy + 10}"/>` : ''}
    </g>`;
  switch (kind) {
    case 'busbar':
      return `<path ${stroke} stroke-width="2.4" d="M2 ${cy} H${width - 2}"/>`;
    case 'power-transformer': {
      const isStarStar = variant === 'Y/Y-0';
      const upperY = `<path d="M${cx} 60 L${cx - 28} 43 M${cx} 60 L${cx + 28} 43 M${cx} 60 V88"/>`;
      const upperDelta = `<path d="M${cx} 30 L${cx - 30} 82 H${cx + 30} Z"/>`;
      const lowerStar = `<path d="M${cx} 120 L${cx - 28} 103 M${cx} 120 L${cx + 28} 103 M${cx} 120 V148"/>`;
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V5 M${cx} 175 V180"/>
          <circle cx="${cx}" cy="60" r="55"/>
          <circle cx="${cx}" cy="120" r="55"/>
          ${isStarStar ? upperY : upperDelta}
          ${lowerStar}
          <path d="M0 120 H${cx}"/>
          <path d="M5 108 V132 M13 112 V128 M21 116 V124"/>
        </g>`;
    }
    case 'voltage-transformer':
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${cy - 17} M${cx} ${cy + 17} V${height}"/>
          <circle cx="${cx}" cy="${cy - 8}" r="9"/>
          <circle cx="${cx}" cy="${cy + 8}" r="9"/>
        </g>`;
    case 'current-transformer':
      return `
        <g ${stroke}>
          <path d="M0 ${cy} H${cx - 14} M${cx + 14} ${cy} H${width}"/>
          <circle cx="${cx}" cy="${cy}" r="14"/>
        </g>`;
    case 'disconnector':
      // Разъединитель с заземляющими ножами и механической блокировкой.
      // Три электрических вывода: верхний, нижний и вывод заземляющего ножа.
      return `
        <g ${stroke}>
          <path d="M28 0 V14 M19 14 H37"/>
          <path d="M28 14 V48 L48 78"/>
          <circle cx="48" cy="78" r="2.4" fill="currentColor"/>
          <path d="M48 78 V140"/>
          <path d="M48 100 H78 M78 87 V113"/>
          <path d="M78 80 L112 100 H130"/>
          <path d="M60 28 H95 V78" stroke-dasharray="6 6"/>
          <path d="M130 86 V114 M138 91 V109 M146 96 V104"/>
        </g>`;
    case 'load-break-switch':
      // Выключатель нагрузки с заземляющими ножами — по отдельному образцу пользователя.
      // Основной контакт имеет верхний круглый неподвижный контакт и наклонный подвижный нож.
      // Заземляющий нож показан справа; пунктир — механическая связь.
      return `
        <g ${stroke}>
          <path d="M90 0 V34"/>
          <circle cx="90" cy="42" r="8"/>
          <path d="M90 50 V160"/>
          <path d="M32 44 L90 105"/>
          <circle cx="90" cy="105" r="3" fill="currentColor"/>
          <path d="M90 105 H132 M132 92 V118"/>
          <path d="M132 78 L190 110 H240"/>
          <path d="M105 64 H166 V110" stroke-dasharray="7 7"/>
          <path d="M240 94 V126 M250 99 V121 M260 104 V116"/>
        </g>`;
    case 'isolator':
    case 'switch':
      // Рубильник / разъединитель 0,4 кВ по образцу пользователя.
      // Верхний неподвижный контакт, наклонный подвижный нож и нижний вывод.
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${height * 0.25} M${cx - 11} ${height * 0.25} H${cx + 11}"/>
          <path d="M${cx - 32} ${height * 0.25} L${cx} ${height * 0.68}"/>
          <path d="M${cx} ${height * 0.68} V${height}"/>
        </g>`;
    case 'circuit-breaker':
      // Автоматический выключатель 0,4 кВ по образцу пользователя.
      // Верхний вывод с крестовым маркером, наклонный подвижный контакт
      // с прямоугольным расцепителем и нижний вертикальный вывод.
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V22"/>
          <path d="M${cx - 9} 22 L${cx} 31 L${cx + 9} 22 M${cx - 9} 31 L${cx} 22 L${cx + 9} 31"/>
          <path d="M${cx} 50 V${height}"/>
          <path d="M${cx} 50 L${cx - 31} 13"/>
          <path d="M${cx - 25} 22 L${cx - 13} 14 L${cx - 4} 27 L${cx - 16} 35 Z"/>
        </g>`;
    case 'vacuum-breaker':
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${cy - 12} M${cx} ${cy + 12} V${height}"/>
          <rect x="${cx - 8}" y="${cy - 12}" width="16" height="24"/>
          <path d="M${cx - 4} ${cy - 5} H${cx + 4} M${cx - 4} ${cy} H${cx + 4} M${cx - 4} ${cy + 5} H${cx + 4}"/>
        </g>`;
    case 'fuse':
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${cy - 12} M${cx} ${cy + 12} V${height}"/>
          <rect x="${cx - 6}" y="${cy - 12}" width="12" height="24"/>
        </g>`;
    case 'surge-arrester':
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${cy - 13} M${cx} ${cy + 13} V${height}"/>
          <path d="M${cx - 10} ${cy + 7} L${cx} ${cy - 8} L${cx + 10} ${cy + 7} Z"/>
          <path d="M${cx - 7} ${cy + 12} H${cx + 7}"/>
        </g>`;
    case 'cable-terminal':
      return `
        <g ${stroke}>
          <path d="M${cx} 0 V${cy - 5}"/>
          <path d="M${cx - 7} ${cy - 5} L${cx} ${cy + 7} L${cx + 7} ${cy - 5} Z"/>
          <path d="M${cx} ${cy + 7} V${height}"/>
        </g>`;
    case 'meter':
      return `
        <g ${stroke}>
          <rect x="3" y="5" width="${width - 6}" height="${height - 10}"/>
          <path d="M3 ${cy} H${width - 3} M${cx} 5 V${height - 5}"/>
          <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="9" fill="currentColor" stroke="none">Wh</text>
          <text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="7" fill="currentColor" stroke="none">ИКК</text>
        </g>`;
    case 'ats':
      return `
        <g ${stroke}>
          <path d="M${cx - 15} 0 V${cy - 10} M${cx + 15} 0 V${cy - 10} M${cx} ${cy + 10} V${height}"/>
          <rect x="${cx - 25}" y="${cy - 10}" width="50" height="20"/>
          <path d="M${cx - 15} ${cy} L${cx - 4} ${cy - 5} M${cx + 15} ${cy} L${cx + 4} ${cy - 5}"/>
        </g>`;
    default:
      return `<g ${stroke}><path d="M${cx} 0 V${cy - 8} M${cx} ${cy + 8} V${height}"/><circle cx="${cx}" cy="${cy}" r="2.5"/></g>`;
  }
}

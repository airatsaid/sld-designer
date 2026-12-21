import type { EquipmentKind } from '../electrical/equipment.types';

export function symbolMarkup(kind: EquipmentKind, width: number, height: number) {
  const cx = width / 2, cy = height / 2;
  const line = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  switch (kind) {
    case 'busbar': return `<path ${line} stroke-width="3" d="M2 ${cy} H${width - 2}"/>`;
    case 'power-transformer': return `<g ${line}><circle cx="${cx - 11}" cy="${cy}" r="11"/><circle cx="${cx + 11}" cy="${cy}" r="11"/></g>`;
    case 'voltage-transformer': return `<g ${line}><circle cx="${cx}" cy="${cy - 8}" r="9"/><circle cx="${cx}" cy="${cy + 8}" r="9"/></g>`;
    case 'current-transformer': return `<g ${line}><circle cx="${cx}" cy="${cy}" r="14"/><path d="M0 ${cy} H${cx - 14} M${cx + 14} ${cy} H${width}"/></g>`;
    case 'fuse': return `<g ${line}><path d="M${cx} 0 V${cy - 12} M${cx} ${cy + 12} V${height}"/><rect x="${cx - 8}" y="${cy - 12}" width="16" height="24"/></g>`;
    case 'meter': return `<g ${line}><rect x="3" y="3" width="${width - 6}" height="${height - 6}" rx="3"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" fill="currentColor" stroke="none">Wh</text></g>`;
    case 'ats': return `<g ${line}><rect x="3" y="8" width="${width - 6}" height="${height - 16}" rx="3"/><path d="M${cx - 15} 0 V16 M${cx + 15} 0 V16 M${cx} ${height - 16} V${height}"/></g>`;
    case 'cable-terminal': return `<g ${line}><path d="M${cx} 0 V${cy}"/><circle cx="${cx}" cy="${cy}" r="5"/><path d="M${cx} ${cy + 5} V${height}"/></g>`;
    case 'surge-arrester': return `<g ${line}><path d="M${cx} 0 V${cy - 12} M${cx} ${cy + 12} V${height}"/><path d="M${cx - 11} ${cy + 8} L${cx} ${cy - 8} L${cx + 11} ${cy + 8} Z"/></g>`;
    default: return `<g ${line}><path d="M${cx} 0 V${cy - 8} M${cx} ${cy + 8} V${height}"/><circle cx="${cx}" cy="${cy}" r="2.5"/><path d="M${cx} ${cy} L${cx + 17} ${cy - 17}"/></g>`;
  }
}

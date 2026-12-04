import { ExternalLink } from 'lucide-react';

// Botonera horizontal de filtrado (segmented control): opciones una al lado
// de la otra; la activa resalta en CU Dark Blue. Reemplaza a los <Select>
// cuando el filtro debe ser visible e inmediato (ej. período del reporte anual).
// Una opción con `href` no filtra: es un link que abre en otra pestaña (ej.
// «Base de datos» en Webinars), con el ícono de link externo.
export function SegmentedControl({ label, value, onChange, options = [], size = 'md' }) {
  const pad = size === 'sm' ? 'px-3 py-[6px] text-[10px]' : 'px-3.5 py-[7px] text-[11px]';
  return (
    <div className="flex flex-col gap-[5px]">
      {label && (
        <span className="text-[9px] font-bold uppercase tracking-[0.6px] text-cu-grey">{label}</span>
      )}
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          if (o.href)
            return (
              <a
                key={o.id}
                href={o.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-sm border border-cu-border bg-white font-bold uppercase tracking-[0.4px] text-cu-grey transition-all hover:border-cu-cyan hover:text-cu-dblue ${pad}`}
              >
                {o.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            );
          const active = o.id === value;
          return (
            <button
              key={o.id}
              onClick={() => onChange(o.id)}
              aria-pressed={active}
              className={`rounded-sm border font-bold uppercase tracking-[0.4px] transition-all ${pad} ${
                active
                  ? 'border-cu-dblue bg-cu-dblue text-white shadow-cu'
                  : 'border-cu-border bg-white text-cu-grey hover:border-cu-cyan hover:text-cu-dblue'
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

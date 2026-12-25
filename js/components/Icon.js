// Icon component (Lucide wrapper)

const { useEffect, useRef } = React;

function Icon({ name, size = 18, className = '' }) {
      const ref = useRef(null);
      useEffect(() => {
        if (!ref.current || !window.lucide) return;
        const iconDef = window.lucide.icons?.[name];
        if (!iconDef) return;
        ref.current.innerHTML = '';
        const svg = window.lucide.createElement(iconDef);
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        if (className) svg.setAttribute('class', className);
        ref.current.appendChild(svg);
      }, [name, size, className]);
      return <span ref={ref} className="inline-flex items-center justify-center flex-shrink-0" />;
    }

window.Icon = Icon;

import { Children, isValidElement, useEffect, useMemo, useRef } from 'react';

const instances = new Map();
let sequence = 0;
const textOf = value => Array.isArray(value) ? value.map(textOf).join('') : value == null ? '' : String(value);
function syncHead() {
  const chosen = new Map();
  const entries = [...instances.values()].sort((a, b) => a.priority - b.priority || a.order - b.order);
  for (const entry of entries) for (const node of entry.nodes) {
    const props = node.props;
    const key = node.type === 'title' ? 'title' : node.type === 'meta' ? 'meta:' + (props.name || props.property || props.httpEquiv || '') : 'link:' + props.rel + (props.rel === 'canonical' ? '' : ':' + props.href);
    chosen.set(key, node);
  }
  document.head.querySelectorAll('[data-rh]:not(title),[data-nif-seo]').forEach(node => node.remove());
  document.head.querySelectorAll('title[data-rh]').forEach(node => node.removeAttribute('data-rh'));
  for (const { type, props } of chosen.values()) {
    if (type === 'title') { document.title = textOf(props.children); continue; }
    const element = document.createElement(type);
    for (const [key, value] of Object.entries(props)) if (key !== 'children' && value != null) element.setAttribute(key === 'httpEquiv' ? 'http-equiv' : key, String(value));
    element.setAttribute('data-nif-seo', 'true');
    document.head.appendChild(element);
  }
}
export const HelmetProvider = ({ children }) => children;
export function Helmet({ children, priority = 0 }) {
  const id = useRef(Symbol('head'));
  const nodes = useMemo(() => Children.toArray(children).filter(child => isValidElement(child) && ['title', 'meta', 'link'].includes(child.type)).map(child => ({ type: child.type, props: child.props })), [children]);
  useEffect(() => {
    instances.set(id.current, { priority, order: sequence++, nodes });
    syncHead();
    const key = id.current;
    return () => { instances.delete(key); syncHead(); };
  }, [nodes, priority]);
  return null;
}

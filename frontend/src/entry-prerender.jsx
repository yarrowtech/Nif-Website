import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
export function render(url) {
 HelmetProvider.canUseDOM = false;
 const context = {};
 const html = renderToString(<HelmetProvider context={context}><StaticRouter location={url}><App /></StaticRouter></HelmetProvider>);
 return { html, helmet: context.helmet };
}

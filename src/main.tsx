import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource-variable/manrope'
import './styles/tokens.css'
import './styles/base.css'
import './styles/film.css'
import './styles/sections.css'
import App from './App'
import RenderStudio from './render/RenderStudio'

// ?render=… abre o estúdio de captura usado por scripts/capture-posters.mjs
const isRender = new URLSearchParams(window.location.search).has('render')

createRoot(document.getElementById('root')!).render(<StrictMode>{isRender ? <RenderStudio /> : <App />}</StrictMode>)

import { renderToString } from 'react-dom/server'
import App, { pages } from './App.jsx'

export { pages }
export function render(route) {
  return renderToString(<App initialRoute={route} />)
}

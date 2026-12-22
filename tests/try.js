/** Shows a test page with the real panel beside it.  try.html?page=site-bad&lang=en&report
 *  Add &shot to hide the bar at the top, for pictures. */
import { expected } from './expected.js'

const $ = (id) => document.getElementById(id)
const query = new URLSearchParams(location.search)
$('pages').append(...Object.keys(expected).sort().map((name) => new Option(name, name)))
$('pages').value = query.get('page') ?? 'site-bad'
if (query.has('lang')) localStorage.setItem('language', query.get('lang'))
if (query.has('shot')) document.body.classList.add('shot')
if (query.has('blocked')) $('page').dataset.blocked = 'yes'

const show = () => ($('page').src = `pages/${$('pages').value}.html`)
$('page').addEventListener('load', () => ($('panel').src = '/extension/ui/panel.html?tab=1'), { once: true })
$('pages').addEventListener('change', show)
$('icon').addEventListener('click', () => $('panel').contentWindow.postMessage('icon', location.origin))
addEventListener('message', ({ data }) => {
  if (!data.open) return
  const paper = document.createElement('iframe')
  paper.id = 'paper'
  paper.title = 'Report'
  paper.src = data.open
  document.body.append(paper)
})
show()

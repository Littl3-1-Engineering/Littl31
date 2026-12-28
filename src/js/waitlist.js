// Waitlist form on concierge.html. Posts to functions/api/waitlist.js. When that fails for any
// reason, the visitor gets a prefilled email link, so a request is never lost silently.
const form = document.querySelector('[data-waitlist-form]')

if (form) {
  const button = form.querySelector('[data-waitlist-submit]')
  const status = form.querySelector('[data-waitlist-status]')
  const fields = form.elements

  // Links elsewhere on the site preselect an interest: concierge.html?for=kit#request
  const wanted = new URLSearchParams(window.location.search).get('for')
  if ([...fields.interest.options].some((o) => o.value === wanted)) {
    fields.interest.value = wanted
  }

  // The button starts disabled in the HTML: without this script the browser would put the
  // email address in the page URL.
  button.disabled = false

  const say = (text, isError) => {
    status.textContent = text
    status.classList.toggle('accent-text-orange', isError)
    status.classList.toggle('accent-text-amber', !isError)
  }

  const offerEmail = () => {
    say(form.dataset.failed + ' ', true)
    const label = fields.interest.selectedOptions[0].textContent
    const link = document.createElement('a')
    link.className = 'underline'
    link.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Alfr3d waitlist: ' + label)}&body=${encodeURIComponent(fields.note.value)}`
    link.textContent = form.dataset.email
    status.appendChild(link)
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (button.disabled) return
    button.disabled = true
    say(form.dataset.sending, false)

    try {
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: fields.email.value,
          interest: fields.interest.value,
          note: fields.note.value,
          website: fields.website.value
        })
      })
      const result = await response.json()
      if (response.ok) {
        form.querySelector('[data-waitlist-fields]').hidden = true
        say(form.dataset.done, false)
        status.focus()
        return
      }
      if (result.field) {
        say(result.error + '.', true)
        fields[result.field].focus()
      } else {
        offerEmail()
      }
    } catch (err) {
      offerEmail()
    }
    button.disabled = false
  })
}

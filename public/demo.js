document.querySelector('#sample').addEventListener('submit', event => {
  event.preventDefault()
  document.querySelector('#result').textContent = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)), null, 2)
})
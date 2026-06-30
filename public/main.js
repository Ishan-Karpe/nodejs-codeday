const status = document.querySelector('#status');

fetch('/data.json')
  .then((response) => response.json())
  .then((data) => {
    status.textContent = data.message;
  })
  .catch(() => {
    status.textContent = 'Client JavaScript loaded, but the JSON request failed.';
  });

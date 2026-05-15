async function startClone() {

  const url = document.getElementById("url").value;

  const redirectLink =
    document.getElementById("redirect").value;

  document.getElementById("status").innerText =
    "Clonando...";

  const result =
    await window.electronAPI.startClone(
      url,
      redirectLink
    );

  document.getElementById("status").innerText =
    result;
}

async function openOutput() {
  await window.electronAPI.openOutput();
}

async function copyHtml() {

  const html =
    await window.electronAPI.copyHtml();

  navigator.clipboard.writeText(html);

  alert("HTML copiado.");
}

async function openInBrowser() {
  await window.electronAPI.openInBrowser();
}

function clearFields() {
  document.getElementById("url").value = "";
  document.getElementById("redirect").value = "";
  document.getElementById("status").innerText = "";
}
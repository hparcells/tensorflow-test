const imagePicker = document.querySelector("#image");

async function upload(e) {
  e.preventDefault();

  document.querySelector('#result').innerText = "Loading...";
  
  const image = imagePicker.files[0];
  const formData = new FormData();
  formData.append("image", image);

  const response = await fetch("http://localhost:5000/upload", {
    method: "POST",
    body: formData
  });
  const { prediction_class, score } = await response.json();

  document.querySelector('#result').innerText = `${prediction_class} with ${Math.round(score * 10000) / 100}% confidence`;
}

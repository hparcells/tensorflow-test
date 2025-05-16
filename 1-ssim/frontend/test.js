const imagePicker = document.querySelector("#image");

async function upload(e) {
  document.querySelector('#score').innerText = "Loading...";
  document.querySelector('#score_v2').innerText = "Loading...";
  
  e.preventDefault();
  const image = imagePicker.files[0];

  const formData = new FormData();
  formData.append("image", image);

  const response = await fetch("http://localhost:5000/upload", {
    method: "POST",
    body: formData
  });
  const { score_default, score_v2 } = await response.json();

  document.querySelector('#score').innerText = score_default;
  document.querySelector('#score_v2').innerText = score_v2;
}

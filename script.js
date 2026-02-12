const questionScreen = document.getElementById("question-screen");
const yesScreen = document.getElementById("yes-screen");
const noScreen = document.getElementById("no-screen");

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const confirmNoBtn = document.getElementById("confirmNoBtn");

function showScreen(screen) {
  // hide all
  questionScreen.classList.add("hidden");
  yesScreen.classList.add("hidden");
  noScreen.classList.add("hidden");

  // show requested
  screen.classList.remove("hidden");
}

yesBtn.addEventListener("click", () => {
  showScreen(yesScreen);
});

noBtn.addEventListener("click", () => {
  showScreen(noScreen);
});

confirmNoBtn.addEventListener("click", () => {
  // Go to the fan-controlled confirmation screen
  window.location.href = "confirm-no.html";
});

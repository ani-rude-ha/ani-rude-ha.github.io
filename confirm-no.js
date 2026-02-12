// Based on the fan-controlled cursor from:
// https://github.com/themutti/fan-controlled-cursor

let fanSpeed = 1.8; // slightly slower than original, will increase on failed "No"

const textElem = document.getElementById("text");
const keyElems = document.getElementsByClassName("key");
const fanElem = document.getElementById("fan");
const cursorElem = document.getElementById("cursor");

const fanPos = { x: 40, y: 40 };
const cursorPos = { x: 220, y: 160 };
const cursorVel = { x: 0, y: 0 };
let isFanClicked = false;

fanElem.addEventListener("dragstart", (e) => e.preventDefault());
fanElem.addEventListener("mousedown", () => (isFanClicked = true));
fanElem.addEventListener("mouseup", () => (isFanClicked = false));
document.addEventListener("mouseleave", () => (isFanClicked = false));

document.addEventListener("mousemove", (e) => {
  if (!isFanClicked) return;
  fanPos.x = e.pageX - fanElem.clientWidth / 2;
  fanPos.y = e.pageY - fanElem.clientHeight / 2;

  if (fanPos.x < -fanElem.clientWidth / 2) {
    fanPos.x = -fanElem.clientWidth / 2;
  } else if (fanPos.x > document.body.clientWidth - fanElem.clientWidth / 2) {
    fanPos.x = document.body.clientWidth - fanElem.clientWidth / 2;
  }
  if (fanPos.y < -fanElem.clientHeight / 2) {
    fanPos.y = -fanElem.clientHeight / 2;
  } else if (fanPos.y > document.body.clientHeight - fanElem.clientHeight / 2) {
    fanPos.y = document.body.clientHeight - fanElem.clientHeight / 2;
  }
});

// Touch support for mobile
fanElem.addEventListener("touchstart", (e) => {
  e.preventDefault();
  isFanClicked = true;
});

fanElem.addEventListener("touchend", () => {
  isFanClicked = false;
});

document.addEventListener("touchmove", (e) => {
  if (!isFanClicked) return;
  const touch = e.touches[0];
  fanPos.x = touch.pageX - fanElem.clientWidth / 2;
  fanPos.y = touch.pageY - fanElem.clientHeight / 2;

  if (fanPos.x < -fanElem.clientWidth / 2) {
    fanPos.x = -fanElem.clientWidth / 2;
  } else if (fanPos.x > document.body.clientWidth - fanElem.clientWidth / 2) {
    fanPos.x = document.body.clientWidth - fanElem.clientWidth / 2;
  }
  if (fanPos.y < -fanElem.clientHeight / 2) {
    fanPos.y = -fanElem.clientHeight / 2;
  } else if (fanPos.y > document.body.clientHeight - fanElem.clientHeight / 2) {
    fanPos.y = document.body.clientHeight - fanElem.clientHeight / 2;
  }
});

function blowCursor(deltaTime) {
  const direction = {
    x:
      cursorPos.x +
      cursorElem.clientWidth / 2 -
      (fanPos.x + fanElem.clientWidth / 2),
    y:
      cursorPos.y +
      cursorElem.clientHeight / 2 -
      (fanPos.y + fanElem.clientHeight / 2),
  };
  const distance = Math.sqrt(direction.x ** 2 + direction.y ** 2) || 1;
  direction.x /= distance;
  direction.y /= distance;
  const force = (fanSpeed / 10) ** 2 / distance;
  cursorVel.x += force * direction.x * deltaTime;
  cursorVel.y += force * direction.y * deltaTime;
}

function decelerateCursor(deltaTime) {
  const accX = (0.1 * cursorVel.x ** 2) / 2;
  const accY = (0.1 * cursorVel.y ** 2) / 2;

  if (Math.round(cursorVel.x * 1000) === 0) {
    cursorVel.x = 0;
  } else {
    cursorVel.x += accX * (cursorVel.x > 0 ? -1 : 1);
  }
  if (Math.round(cursorVel.y * 1000) === 0) {
    cursorVel.y = 0;
  } else {
    cursorVel.y += accY * (cursorVel.y > 0 ? -1 : 1);
  }
}

function updateFan() {
  fanElem.style.left = `${fanPos.x}px`;
  fanElem.style.top = `${fanPos.y}px`;

  const diffX =
    cursorPos.x +
    cursorElem.clientWidth / 2 -
    (fanPos.x + fanElem.clientWidth / 2);
  const diffY =
    cursorPos.y +
    cursorElem.clientHeight / 2 -
    (fanPos.y + fanElem.clientHeight / 2);

  let rotation = (Math.atan(diffY / diffX) * 180) / Math.PI;
  if (diffX < 0) rotation += 180;
  if (diffY < 0) rotation += 360;
  fanElem.style.transform = `rotate(${rotation}deg)`;
}

function updateCursor(deltaTime) {
  cursorPos.x += cursorVel.x * deltaTime;
  cursorPos.y += cursorVel.y * deltaTime;

  const MARGIN = 25;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const viewportHeight = window.innerHeight;

  if (cursorPos.x < MARGIN) {
    cursorPos.x = MARGIN;
  } else if (cursorPos.x > viewportWidth - cursorElem.clientWidth - MARGIN) {
    cursorPos.x = viewportWidth - cursorElem.clientWidth - MARGIN;
  }
  if (cursorPos.y < MARGIN) {
    cursorPos.y = MARGIN;
  } else if (
    cursorPos.y >
    viewportHeight - cursorElem.getBoundingClientRect().height - MARGIN
  ) {
    cursorPos.y = viewportHeight - cursorElem.getBoundingClientRect().height - MARGIN;
  }

  cursorElem.style.left = `${cursorPos.x}px`;
  cursorElem.style.top = `${cursorPos.y}px`;
}

function isCollision(rect1, rect2) {
  return (
    rect1.top < rect2.bottom &&
    rect1.bottom > rect2.top &&
    rect1.left < rect2.right &&
    rect1.right > rect2.left
  );
}

let lastKey = null;
function handleCursorHover() {
  for (const key of keyElems) {
    if (
      isCollision(
        cursorElem.getBoundingClientRect(),
        key.getBoundingClientRect()
      )
    ) {
      if (key === lastKey) {
        return;
      }
      lastKey = key;
      if (key.id === "clear-btn") {
        textElem.innerText = "";
      } else {
        textElem.innerText += key.dataset.key;
      }
      key.classList.add("hover");
      return;
    }
  }
  lastKey?.classList.remove("hover");
  lastKey = null;
}

let lastTime = null;
function update(time) {
  requestAnimationFrame(update);
  if (!lastTime) {
    lastTime = time;
    return;
  }
  const deltaTime = time - lastTime;
  lastTime = time;

  blowCursor(deltaTime);
  decelerateCursor(deltaTime);
  updateFan();
  updateCursor(deltaTime);
  handleCursorHover();
}

requestAnimationFrame(update);

const reallyNoBtn = document.getElementById("reallyNoBtn");
reallyNoBtn.addEventListener("click", () => {
  // Never actually accept the "No" choice – gently troll instead
  textElem.innerText = "";
  alert("Err… incorrect. Clear and try again 😼");
  fanSpeed *= 1.15; // make the fan a bit stronger each time
});

const backBetterChoicesBtn = document.getElementById("backBetterChoicesBtn");
backBetterChoicesBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});


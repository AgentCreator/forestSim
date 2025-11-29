import DiddyBlud, { Algorithms, randomPosition } from "./gooner";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!,
  radiusSetting = document.querySelector<HTMLInputElement>("#visionDistance")!,
  fastModeSetting = document.querySelector<HTMLInputElement>("#fastMode")!,
  autoRestart = document.querySelector<HTMLInputElement>("#autoRestart")!,
  changePos = document.querySelector<HTMLInputElement>("#restart")!,
  start = document.querySelector<HTMLInputElement>("#start")!,
  data = document.querySelector<HTMLTableElement>("#dataTable")!,
  distCount = document.querySelector<HTMLTableElement>("#dist")!,
  iterationCount = document.querySelector<HTMLTableElement>("#iter")!,
  avage = document.querySelector<HTMLTableElement>("#averageIterations")!,
  algorithmPickerEpstein = document.querySelector<HTMLInputElement>(
    "#algorithm-1",
  )!,
  algorithmPickerEinstein = document.querySelector<HTMLInputElement>(
    "#algorithm-2",
  )!;

let epsteinAlgorithm = Algorithms.getAlgorithm("standard");
let einsteinAlgorithm = Algorithms.getAlgorithm("standard");

const epstein = new DiddyBlud(canvas, "red", epsteinAlgorithm.algorithm);
const einstein = new DiddyBlud(canvas, "blue", einsteinAlgorithm.algorithm);
let meetingRadius = 150;
let speed = 100;
let ˇ = false;
let simulationIterations: number[] = [];

epstein.draw();
einstein.draw();

function clearCanvas() {
  canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
}

changePos.onclick = () => {
  epstein.position = randomPosition(canvas);
  einstein.position = randomPosition(canvas);
  clearCanvas();
  epstein.draw();
  einstein.draw();
  epstein.resetAlgorithm(epsteinAlgorithm.algorithm);
  einstein.resetAlgorithm(einsteinAlgorithm.algorithm);
  console.log(einstein.position, epstein.position);
};

radiusSetting.oninput = (ev) => {
  const input = ev.target! as HTMLInputElement;
  document.getElementById("r")!.innerHTML = input.value;
  meetingRadius = parseInt(input.value);
};

fastModeSetting.oninput = (ev) => {
  const input = ev.target! as HTMLInputElement;
  speed = input.checked ? 0 : 100;
};

autoRestart.oninput = (ev) => {
  const input = ev.target! as HTMLInputElement;
  ˇ = input.checked;
};

function runDiddyBluds() {
  let iterations = 0;
  const loop = setInterval(() => {
    iterations++;
    iterationCount.textContent = iterations.toString();
    epstein.followAlgorithm();
    einstein.followAlgorithm();
    epstein.draw();
    einstein.draw();
    const dx = epstein.position.x - einstein.position.x,
      dy = epstein.position.y - einstein.position.y,
      dist = Math.hypot(dx, dy);
    distCount.textContent = dist.toFixed(3);
    if (dist < meetingRadius) {
      data.innerHTML += `<tr><td>${
        simulationIterations.length + 1
      }<div class="hid">;</div></td><td>${iterations}</td><td>${
        epsteinAlgorithm.name[0].toUpperCase()
      }${einsteinAlgorithm.name[0].toUpperCase()}</td></tr>`;
      simulationIterations.push(iterations);
      avage.textContent = (simulationIterations.reduce((a, b) =>
        a + b, 0) / simulationIterations.length).toFixed(2);
      radiusSetting.disabled = false;
      fastModeSetting.disabled = false;
      changePos.disabled = false;
      start.disabled = false;

      clearInterval(loop);

      if (ˇ) {
        changePos.click();
        start.click();
      }
      return;
    }
  }, speed);
}

start.onclick = () => {
  epsteinAlgorithm = Algorithms.getAlgorithm(
    algorithmPickerEpstein.value as "none" | "standard",
  );
  einsteinAlgorithm = Algorithms.getAlgorithm(
    algorithmPickerEinstein.value as "none" | "standard",
  );
  epstein.resetAlgorithm(epsteinAlgorithm.algorithm);
  einstein.resetAlgorithm(einsteinAlgorithm.algorithm);
  console.log(epsteinAlgorithm, einsteinAlgorithm);
  radiusSetting.disabled = true;
  fastModeSetting.disabled = true;
  start.disabled = true;
  changePos.disabled = true;
  console.log(einstein.position, epstein.position);
  document.getElementById("data")!.hidden = false;
  runDiddyBluds();
};

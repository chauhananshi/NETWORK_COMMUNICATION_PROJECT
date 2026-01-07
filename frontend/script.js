// async function calculateMST() {
//     const input = JSON.parse(document.getElementById("graphInput").value);

//     const response = await fetch("http://127.0.0.1:5000/mst", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(input)
//     });

//     const data = await response.json();

//     document.getElementById("output").textContent =
//         "MST Edges:\n" + JSON.stringify(data.mst, null, 2) +
//         "\n\nTotal Cost: " + data.total_cost;

//     drawGraph(input.nodes, data.mst);
// }


///////////////////////////////////////////////////////////////////////////////////////
// async function calculateMST() {
//     const input = JSON.parse(document.getElementById("graphInput").value);

//     const response = await fetch("http://127.0.0.1:5000/mst", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(input)
//     });

//     const data = await response.json();

//     // Show ONLY Total Cost
//     document.getElementById("output").textContent = 
//         "Total Cost: " + data.total_cost;

//     // Still draw MST graph
//     drawGraph(input.nodes, data.mst);
// }

// // Draw MST
// function drawGraph(nodes, mstEdges) {
//     const canvas = document.getElementById("graphCanvas");
//     const ctx = canvas.getContext("2d");

//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     let positions = {};
//     let angleStep = (2 * Math.PI) / nodes.length;
//     let radius = 150;
//     let centerX = 300, centerY = 200;

//     nodes.forEach((n, i) => {
//         positions[n] = {
//             x: centerX + radius * Math.cos(i * angleStep),
//             y: centerY + radius * Math.sin(i * angleStep)
//         };
//     });

//     // Draw edges
//     ctx.lineWidth = 2;
//     mstEdges.forEach(edge => {
//         let p1 = positions[edge.u];
//         let p2 = positions[edge.v];
//         ctx.beginPath();
//         ctx.moveTo(p1.x, p1.y);
//         ctx.lineTo(p2.x, p2.y);
//         ctx.stroke();
//     });

//     // Draw nodes
//     nodes.forEach(n => {
//         let p = positions[n];
//         ctx.beginPath();
//         ctx.arc(p.x, p.y, 20, 0, 2 * Math.PI);
//         ctx.fillStyle = "lightblue";
//         ctx.fill();
//         ctx.stroke();
//         ctx.fillStyle = "black";
//         ctx.fillText(n, p.x - 5, p.y + 5);
//     });
// }





// function loadFileAndCalculate() {
//     const file = document.getElementById("fileInput").files[0];
//     if (!file) {
//         alert("Please select a JSON file first!");
//         return;
//     }

//     let reader = new FileReader();
//     reader.onload = function(e) {
//         const input = JSON.parse(e.target.result);
//         calculateMST(input);
//     };
//     reader.readAsText(file);
// }

// async function calculateMST(input) {
//     const response = await fetch("http://127.0.0.1:5000/mst", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(input)
//     });

//     const data = await response.json();

//     // Show ONLY Total Cost
//     document.getElementById("output").textContent = 
//         "Total Cost: " + data.total_cost;

//     // Draw graph with MST
//     drawGraph(input.nodes, data.mst);
// }

// // Draw MST
// function drawGraph(nodes, mstEdges) {
//     const canvas = document.getElementById("graphCanvas");
//     const ctx = canvas.getContext("2d");

//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     let positions = {};
//     let angleStep = (2 * Math.PI) / nodes.length;
//     let radius = 150;
//     let centerX = 300, centerY = 200;

//     nodes.forEach((n, i) => {
//         positions[n] = {
//             x: centerX + radius * Math.cos(i * angleStep),
//             y: centerY + radius * Math.sin(i * angleStep)
//         };
//     });

//     ctx.lineWidth = 2;
//     mstEdges.forEach(edge => {
//         let p1 = positions[edge.u];
//         let p2 = positions[edge.v];
//         ctx.beginPath();
//         ctx.moveTo(p1.x, p1.y);
//         ctx.lineTo(p2.x, p2.y);
//         ctx.stroke();
//     });

//     nodes.forEach(n => {
//         let p = positions[n];
//         ctx.beginPath();
//         ctx.arc(p.x, p.y, 20, 0, 2 * Math.PI);
//         ctx.fillStyle = "lightblue";
//         ctx.fill();
//         ctx.stroke();
//         ctx.fillStyle = "black";
//         ctx.fillText(n, p.x - 5, p.y + 5);
//     });
// }







// script.js — assumes backend at http://127.0.0.1:5000/mst
const fileInput = document.getElementById("fileInput");
const fileNameEl = document.getElementById("fileName");
const calcBtn = document.getElementById("calcBtn");
const resetBtn = document.getElementById("resetBtn");
const resultText = document.getElementById("resultText");
const spinner = document.getElementById("spinner");
const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");

let currentGraph = null;

fileInput.addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) {
    fileNameEl.textContent = "No file chosen";
    return;
  }
  fileNameEl.textContent = f.name;
  // read file immediately into memory
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      currentGraph = JSON.parse(ev.target.result);
      resultText.textContent = "File loaded: " + f.name;
      clearCanvas();
    } catch (err) {
      currentGraph = null;
      resultText.textContent = "Invalid JSON file";
    }
  };
  reader.readAsText(f);
});

resetBtn.addEventListener("click", () => {
  fileInput.value = "";
  fileNameEl.textContent = "No file chosen";
  resultText.textContent = "Upload a file and click Calculate";
  currentGraph = null;
  clearCanvas();
});

calcBtn.addEventListener("click", async () => {
  if (!currentGraph) {
    resultText.textContent = "Please upload a valid graph.json first";
    return;
  }

  // show spinner + disable button
  spinner.style.display = "inline-block";
  calcBtn.disabled = true;
  calcBtn.style.opacity = 0.7;

  try {
    const res = await fetch("http://127.0.0.1:5000/mst", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentGraph)
    });

    if (!res.ok) throw new Error("Server error: " + res.status);

    const data = await res.json();

    // Show ONLY Total Cost in result badge
    resultText.textContent = "Total Cost: " + data.total_cost;

    // Draw MST
    drawGraph(currentGraph.nodes, data.mst);
  } catch (err) {
    console.error(err);
    resultText.textContent = "Error: " + (err.message || "failed to calculate MST");
  } finally {
    spinner.style.display = "none";
    calcBtn.disabled = false;
    calcBtn.style.opacity = 1;
  }
});

/* ---------- Canvas drawing ---------- */

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // small placeholder
  ctx.fillStyle = "#f6fbff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGraph(nodes, mstEdges) {
  clearCanvas();

  if (!nodes || nodes.length === 0) return;

  // compute positions on circle
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
//   const radius = Math.min(W, H) * 0.33;
const radius = Math.min(W, H) * 0.15;  // nodes ko zyada space


  const positions = {};
  const angleStep = (Math.PI * 2) / nodes.length;

  nodes.forEach((n, i) => {
    const angle = -Math.PI / 2 + i * angleStep;
    positions[n] = {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle)
    };
  });

  // draw background grid subtle
  ctx.save();
  ctx.globalAlpha = 0.06;
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.strokeStyle = "#0b3d91";
    ctx.stroke();
  }
  ctx.restore();

  // draw MST edges (highlighted)
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#1e6fdb";
  mstEdges.forEach(e => {
    const a = positions[e.u];
    const b = positions[e.v];
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  });

  // draw nodes
  nodes.forEach(n => {
    const p = positions[n];
    // outer ring
    ctx.beginPath();
    ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#6fb3ff";
    ctx.stroke();

    // inner dot
    ctx.beginPath();
    ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#0b3d91";
    ctx.fill();

    // node label
    ctx.font = "14px Inter, system-ui, Arial";
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(n), p.x, p.y - 36);
  });
}

/* initialize canvas */
(function init(){
  // set device pixel ratio scaling for crispness
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
  ctx.scale(ratio, ratio);
  clearCanvas();
})();







//how to run this project 
//cd backend
//python app.py

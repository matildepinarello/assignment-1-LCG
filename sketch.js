let table;
let validRows = [];

let mean0, std1, mode2, median3, mean4, std4;
let canvas2D;

function preload() {
  // Carica il dataset
  table = loadTable('dataset.csv', 'csv', 'header');
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  // Canvas 2D separato per testo e grafico
  canvas2D = createGraphics(windowWidth, windowHeight);
  canvas2D.textSize(24);
  canvas2D.textAlign(CENTER, TOP);
  canvas2D.fill(0);

  // Filtra righe valide secondo le regole
  for (let r = 0; r < table.getRowCount(); r++) {
    let row = [
      Number(table.getString(r, 'column0')),
      Number(table.getString(r, 'column1')),
      Number(table.getString(r, 'column2')),
      Number(table.getString(r, 'column3')),
      Number(table.getString(r, 'column4'))
    ];

    if (row[4] % 7 === 0 && Number.isInteger(row[1]) && row[1] >= 10 && row[1] < 50) {
      validRows.push(row);
    }
  }

  if (validRows.length > 0) {
    // Estrai colonne
    let col0 = validRows.map(r => r[0]);
    let col1 = validRows.map(r => r[1]);
    let col2 = validRows.map(r => r[2]);
    let col3 = validRows.map(r => r[3]);
    let col4 = validRows.map(r => r[4]);

    // Statistiche
    mean0 = mean(col0);
    std1 = standardDeviation(col1);
    mode2 = mode(col2); // ora restituisce array
    median3 = median(col3);
    mean4 = mean(col4);
    std4 = standardDeviation(col4);

    // Disegna testo e grafico nel canvas 2D
    draw2DCanvas();
  } else {
    canvas2D.background(240, 0);
    canvas2D.text("Nessuna riga valida trovata nel dataset.", width/2, 40);
  }
}

function draw() {
  background(240);

  // ellissoide 3D interattivo colonna 1
  if (validRows.length > 0) {
    let radius = standardDeviation(validRows.map(r => r[1]));

    push(); 
    translate(400, 0, 0); 
    rotateX(map(mouseY, 0, height, -PI, PI));
    rotateY(map(mouseX, 0, width, -PI, PI));

    ambientLight(300);
    directionalLight(200, 200, 200, 0.5, 0.5, -1);
    noStroke();
    fill(70, mouseX + 150, 10, 50);
    scale(8, 8, 3);
    sphere(radius);
    pop();
  }

  // disegna canvas2D sopra WebGL
  push();
  resetMatrix();
  translate(-width/2, -height/2, 0);
  image(canvas2D, 0, 0);
  pop();
}

// funzioni statistiche
function mean(arr) {
  return arr.reduce((a,b) => a+b, 0) / arr.length;
}

function standardDeviation(arr) {
  let m = mean(arr);
  let variance = arr.reduce((sum,x) => sum + (x - m) ** 2, 0) / arr.length;
  return Math.sqrt(variance);
}

// 🔹 Calcola tutte le mode (può restituire più valori)
function mode(arr) {
  let counts = {};
  arr.forEach(x => counts[x] = (counts[x] || 0) + 1);
  let maxCount = Math.max(...Object.values(counts));
  return Object.keys(counts)
    .filter(k => counts[k] === maxCount)
    .map(Number);
}

function median(arr) {
  arr.sort((a,b) => a-b);
  let mid = floor(arr.length / 2);
  if (arr.length % 2 === 0) {
    return (arr[mid-1] + arr[mid]) / 2;
  } else {
    return arr[mid];
  }
}

/// 🔹 Disegna testo e grafico della colonna 2 + sinusoidale
function draw2DCanvas() {
  canvas2D.background(240, 0); // trasparente

  // Testo informativo
  canvas2D.fill(0);
  canvas2D.textSize(28);
  canvas2D.text(`Mean of column 0: ${mean0.toFixed(2)}`, width/2, 50);

  canvas2D.fill(255, 165, 0);
  canvas2D.textSize(36);
  canvas2D.text(`Median of column 3: ${median3}`, width/2, 100);

  canvas2D.textSize(24);

  // 🔹 Grafico frequenze valori colonna2
  let counts = {};
  validRows.forEach(r => {
    let val = r[2];
    counts[val] = (counts[val] || 0) + 1;
  });

  let maxCount = Math.max(...Object.values(counts));
  mode2 = Object.keys(counts)
    .filter(k => counts[k] === maxCount)
    .map(Number); // array delle mode

  let keys = Object.keys(counts).map(Number).sort((a, b) => a - b);
  let barWidth = (width - 100) / keys.length;
  let graphHeight = 220;

  for (let i = 0; i < keys.length; i++) {
    let x = 50 + i * barWidth;
    let y = height - 50;
    let h = map(counts[keys[i]], 0, maxCount, 0, graphHeight);

    // Colore: rosso per tutte le mode
    if (mode2.includes(keys[i])) {
      canvas2D.fill(255, 0, 0, 180);
    } else {
      canvas2D.fill(50, 100, 250, 180);
    }

    canvas2D.noStroke();
    canvas2D.rect(x, y - h, barWidth * 0.9, h);

    // Valore sotto la barra
    canvas2D.fill(0);
    canvas2D.textSize(14);
    canvas2D.text(keys[i], x + barWidth*0.4, y + 5);
  }

  // Asse Y
  canvas2D.stroke(0);
  canvas2D.line(50, height - 50 - graphHeight, 50, height - 50);

  // 🔹 Disegna sinusoidale
  drawSinusoid();
}

// funzione separata per la sinusoidale 
function drawSinusoid() {
  let xMargin = 95;
  let yMargin = height -450;
  let graphWidth = width - 6 * xMargin;
  let graphHeight = 100; 

  let maxVal = 57.47;
  let minVal = -9.19;

  canvas2D.stroke(255, 0, 0);
  canvas2D.strokeWeight(3);
  canvas2D.noFill();
  canvas2D.beginShape();
  for (let x = 0; x <= graphWidth; x++) {
    let angle = map(x, 0, graphWidth, 0, TWO_PI); 
    let yVal = sin(angle) * ((maxVal - minVal) / 2) + (maxVal + minVal) / 2;
    let y = map(yVal, minVal, maxVal, yMargin + graphHeight, yMargin);
    canvas2D.vertex(x + xMargin, y);
  }
  canvas2D.endShape();

  // Etichette asse Y onda
  canvas2D.fill(0);
  canvas2D.noStroke();
  canvas2D.textSize(14);
  canvas2D.text(`${maxVal}`, xMargin - 30, yMargin);
  canvas2D.text(`${minVal}`, xMargin - 30, yMargin + graphHeight);
  canvas2D.text("0", xMargin - 20, yMargin + graphHeight/2);
}
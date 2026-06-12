const circle = document.getElementById("novaCircle");
const statusText = document.getElementById("status");
const userText = document.getElementById("userText");
const novaText = document.getElementById("novaText");

const glitchTransition = document.getElementById("glitchTransition");
const matrixCanvas = document.getElementById("matrixCanvas");
const matrixCtx = matrixCanvas ? matrixCanvas.getContext("2d") : null;
const wakeHUD = document.getElementById("wakeHUD");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition;
let waitingForCommand = false;
let isSpeaking = false;
let isRecognitionRunning = false;
let conversationMode = false;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isRecognitionRunning = true;
    statusText.textContent = "Say Nova to activate";
    circle.classList.add("listening");
  };

  recognition.onend = () => {
    isRecognitionRunning = false;
    circle.classList.remove("listening");

    setTimeout(() => {
      startListening();
    }, 700);
  };

  recognition.onerror = () => {
    isRecognitionRunning = false;
    circle.classList.remove("listening");

    setTimeout(() => {
      startListening();
    }, 1000);
  };

  recognition.onresult = async (event) => {
  const transcript = event.results[event.results.length - 1][0].transcript
    .toLowerCase()
    .trim();

  console.log("Heard:", transcript);

  if (isSpeaking) return;

  if (!conversationMode && !waitingForCommand && transcript.includes("nova")) {
    activateWakeMode();
    return;
  }

  if (conversationMode || waitingForCommand) {
    waitingForCommand = false;
    userText.textContent = transcript;

    if (isEndConversation(transcript)) {
      conversationMode = false;
      const endReply = "Understood sir. I will stand by until you call Nova again.";
      novaText.textContent = endReply;
      speak(endReply);
      return;
    }

    if (checkSpecialCommands(transcript)) {
      conversationMode = true;
      return;
    }

    statusText.textContent = "Thinking...";
    await sendToNova(transcript);
  }
};
function startListening() {
  if (!recognition || isRecognitionRunning || isSpeaking) return;

  try {
    recognition.start();
  } catch (error) {
    console.log("Recognition already running");
  }
}

function stopListening() {
  if (!recognition || !isRecognitionRunning) return;

  try {
    recognition.stop();
  } catch (error) {
    console.log("Recognition already stopped");
  }
}

function activateWakeMode() {
  waitingForCommand = true;

  statusText.textContent = "Command interface active";
  circle.classList.add("speaking");

  if (wakeHUD) {
    wakeHUD.classList.remove("active");
    void wakeHUD.offsetWidth;
    wakeHUD.classList.add("active");
  }

  const reply = document.body.classList.contains("underground")
    ? "Shadow interface active. Awaiting command."
    : "Yes sir. Command interface active.";

  novaText.textContent = reply;
  speak(reply);

  setTimeout(() => {
    if (waitingForCommand) {
      statusText.textContent = "Listening for command...";
    }
  }, 1800);
}

function checkSpecialCommands(command) {
  const lowerCommand = command.toLowerCase();

  if (lowerCommand.includes("nova underground")) {
    activateUndergroundMode();
    return true;
  }

  if (lowerCommand.includes("nova normal mode")) {
    deactivateUndergroundMode();
    return true;
  }

  return false;
}

async function sendToNova(message) {
  try {
    const response = await fetch("/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    const fullReply = `${data.reply} Is there anything else sir?`;

    novaText.textContent = fullReply;
    conversationMode = true;
    speak(fullReply);

  } catch (error) {
    statusText.textContent = "Connection error";
    novaText.textContent = "I could not reach the server.";
  }
}
function speak(text) {
  window.speechSynthesis.cancel();

  isSpeaking = true;
  stopListening();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 0.95;
  speech.pitch = 0.9;

  speech.onstart = () => {
    statusText.textContent = "NOVA is speaking...";
    circle.classList.remove("listening");
    circle.classList.add("speaking");
    document.body.classList.add("speaking");
  };

  speech.onend = () => {
    isSpeaking = false;
    circle.classList.remove("speaking");
    document.body.classList.remove("speaking");

    if (waitingForCommand || conversationMode) {
        statusText.textContent = "Listening for your next command...";
    } else {
        statusText.textContent = document.body.classList.contains("underground")
            ? "Underground mode active. Say Nova."
            : "Say Nova to activate";
    }

    setTimeout(() => {
        startListening();
    }, 500);
};

  speech.onerror = () => {
    isSpeaking = false;
    circle.classList.remove("speaking");
    statusText.textContent = "Say Nova to activate";
    document.body.classList.remove("speaking");

    setTimeout(() => {
      startListening();
    }, 500);
  };

  window.speechSynthesis.speak(speech);
}

window.addEventListener("load", () => {
  const bootText = document.getElementById("bootText");

  if (!bootText) {
    const intro = "Good day sir NOVA is online systems ready what are we building today";
    novaText.textContent = intro;
    speak(intro);
    return;
  }

  const lines = [
    "Loading neural interface...",
    "Calibrating voice systems...",
    "Activating command matrix...",
    "NOVA online."
  ];

  let i = 0;

  const bootSequence = setInterval(() => {
    bootText.textContent = lines[i];
    i++;

    if (i >= lines.length) {
      clearInterval(bootSequence);

      setTimeout(() => {
        const intro = "Good day sir NOVA is online all systems are active what are we creating today";
        novaText.textContent = intro;
        speak(intro);
      }, 1200);
    }
  }, 1000);
});

function activateUndergroundMode() {
  document.getElementById("modeText").textContent = "UNDERGROUND";
  statusText.textContent = "Activating underground mode...";
  circle.classList.remove("listening");
  circle.classList.remove("speaking");

  if (glitchTransition) {
    glitchTransition.style.display = "flex";
  }

  setTimeout(() => {
    document.body.classList.add("underground");

    if (matrixCanvas) {
      matrixCanvas.style.display = "block";
      startMatrixRain();
    }

    const intro = "Underground mode activated. NOVA has entered shadow interface.";
    novaText.textContent = intro;
    speak(intro);
  }, 900);

  setTimeout(() => {
    if (glitchTransition) {
      glitchTransition.style.display = "none";
    }
  }, 1800);
}

function deactivateUndergroundMode() {
  document.getElementById("modeText").textContent = "STANDARD";
  document.body.classList.remove("underground");

  if (matrixCanvas) {
    matrixCanvas.style.display = "none";
  }

  const intro = "Standard NOVA interface restored.";
  novaText.textContent = intro;
  speak(intro);
}

function startMatrixRain() {
  if (!matrixCanvas || !matrixCtx) return;

  matrixCanvas.width = window.innerWidth;
  matrixCanvas.height = window.innerHeight;

  const letters = "01NOVAUNDERGROUND";
  const fontSize = 16;
  const columns = Math.floor(matrixCanvas.width / fontSize);
  const drops = Array(columns).fill(1);

  function drawMatrix() {
    if (!document.body.classList.contains("underground")) return;

    matrixCtx.fillStyle = "rgba(0, 0, 0, 0.08)";
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);

    matrixCtx.fillStyle = "#22c55e";
    matrixCtx.font = fontSize + "px monospace";

    for (let i = 0; i < drops.length; i++) {
      const text = letters[Math.floor(Math.random() * letters.length)];
      matrixCtx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }

      drops[i]++;
    }

    requestAnimationFrame(drawMatrix);
  }

  drawMatrix();
}

function isEndConversation(command) {
  const text = command.toLowerCase().trim();

  return (
    text === "no" ||
    text.includes("no thank you") ||
    text.includes("that's all") ||
    text.includes("that is all") ||
    text.includes("stop") ||
    text.includes("exit") ||
    text.includes("goodbye nova")
  );
}
}

document.addEventListener("mousemove", (event) => {
  const pupils = document.querySelectorAll(".pupil");

  pupils.forEach((pupil) => {
    const rect = pupil.getBoundingClientRect();
    const eyeX = rect.left + rect.width / 2;
    const eyeY = rect.top + rect.height / 2;

    const angle = Math.atan2(event.clientY - eyeY, event.clientX - eyeX);

    const moveX = Math.cos(angle) * 8;
    const moveY = Math.sin(angle) * 6;

    pupil.style.transform = `translate(${moveX}px, ${moveY}px)`;
  });
});
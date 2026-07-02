let index = 0;
let score = 0;
let confidenceScore = 0;
let interviewActive = false;


let faceMesh, video, canvas, ctx;


window.resumeAnalyzed = false;


async function startInterview() {
    if (!window.resumeAnalyzed || !window.questions || window.questions.length === 0) {
        alert("⚠️ Pehle resume upload karo!");
        return;
    }

    index = 0;
    score = 0;
    confidenceScore = 0;
    interviewActive = true;

    document.getElementById("status").innerText = "🔴 LIVE";
    document.getElementById("status").style.color = "#ff6b6b";
    document.getElementById("result").innerText = "";
    document.getElementById("answerDisplay").innerText = "🎤 Listening...";

    await initFaceDetection(); 
    showQuestion();
    toggleVoice(true); 
}


async function initFaceDetection() {
    video = document.getElementById("video");
    canvas = document.getElementById("output_canvas");
    ctx = canvas.getContext("2d");

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        video.srcObject = stream;
    } catch (err) {
        alert("⚠️ Camera access error: " + err);
        return;
    }

    faceMesh = new FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
    });

    faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    faceMesh.onResults(onFaceResults);
    detectFacesLoop();
}


async function detectFacesLoop() {
    if (interviewActive && video.videoWidth > 0) {
        await faceMesh.send({ image: video });
    }
    requestAnimationFrame(detectFacesLoop);
}


function onFaceResults(results) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (results.multiFaceLandmarks) {
        for (const landmarks of results.multiFaceLandmarks) {
            drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, { color: "#00ff0080", lineWidth: 1 });

            const analysis = analyzeFaceEmotion(landmarks);
            updateEmotionFeedback(analysis.emotion);
            updateConfidenceScore(analysis.confidence);
            confidenceScore = Math.max(confidenceScore, analysis.confidence);
        }
    }
}


function analyzeFaceEmotion(landmarks) {
    const mouthLeft = landmarks[61], mouthRight = landmarks[291];
    const smileScore = Math.abs(mouthRight.x - mouthLeft.x);
    const leftEyeTop = landmarks[159].y, leftEyeBottom = landmarks[145].y;
    const eyeOpenness = leftEyeBottom - leftEyeTop;

    let emotion = "😐 Neutral", confidence = 50;
    if (smileScore > 0.08) { emotion = "😊 Confident"; confidence = 90; }
    else if (eyeOpenness < 0.025) { emotion = "😴 Distracted"; confidence = 30; }
    else if (eyeOpenness > 0.04) { emotion = "👀 Focused"; confidence = 75; }

    return { emotion, confidence };
}

function updateEmotionFeedback(emotion) { document.getElementById("emotionFeedback").innerText = emotion; }
function updateConfidenceScore(conf) { const bar = document.getElementById("confidenceScore"); bar.style.width = conf + "%"; bar.innerText = conf + "%"; }


function showQuestion() {
    if (index < window.questions.length) {
        const q = window.questions[index].question;
        document.getElementById("question").innerText = q;
        if (typeof speak === "function") speak(q);
    } else endInterview();
}


function nextQuestion() {
    if (!window.questions[index]) return;
    let answer = document.getElementById("answerDisplay").innerText.toLowerCase().trim();

    
    if (window.voiceActive && window.lastVoiceAnswer) answer = window.lastVoiceAnswer.toLowerCase().trim();

    if (!answer || answer === "🎤 listening...") { alert("⚠️ First gave me answer!"); return; }

    let match = 0;
    window.questions[index].keywords.forEach(k => { if (answer.includes(k)) match++; });
    let answerScore = match > 0 ? 1 : 0;
    let faceBonus = Math.floor(confidenceScore / 25);

    score += answerScore + faceBonus;
    window.lastVoiceAnswer = "";
    index++;
    showQuestion();
}


function endInterview() {
    interviewActive = false;
    let maxScore = window.questions.length * 2;
    let percentage = Math.round((score / maxScore) * 100);
    let feedback = percentage >= 90 ? "🚀 Excellent! Hired!" : percentage >= 70 ? "👍 Good Job!" : percentage >= 50 ? "📈 Needs Improvement" : "💪 Practice More!";
    document.getElementById("question").innerText = "🎯 Interview Complete!";
    document.getElementById("result").innerHTML = `📊 Score: ${percentage}%<br>Answer Score: ${Math.floor(score/2)}/${window.questions.length}<br>Confidence: ${confidenceScore}%<br>${feedback}`;
    toggleVoice(false);
}


window.startInterview = startInterview;
window.nextQuestion = nextQuestion;
window.showQuestion = showQuestion;
window.showResult = (msg,type="success") => { const r=document.getElementById("result"); r.innerText=msg; r.className=type; }

console.log("🤖 main.js loaded ✅");
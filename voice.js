let voiceActive = false;
let recognition;
let lastVoiceAnswer = "";
let speechSynth = window.speechSynthesis;

function speak(text){
    let avatar = document.getElementById("avatar");
    speechSynth.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = text.includes("Python") || text.includes("JavaScript") ? "en-US" : "hi-IN";
    speech.rate = 0.9; speech.pitch=1.1; speech.volume=0.8;

    speech.onstart = ()=>{ avatar.classList.add("talk"); document.getElementById("status").innerText = "🗣️ Speaking..."; };
    speech.onend = ()=>{ avatar.classList.remove("talk"); if(window.interviewActive) document.getElementById("status").innerText="🔴 LIVE"; };
    speech.onerror = ()=>{ avatar.classList.remove("talk"); };

    speechSynth.speak(speech);
}

function initVoiceRecognition(){
    if(!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)){ console.log("😞 Speech recognition not supported"); return false; }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "hi-IN";

    recognition.onstart = ()=>{ voiceActive=true; document.getElementById("answerDisplay").innerHTML="🎤 Listening... बोलो!"; };
    recognition.onresult = (event)=>{
        let finalTranscript=""; let interimTranscript="";
        for(let i=event.resultIndex;i<event.results.length;i++){
            const transcript = event.results[i][0].transcript;
            if(event.results[i].isFinal) finalTranscript+=transcript;
            else interimTranscript+=transcript;
        }
        if(finalTranscript){ lastVoiceAnswer=finalTranscript; document.getElementById("answerDisplay").innerHTML=`✅ "${finalTranscript}"<br><small>Press Next Question</small>`; }
        else if(interimTranscript){ document.getElementById("answerDisplay").innerHTML=`⏳ "${interimTranscript}"`; }
    };

    recognition.onerror=(event)=>{ console.log("Voice error:",event.error); if(event.error==="no-speech") document.getElementById("answerDisplay").innerHTML="🔇 No speech detected"; };
    recognition.onend=()=>{ if(voiceActive) setTimeout(()=>recognition.start(),500); };
    return true;
}

function toggleVoice(forceOn=false){
    if(forceOn || !voiceActive){
        if(initVoiceRecognition()){ recognition.start(); document.getElementById("status").innerText="🎤 Voice ON"; }
        else showResult("😞 Voice recognition not supported","error");
    } else {
        voiceActive=false; if(recognition) recognition.stop();
        document.getElementById("answerDisplay").innerHTML="🔇 Voice OFF";
        document.getElementById("status").innerText="🔴 LIVE";
    }
}

window.toggleVoice = toggleVoice;
window.speak = speak;
window.voiceActive = voiceActive;
window.lastVoiceAnswer = lastVoiceAnswer;

document.addEventListener('keydown',(e)=>{
    if(e.key==='v'||e.key==='V'){ e.preventDefault(); toggleVoice(); }
    if(e.key==='n'||e.key==='N'){ e.preventDefault(); window.nextQuestion(); }
});
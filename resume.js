let extractedSkills = [];
window.resumeAnalyzed = false;

function loadResume() {
    const file = document.getElementById("resumeFile").files[0];
    if (!file) { alert("⚠️ File select karo pehle!"); return; }

    const reader = new FileReader();
    reader.onload = function(e){
        const text = e.target.result.toLowerCase();
        extractedSkills = extractSkills(text);
        window.questions = generateQuestions(extractedSkills);
        window.resumeAnalyzed = true;
        document.getElementById("question").innerText = `✅ Resume Ready! Skills: ${extractedSkills.join(", ")}`;
        alert(`✅ Success! ${window.questions.length} questions ready!\nSkills: ${extractedSkills.slice(0,3).join(", ")}`);
    };
    reader.readAsText(file);
}

function extractSkills(text){
    const skills = [];
    if(text.includes("python")) skills.push("Python");
    if(text.includes("java") || text.includes("javascript")) skills.push("JavaScript");
    if(text.includes("react")) skills.push("React");
    if(text.includes("ai") || text.includes("artificial")) skills.push("AI");
    if(text.includes("node")) skills.push("Node.js");
    if(text.includes("html") || text.includes("css")) skills.push("Web Development");
    if(skills.length === 0) skills.push("Python","Web Development");
    return skills.slice(0,4);
}

window.loadResume = loadResume;
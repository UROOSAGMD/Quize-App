 // Simple, clear, working quiz app logic.
// Put this file in same folder as index.html and style.css.

document.addEventListener("DOMContentLoaded", () => {
  // localStorage keys
  const LS = {
    USERS: "users",
    LOGGED: "loggedInUser",
    PAST: "pastAttempts",
    SELECTED: "quizSelected",
    CURRENT: "quizCurrent",
    START: "quizStart"
  };

  // 30 Pakistan General Knowledge questions
  const questions = [
    { q: "Pakistan gained independence in:", options: ["1947", "1948", "1950"], answer: 0 },
    { q: "First Prime Minister of Pakistan:", options: ["Liaquat Ali Khan", "Muhammad Ali Jinnah", "Ayub Khan"], answer: 0 },
    { q: "National language of Pakistan:", options: ["Urdu", "Punjabi", "Sindhi"], answer: 0 },
    { q: "Capital city of Pakistan:", options: ["Karachi", "Islamabad", "Lahore"], answer: 1 },
    { q: "National flower of Pakistan:", options: ["Rose", "Jasmine", "Sunflower"], answer: 1 },
    { q: "National sport of Pakistan:", options: ["Hockey", "Cricket", "Football"], answer: 0 },
    { q: "Currency of Pakistan:", options: ["Rupee", "Taka", "Dinar"], answer: 0 },
    { q: "National animal of Pakistan:", options: ["Markhor", "Lion", "Tiger"], answer: 0 },
    { q: "Pakistan’s first President:", options: ["Iskander Mirza", "Ayub Khan", "Yahya Khan"], answer: 0 },
    { q: "Largest province by area:", options: ["Punjab", "Sindh", "Balochistan"], answer: 2 },
    { q: "Smallest province by area:", options: ["Sindh", "Khyber Pakhtunkhwa", "Punjab"], answer: 1 },
    { q: "National poet of Pakistan:", options: ["Allama Iqbal", "Faiz Ahmed Faiz", "Ahmed Faraz"], answer: 0 },
    { q: "First woman Prime Minister of Pakistan:", options: ["Benazir Bhutto", "Fatima Jinnah", "Hina Rabbani Khar"], answer: 0 },
    { q: "Pakistan shares land borders with:", options: ["India, China, Afghanistan, Iran", "India, Nepal, China", "Iran, Iraq, Afghanistan"], answer: 0 },
    { q: "Longest river in Pakistan:", options: ["Indus River", "Jhelum River", "Chenab River"], answer: 0 },
    { q: "Pakistan became a nuclear power in:", options: ["1998", "1996", "2000"], answer: 0 },
    { q: "Founder of Pakistan:", options: ["Muhammad Ali Jinnah", "Liaquat Ali Khan", "Allama Iqbal"], answer: 0 },
    { q: "Highest peak in Pakistan:", options: ["K2", "Nanga Parbat", "Rakaposhi"], answer: 0 },
    { q: "First Chief Justice of Pakistan:", options: ["Sir Mian Abdul Rashid", "A.R. Cornelius", "Anwar-ul-Haq"], answer: 0 },
    { q: "National fruit of Pakistan:", options: ["Mango", "Apple", "Banana"], answer: 0 },
    { q: "Total number of provinces in Pakistan:", options: ["4", "5", "3"], answer: 0 },
    { q: "Lyricist of the national anthem:", options: ["Hafeez Jalandhari", "Allama Iqbal", "Faiz Ahmed Faiz"], answer: 0 },
    { q: "Which city is called the City of Lights?", options: ["Karachi", "Lahore", "Quetta"], answer: 0 },
    { q: "Largest city of Pakistan:", options: ["Karachi", "Lahore", "Islamabad"], answer: 0 },
    { q: "Sea to the south of Pakistan:", options: ["Arabian Sea", "Red Sea", "Caspian Sea"], answer: 0 },
    { q: "First Governor-General of Pakistan:", options: ["Muhammad Ali Jinnah", "Liaquat Ali Khan", "Ayub Khan"], answer: 0 },
    { q: "Desert located in Sindh:", options: ["Thar Desert", "Cholistan Desert", "Thal Desert"], answer: 0 },
    { q: "National dress of Pakistan:", options: ["Shalwar Kameez", "Kurta Pajama", "Sari"], answer: 0 },
    { q: "Current Constitution (in force) was adopted in:", options: ["1956", "1962", "1973"], answer: 2 },
    { q: "Khewra Salt Mine is associated with which district?", options: ["Jhelum", "Multan", "Karachi"], answer: 0 }
  ];

  // Elements
  const signup = document.getElementById("signup");
  const login = document.getElementById("login");
  const quizSection = document.getElementById("quizSection");
  const resultSection = document.getElementById("resultSection");

  const signupBtn = document.getElementById("signupBtn");
  const loginBtn = document.getElementById("loginBtn");
  const showLoginLink = document.getElementById("showLoginLink");
  const showSignupLink = document.getElementById("showSignupLink");

  const progressEl = document.getElementById("progress");
  const timerEl = document.getElementById("timer");
  const questionEl = document.getElementById("question");
  const optionsForm = document.getElementById("options");
  const nextBtn = document.getElementById("nextBtn");
  const finishBtn = document.getElementById("finishBtn");
  const quitBtn = document.getElementById("quitBtn");

  const viewPastResultsBtn = document.getElementById("viewPastResultsBtn");
  const retakeBtn = document.getElementById("retakeBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const scoreEl = document.getElementById("score");
  const percentageEl = document.getElementById("percentage");
  const pastResultsEl = document.getElementById("pastResults");

  // State
  let current = 0;
  let selected = new Array(questions.length).fill(null);
  let timerInterval = null;
  const DURATION = 30 * 60; // 30 minutes in seconds

  // Helpers
  function show(section) {
    [signup, login, quizSection, resultSection].forEach(s => s.classList.add("hidden"));
    section.classList.remove("hidden");
  }
  function pad2(n){ return n < 10 ? "0"+n : String(n); }
  function saveProgress() {
    localStorage.setItem(LS.SELECTED, JSON.stringify(selected));
    localStorage.setItem(LS.CURRENT, String(current));
  }
  function clearProgress() {
    localStorage.removeItem(LS.SELECTED);
    localStorage.removeItem(LS.CURRENT);
    localStorage.removeItem(LS.START);
  }

  // Initialize UI
  const users = JSON.parse(localStorage.getItem(LS.USERS) || "[]");
  const logged = localStorage.getItem(LS.LOGGED);
  if (!users.length) {
    show(signup);
  } else if (!logged) {
    show(login);
  } else {
    // if logged in (rare if user refreshed), go to login to force start
    show(login);
  }

  // Signup
  signupBtn.addEventListener("click", () => {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    if (!name || !email || !password) { alert("Please fill all fields."); return; }
    const existing = JSON.parse(localStorage.getItem(LS.USERS) || "[]");
    if (existing.find(u => u.email === email)) { alert("Email already registered. Please login."); show(login); return; }
    existing.push({ name, email, password });
    localStorage.setItem(LS.USERS, JSON.stringify(existing));
    alert("Signup successful. Now login.");
    document.getElementById("loginEmail").value = email;
    show(login);
  });

  // Show login/signup links
  showLoginLink?.addEventListener("click", (e) => { e.preventDefault(); show(login); });
  showSignupLink?.addEventListener("click", (e) => { e.preventDefault(); show(signup); });

  // Login
  loginBtn.addEventListener("click", () => {
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const all = JSON.parse(localStorage.getItem(LS.USERS) || "[]");
    const user = all.find(u => u.email === email && u.password === password);
    if (!user) { alert("Invalid credentials."); return; }
    localStorage.setItem(LS.LOGGED, email);
    // start quiz right away
    startQuiz();
  });

  // Start quiz
  function startQuiz(){
    current = 0;
    selected = new Array(questions.length).fill(null);
    localStorage.setItem(LS.START, String(Date.now()));
    saveProgress();
    renderQuestion();
    startTimer();
    show(quizSection);
  }

  // Render question
  function renderQuestion(){
    if (current >= questions.length) { finishQuiz(); return; }
    const q = questions[current];
    progressEl.textContent = `Question ${current + 1} / ${questions.length}`;
    questionEl.textContent = q.q;
    optionsForm.innerHTML = "";
    q.options.forEach((opt, i) => {
      const id = `q-${current}-opt-${i}`;
      const label = document.createElement("label");
      label.className = "option";
      label.htmlFor = id;

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "option";
      radio.id = id;
      radio.value = String(i);
      if (selected[current] === i) radio.checked = true;

      const span = document.createElement("span");
      span.textContent = opt;

      label.appendChild(radio);
      label.appendChild(span);
      optionsForm.appendChild(label);
    });

    // buttons
    nextBtn.disabled = true;
    nextBtn.classList.toggle("hidden", current === questions.length - 1);
    finishBtn.classList.toggle("hidden", current !== questions.length - 1);
  }

  // Option change -> enable next
  optionsForm.addEventListener("change", () => {
    const checked = optionsForm.querySelector('input[name="option"]:checked');
    nextBtn.disabled = !checked;
  });

  // Next
  nextBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const checked = optionsForm.querySelector('input[name="option"]:checked');
    if (!checked) { alert("Select an option."); return; }
    selected[current] = Number(checked.value);
    current++;
    saveProgress();
    renderQuestion();
  });

  // Finish
  finishBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const checked = optionsForm.querySelector('input[name="option"]:checked');
    if (checked) selected[current] = Number(checked.value);
    // calculate
    let score = 0;
    for (let i = 0; i < questions.length; i++){
      if (selected[i] === questions[i].answer) score++;
    }
    const percentage = ((score / questions.length) * 100).toFixed(2);
    scoreEl.textContent = `Total Correct: ${score} / ${questions.length}`;
    percentageEl.textContent = `Percentage: ${percentage}%`;

    // save past attempt
    const allUsers = JSON.parse(localStorage.getItem(LS.USERS) || "[]");
    const email = localStorage.getItem(LS.LOGGED) || "";
    const user = allUsers.find(u => u.email === email) || { name: "Guest" };
    const past = JSON.parse(localStorage.getItem(LS.PAST) || "[]");
    past.push({ name: user.name, email, score, percentage, date: new Date().toLocaleString() });
    localStorage.setItem(LS.PAST, JSON.stringify(past));

    // cleanup and show result
    clearInterval(timerInterval);
    clearProgress();
    show(resultSection);
  });

  // Quit (partial)
  quitBtn?.addEventListener("click", () => {
    // compute partial score
    let score = 0;
    for (let i = 0; i < questions.length; i++){
      if (selected[i] === questions[i].answer) score++;
    }
    const percentage = ((score / questions.length) * 100).toFixed(2);
    scoreEl.textContent = `Total Correct (so far): ${score} / ${questions.length}`;
    percentageEl.textContent = `Percentage (so far): ${percentage}%`;

    const allUsers = JSON.parse(localStorage.getItem(LS.USERS) || "[]");
    const email = localStorage.getItem(LS.LOGGED) || "";
    const user = allUsers.find(u => u.email === email) || { name: "Guest" };
    const past = JSON.parse(localStorage.getItem(LS.PAST) || "[]");
    past.push({ name: user.name, email, score, percentage, date: new Date().toLocaleString(), partial: true });
    localStorage.setItem(LS.PAST, JSON.stringify(past));

    clearInterval(timerInterval);
    clearProgress();
    show(resultSection);
  });

  // Timer (persists across refresh)
  function startTimer(){
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const start = Number(localStorage.getItem(LS.START) || Date.now());
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const remaining = Math.max(0, DURATION - elapsed);
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      timerEl.textContent = `Time Left: ${m}:${pad2(s)}`;
      if (remaining <= 0){
        // finish automatically
        finishBtn.click();
      }
    }, 1000);
  }

  // View past attempts
  viewPastResultsBtn.addEventListener("click", () => {
    const list = JSON.parse(localStorage.getItem(LS.PAST) || "[]");
    if (!list.length) { pastResultsEl.innerHTML = "<p class='muted'>No past attempts yet.</p>"; return; }
    let html = "<ul>";
    for (const r of list.slice().reverse()) {
      html += `<li><strong>${r.name}</strong> — ${r.score}/${questions.length} (${r.percentage}%) — <span class="muted">${r.date}${r.partial ? " (partial)" : ""}</span></li>`;
    }
    html += "</ul>";
    pastResultsEl.innerHTML = html;
  });

  // Retake (start fresh)
  retakeBtn.addEventListener("click", () => {
    startQuiz();
  });

  // Logout
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(LS.LOGGED);
    clearInterval(timerInterval);
    clearProgress();
    show(login);
  });
});

let allQuestions = [];
let unusedQuestions = [];

let currentQuestions = [];
let currentIndex = 0;

let score = 0;

let timer;
let timeLeft = 60;

const fileInput =
document.getElementById("fileInput");

const quizBox =
document.getElementById("quizBox");

const questionEl =
document.getElementById("question");

const answerBtns =
document.querySelectorAll(".answerBtn");

const timerEl =
document.getElementById("timer");

const progressEl =
document.getElementById("progress");

fileInput.addEventListener(
"change",
async function(e){

  const file =
  e.target.files[0];

  if(!file) return;

  const start =
  confirm("Test boshlansinmi?");

  if(!start) return;

  const arrayBuffer =
  await file.arrayBuffer();

  const result =
  await mammoth.extractRawText({
    arrayBuffer
  });

  const text = result.value;

  parseQuestions(text);

  unusedQuestions =
  [...allQuestions];

  startNew50();

});

function parseQuestions(text){

  allQuestions = [];

  let lines = text
    .split("\n")
    .map(x => x.trim())
    .filter(x => x !== "");

  let i = 0;

  while(i < lines.length){

    // savol
    let question = lines[i];

    if(!question.includes("?")){
      i++;
      continue;
    }

    i++;

    let variants = [];

    // 4 ta variantni olish (A/B/C/D MUHIM EMAS)
    while(i < lines.length && variants.length < 4){

      let line = lines[i];

      // keyingi savol boshlangan bo‘lsa chiqamiz
      if(line.includes("?")) break;

      // A) B) C) D) ni olib tashlaymiz
      line = line.replace(/^[A-D][\)\.\:\-]?\s*/i, "");

      // bo‘sh bo‘lmaganini olamiz
      if(line.length > 0){
        variants.push(line);
      }

      i++;

    }

    // agar 4 ta variant topilmasa skip
    if(variants.length < 4){
      continue;
    }

    // ⚠️ TO‘G‘RI JAVOB:
    // WORDdagi 1-variant doim correct deb olinadi
    let correct = variants[0];

    // random shuffle
    let shuffled = [...variants]
      .sort(() => Math.random() - 0.5);

    allQuestions.push({
      question,
      a: shuffled[0],
      b: shuffled[1],
      c: shuffled[2],
      d: shuffled[3],
      correct
    });

  }

  console.log("QUESTIONS:", allQuestions);

}
function startNew50(){

  if(unusedQuestions.length <= 0){

    alert("Barcha savollar tugadi");

    location.reload();

    return;

  }

  score = 0;

  currentIndex = 0;

  currentQuestions = [];

  let count =
  Math.min(50,
  unusedQuestions.length);

  for(let i=0;i<count;i++){

    let randomIndex =
    Math.floor(
      Math.random() *
      unusedQuestions.length
    );

    currentQuestions.push(
      unusedQuestions[randomIndex]
    );

    unusedQuestions.splice(
      randomIndex,
      1
    );

  }

  fileInput.style.display =
  "none";

  quizBox.style.display =
  "block";

  showQuestion();

}

function showQuestion(){

  clearInterval(timer);

  timeLeft = 60;

  timerEl.innerText =
  timeLeft;

  timer = setInterval(()=>{

    timeLeft--;

    timerEl.innerText =
    timeLeft;

    if(timeLeft <= 0){

      nextQuestion();

    }

  },1000);

  const q =
  currentQuestions[currentIndex];

  questionEl.innerText =
  q.question;

  answerBtns[0].innerText =
q.a.replace(/^A[\)\.\-:]?\s*/i,"");

answerBtns[1].innerText =
q.b.replace(/^B[\)\.\-:]?\s*/i,"");

answerBtns[2].innerText =
q.c.replace(/^C[\)\.\-:]?\s*/i,"");

answerBtns[3].innerText =
q.d.replace(/^D[\)\.\-:]?\s*/i,"");

  answerBtns.forEach(btn=>{

    btn.style.background =
    "#222";

    btn.onclick = ()=>{

      if(
        btn.innerText.trim() ===
        q.correct.trim()
      ){

        score++;

        btn.style.background =
        "lime";

      }else{

        btn.style.background =
        "red";

      }

      setTimeout(()=>{

        nextQuestion();

      },500);

    }

  });

  progressEl.innerText =
  `${currentIndex+1} / ${currentQuestions.length}`;

}

function nextQuestion(){

  clearInterval(timer);

  currentIndex++;

  if(
    currentIndex >=
    currentQuestions.length
  ){

    let again = confirm(

`50 ta tugadi

To'g'ri: ${score}
Noto'g'ri:
${currentQuestions.length-score}

Yana davom etsinmi?`

    );

    if(again){

      startNew50();

    }else{

      location.reload();

    }

    return;

  }

  showQuestion();

}
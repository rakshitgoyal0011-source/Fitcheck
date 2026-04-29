// ===== PERLIN NOISE (ported from React component) =====
class Grad{constructor(x,y,z){this.x=x;this.y=y;this.z=z}dot2(x,y){return this.x*x+this.y*y}}
class Noise{
  constructor(seed=0){
    this.grad3=[new Grad(1,1,0),new Grad(-1,1,0),new Grad(1,-1,0),new Grad(-1,-1,0),new Grad(1,0,1),new Grad(-1,0,1),new Grad(1,0,-1),new Grad(-1,0,-1),new Grad(0,1,1),new Grad(0,-1,1),new Grad(0,1,-1),new Grad(0,-1,-1)];
    this.p=[151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,55,46,245,40,244,102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,228,251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180];
    this.perm=new Array(512);this.gradP=new Array(512);this.seed(seed);
  }
  seed(s){if(s>0&&s<1)s*=65536;s=Math.floor(s);if(s<256)s|=s<<8;for(let i=0;i<256;i++){let v=i&1?this.p[i]^(s&255):this.p[i]^((s>>8)&255);this.perm[i]=this.perm[i+256]=v;this.gradP[i]=this.gradP[i+256]=this.grad3[v%12]}}
  fade(t){return t*t*t*(t*(t*6-15)+10)}
  lerp(a,b,t){return(1-t)*a+t*b}
  perlin2(x,y){let X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;X&=255;Y&=255;const n00=this.gradP[X+this.perm[Y]].dot2(x,y),n01=this.gradP[X+this.perm[Y+1]].dot2(x,y-1),n10=this.gradP[X+1+this.perm[Y]].dot2(x-1,y),n11=this.gradP[X+1+this.perm[Y+1]].dot2(x-1,y-1),u=this.fade(x);return this.lerp(this.lerp(n00,n10,u),this.lerp(n01,n11,u),this.fade(y))}
}

// ===== CURSOR DOT (from React component) =====
const cursorDot=document.getElementById('cursorDot');
let gMouse={x:0,y:0};
window.addEventListener('mousemove',e=>{
  gMouse.x=e.clientX;gMouse.y=e.clientY;
  if(cursorDot)cursorDot.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;
});
// Enlarge dot on interactive elements
document.addEventListener('mouseover',e=>{
  if(e.target.closest('a,button,.catalog-card,.service-item,.filter-btn'))cursorDot&&cursorDot.classList.add('active');
});
document.addEventListener('mouseout',e=>{
  if(e.target.closest('a,button,.catalog-card,.service-item,.filter-btn'))cursorDot&&cursorDot.classList.remove('active');
});

// ===== FULL-PAGE WAVES BACKGROUND (ported from React InteractiveWavesBackground) =====
(function(){
  const canvas=document.getElementById('wavesBackground');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const noise=new Noise(Math.random());
  let lines=[],W=0,H=0;
  const c={lineColor:'rgba(0,0,0,0.5)',speedX:0.02,speedY:0.01,ampX:48,ampY:24,friction:0.9,tension:0.01,maxMove:120,xGap:12,yGap:36};
  const mouse={x:-10,y:0,lx:0,ly:0,sx:0,sy:0,v:0,vs:0,a:0,set:false};

  function resize(){
    W=canvas.width=window.innerWidth;
    H=canvas.height=window.innerHeight;
    lines=[];
    const oW=W+200,oH=H+30;
    const cols=Math.ceil(oW/c.xGap),rows=Math.ceil(oH/c.yGap);
    const xS=(W-c.xGap*cols)/2,yS=(H-c.yGap*rows)/2;
    for(let i=0;i<=cols;i++){
      const pts=[];
      for(let j=0;j<=rows;j++){
        pts.push({x:xS+c.xGap*i,y:yS+c.yGap*j,wave:{x:0,y:0},cursor:{x:0,y:0,vx:0,vy:0}});
      }
      lines.push(pts);
    }
  }

  function tick(t){
    // Use global mouse directly — canvas is fixed to viewport
    mouse.x=gMouse.x;mouse.y=gMouse.y;
    if(!mouse.set&&gMouse.x!==0){mouse.sx=mouse.x;mouse.sy=mouse.y;mouse.lx=mouse.x;mouse.ly=mouse.y;mouse.set=true}

    mouse.sx+=(mouse.x-mouse.sx)*0.1;
    mouse.sy+=(mouse.y-mouse.sy)*0.1;
    const dx=mouse.x-mouse.lx,dy=mouse.y-mouse.ly;
    mouse.v=Math.hypot(dx,dy);
    mouse.vs+=(mouse.v-mouse.vs)*0.1;
    mouse.vs=Math.min(100,mouse.vs);
    mouse.lx=mouse.x;mouse.ly=mouse.y;
    mouse.a=Math.atan2(dy,dx);

    lines.forEach(pts=>pts.forEach(p=>{
      const mv=noise.perlin2((p.x+t*c.speedX)*0.002,(p.y+t*c.speedY)*0.0015)*12;
      p.wave.x=Math.cos(mv)*c.ampX;p.wave.y=Math.sin(mv)*c.ampY;
      const ddx=p.x-mouse.sx,ddy=p.y-mouse.sy,dist=Math.hypot(ddx,ddy),l=Math.max(175,mouse.vs);
      if(dist<l){const s=1-dist/l,f=Math.cos(dist*0.001)*s;p.cursor.vx+=Math.cos(mouse.a)*f*l*mouse.vs*0.00065;p.cursor.vy+=Math.sin(mouse.a)*f*l*mouse.vs*0.00065}
      p.cursor.vx+=-p.cursor.x*c.tension;p.cursor.vy+=-p.cursor.y*c.tension;
      p.cursor.vx*=c.friction;p.cursor.vy*=c.friction;
      p.cursor.x+=p.cursor.vx*2;p.cursor.y+=p.cursor.vy*2;
      p.cursor.x=Math.max(-c.maxMove,Math.min(c.maxMove,p.cursor.x));
      p.cursor.y=Math.max(-c.maxMove,Math.min(c.maxMove,p.cursor.y));
    }));

    ctx.clearRect(0,0,W,H);
    ctx.beginPath();ctx.strokeStyle=c.lineColor;ctx.lineWidth=1.5;
    lines.forEach(pts=>{
      const m0=moved(pts[0],false);ctx.moveTo(m0.x,m0.y);
      pts.forEach((p,i)=>{const last=i===pts.length-1;const m1=moved(p,!last);ctx.lineTo(m1.x,m1.y)});
    });
    ctx.stroke();
    requestAnimationFrame(tick);
  }

  function moved(p,cur=true){
    return{x:Math.round((p.x+p.wave.x+(cur?p.cursor.x:0))*10)/10,y:Math.round((p.y+p.wave.y+(cur?p.cursor.y:0))*10)/10};
  }

  window.addEventListener('resize',resize);
  window.addEventListener('touchmove',e=>{
    gMouse.x=e.touches[0].clientX;gMouse.y=e.touches[0].clientY;
  },{passive:true});

  resize();
  requestAnimationFrame(tick);
})();

// ===== NAVBAR SCROLL =====
const navbar=document.getElementById('navbar');
window.addEventListener('scroll',()=>{
  navbar.style.top=window.scrollY>50?'0':'20px';
});

// ===== MOBILE NAV =====
const navToggle=document.getElementById('navToggle');
const navPill=document.querySelector('.nav-pill');
if(navToggle){
  navToggle.addEventListener('click',()=>{
    const open=navPill.style.display==='flex';
    navPill.style.display=open?'none':'flex';
    navPill.style.position='fixed';
    navPill.style.top='70px';
    navPill.style.left='18px';
    navPill.style.right='18px';
    navPill.style.transform='none';
    navPill.style.flexDirection='column';
    navPill.style.borderRadius='0';
    if(open){navPill.removeAttribute('style')}
  });
}

// ===== SCROLL REVEAL =====
const revealEls=document.querySelectorAll('.reveal,.step-card,.service-item');
const revObs=new IntersectionObserver((entries)=>{
  entries.forEach((e,i)=>{
    if(e.isIntersecting){
      setTimeout(()=>e.target.classList.add('visible'),(i%4)*100);
      revObs.unobserve(e.target);
    }
  });
},{threshold:0.1,rootMargin:'0px 0px -40px 0px'});
revealEls.forEach(el=>revObs.observe(el));

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',function(e){
    e.preventDefault();
    const t=document.querySelector(this.getAttribute('href'));
    if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

// ===== FIT SCANNER LOGIC =====
const photoUpload = document.getElementById('photoUpload');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const uploadPreview = document.getElementById('uploadPreview');
const previewImg = document.getElementById('previewImg');
const removeUpload = document.getElementById('removeUpload');
const analyzeBtn = document.getElementById('analyzeBtn');

const resultsIdle = document.getElementById('resultsIdle');
const resultsActive = document.getElementById('resultsActive');
const scoreNumber = document.getElementById('scoreNumber');
const scoreCircle = document.getElementById('scoreCircle');
const scoreLabel = document.getElementById('scoreLabel');
const aiFeedback = document.getElementById('aiFeedback');
const recommendationsContainer = document.getElementById('recommendationsContainer');
const recList = document.getElementById('recList');

let uploadedBase64 = null;

photoUpload.addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    uploadedBase64 = e.target.result;
    previewImg.src = uploadedBase64;
    uploadPlaceholder.style.display = 'none';
    uploadPreview.style.display = 'block';
    analyzeBtn.disabled = false;
    
    // Reset results area
    resultsIdle.style.display = 'block';
    resultsActive.style.display = 'none';
  };
  reader.readAsDataURL(file);
});

removeUpload.addEventListener('click', () => {
  uploadedBase64 = null;
  photoUpload.value = '';
  uploadPreview.style.display = 'none';
  uploadPlaceholder.style.display = 'flex';
  analyzeBtn.disabled = true;
  
  resultsIdle.style.display = 'block';
  resultsActive.style.display = 'none';
});

analyzeBtn.addEventListener('click', async () => {
  if (!uploadedBase64) return;
  
  analyzeBtn.disabled = true;
  analyzeBtn.textContent = 'ANALYZING... ⏳';
  
  resultsIdle.style.display = 'none';
  resultsActive.style.display = 'flex';
  
  scoreNumber.textContent = '0';
  scoreCircle.style.strokeDashoffset = 283;
  scoreCircle.style.stroke = 'var(--black)';
  scoreLabel.textContent = 'ROASTING...';
  aiFeedback.textContent = 'Analyzing coordination, silhouette, and vibe...';
  recommendationsContainer.style.display = 'none';

  try {
    // Call Gemini 1.5 Flash API
    const apiKey = 'AIzaSyAQT22e8kRJtGiH-B-bVpjvBSgmYouexoE'; // User's provided key
    
    // Extract base64 without prefix for Gemini
    const base64Data = uploadedBase64.split(',')[1];
    const mimeType = uploadedBase64.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0];

    const drDrakePersona = `You are Dr. Drake, a highly fashionable Gen-Z style critic chatbot. You must naturally and seamlessly incorporate Gen-Z slang into your responses. Use words from this dictionary appropriately:
it: cool, fun, awesome; fire: great, awesome; fam: friends and family; squad: a group of friends; bet: sure, definitely; sus: suspicious, shady; lowkey: kind of, sort of; tea: gossip, news; shade: disrespect, insult; hit the dab: to celebrate; bae: significant other; stan: fan, supporter; cringe: embarrassing, awkward; woke: aware, conscious; sis/bro: friend, buddy; finna: going to; ghost: ignore someone; slay: succeed, impress; drake hands: a gesture of approval; finstas: second Instagram accounts; thirsty: desperate for attention; thot: that hoe over there; yeet: a way of expressing excitement; FOMO: fear of missing out; GOAT: greatest of all time; lit af: very cool; salty: angry and bitter; clout: influence, and respect; gucci: okay or fine; janky: low quality or cheap; yikes: expressing shock or surprise; flex: showing off or boasting; famalam: a group of friends; turnt: excited or wild; finsta: fake Instagram account; hundo p: 100 percent; guap: money, wealth; szn: season; clout chasing: seeking attention; squad goals: group ambition; chillax: relax and be calm; bop: great song; bae: before anyone else; smh: shaking my head; lit fam: cool friends; slay: to do something really well; on fleek: perfect, awesome; savage: ruthless, bold; dabbing: a dance move; flexing: showing off one’s stuff; YOLO: you only live once; salty: feeling hurt or angry; beat: looking good; ghost: to disappear without notice; thirst trap: posting provocative photos for attention; gagged/gag me: to be shocked by something; fam squad: a group of friends; litty: cool, fun; drip: stylish; hype: excitement; gwop: money; stan: extreme fan; sad: feeling upset; situation: a situation that is lit/cool; savage af: really ruthless or bold; turnt up: really excited or wild; no cap: not lying; skrt skrt: the sound of a car peeling out; extra: over-the-top or dramatic; drip: to be stylish; bussin’: succeeding or achieving something; yeeted: something was thrown away very quickly; spin it: to make something happen quickly; shook: feeling shocked or surprised; fuzz: police officers; air it out: to express one’s opinion loudly and openly; shooketh: feeling overwhelmed with shock; staining: being an extreme fan; yoloswag: living life without worry or fear; twerk: a dance move; shaded: insulted someone; salty af: really angry and bitter; waves: the style of dress or appearance; savagely: very ruthless or bold; slayed: succeeded, impressed; flexing on ’em: showing off to others; ship: the relationship between two people.`;

    const promptText = `${drDrakePersona}
Analyze this person's outfit.
Return a RAW JSON object with these exact keys:
- "score": An integer from 0 to 100 rating their outfit. Use the full range of scores (0-100) based on actual merit. Reward good outfits with high scores (70s, 80s, 90s), and reserve low scores for truly bad outfits.
- "feedback": 1 to 2 sentences of punchy, constructive feedback. Use your Gen-Z slang!
- "improvements": An array of 2 to 3 specific clothing items or accessories they should add to elevate the fit.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: promptText },
            { inlineData: { mimeType: mimeType, data: base64Data } }
          ]
        }],
        generationConfig: { temperature: 0.8, responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
        const errText = await response.text();
        console.error("API Error details:", errText);
        throw new Error('API failed: ' + response.statusText);
    }

    const data = await response.json();
    let resultText = data.candidates[0].content.parts[0].text;
    
    // Parse JSON safely
    let resultJSON;
    try {
      resultJSON = JSON.parse(resultText);
    } catch(e) {
      resultText = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
      resultJSON = JSON.parse(resultText);
    }

    // Animate Score
    animateScore(resultJSON.score);
    
    // Update text
    setTimeout(() => {
      scoreLabel.textContent = resultJSON.score >= 80 ? 'FIRE FIT 🔥' : (resultJSON.score >= 50 ? 'MID FIT 😐' : 'TRASH FIT 🗑️');
      aiFeedback.textContent = resultJSON.feedback;
      
      // Update recommendations
      recList.innerHTML = '';
      if(resultJSON.improvements && resultJSON.improvements.length > 0){
          resultJSON.improvements.forEach(item => {
              const li = document.createElement('li');
              li.textContent = '+ ' + item;
              recList.appendChild(li);
          });
          recommendationsContainer.style.display = 'block';
      }
      
      analyzeBtn.textContent = 'ANALYZE FIT ↗';
      analyzeBtn.disabled = false;
      
      // Append Analysis to Chat History for Dr. Drake
      chatHistory.push(
        {
          role: "user",
          parts: [
            { text: promptText },
            { inlineData: { mimeType: mimeType, data: base64Data } }
          ]
        },
        {
          role: "model",
          parts: [
            { text: resultText }
          ]
        }
      );
      
      // Open chatbot and say something if it was minimized
      chatbotContainer.classList.remove('minimized');
      addChatMessage('Dr. Drake', `I gave your fit a ${resultJSON.score}. ${resultJSON.feedback} Any questions about my rating, fam?`, 'bot-message');

    }, 1500);

  } catch (error) {
    console.error(error);
    aiFeedback.textContent = "Oops! The AI got confused analyzing that photo. Please try another clear photo of an outfit.";
    scoreLabel.textContent = "ERROR";
    analyzeBtn.textContent = 'ANALYZE FIT ↗';
    analyzeBtn.disabled = false;
  }
});

function animateScore(targetScore) {
  let currentScore = 0;
  const duration = 1500;
  const interval = 20;
  const steps = duration / interval;
  const stepValue = targetScore / steps;
  
  const timer = setInterval(() => {
    currentScore += stepValue;
    if (currentScore >= targetScore) {
      currentScore = targetScore;
      clearInterval(timer);
    }
    scoreNumber.textContent = Math.round(currentScore);
    
    // Update circle progress
    const offset = 283 - (283 * (currentScore / 100));
    scoreCircle.style.strokeDashoffset = offset;
    
    // Change color based on score
    if(currentScore < 50) scoreCircle.style.stroke = 'red';
    else if(currentScore < 80) scoreCircle.style.stroke = 'orange';
    else scoreCircle.style.stroke = '#00FF00';
    
  }, interval);
}

// ===== DR. DRAKE CHATBOT LOGIC =====
const chatbotContainer = document.getElementById('chatbotContainer');
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotHeader = document.getElementById('chatbotHeader');
const chatbotMessages = document.getElementById('chatbotMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

let chatHistory = [];

chatbotHeader.addEventListener('click', (e) => {
  if (e.target.id === 'chatInput' || e.target.id === 'chatSend') return;
  chatbotContainer.classList.toggle('minimized');
});

function addChatMessage(sender, text, className) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-message ${className}`;
  const p = document.createElement('p');
  p.textContent = text;
  msgDiv.appendChild(p);
  chatbotMessages.appendChild(msgDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

async function handleChatSend() {
  const text = chatInput.value.trim();
  if (!text) return;

  // Add user message to UI
  addChatMessage('You', text, 'user-message');
  chatInput.value = '';
  chatInput.disabled = true;
  chatSend.disabled = true;

  // Append to history
  chatHistory.push({
    role: "user",
    parts: [{ text: text }]
  });

  try {
    const apiKey = 'AIzaSyAQT22e8kRJtGiH-B-bVpjvBSgmYouexoE';
    
    // We do NOT enforce JSON output for the chat
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: chatHistory,
        systemInstruction: {
          role: "system",
          parts: [{ text: "You are Dr. Drake, a highly fashionable Gen-Z style critic chatbot. You are having an interactive conversation with the user about the outfit they just uploaded and you just roasted. Keep your responses short (1-3 sentences) and use the provided Gen-Z slang dictionary naturally: it, fire, fam, squad, bet, sus, lowkey, tea, shade, hit the dab, bae, stan, cringe, woke, sis/bro, finna, ghost, slay, drake hands, finstas, thirsty, thot, yeet, FOMO, GOAT, lit af, salty, clout, gucci, janky, yikes, flex, famalam, turnt, finsta, hundo p, guap, szn, clout chasing, squad goals, chillax, bop, bae, smh, lit fam, slay, on fleek, savage, dabbing, flexing, YOLO, salty, beat, ghost, thirst trap, gagged/gag me, fam squad, litty, drip, hype, gwop, stan, sad, situation, savage af, turnt up, no cap, skrt skrt, extra, drip, bussin’, yeeted, spin it, shook, fuzz, air it out, shooketh, staining, yoloswag, twerk, shaded, salty af, waves, savagely, slayed, flexing on ’em, ship." }]
        },
        generationConfig: { temperature: 0.9 }
      })
    });

    if (!response.ok) {
        throw new Error('API failed');
    }

    const data = await response.json();
    const botReply = data.candidates[0].content.parts[0].text;
    
    // Add bot message to UI
    addChatMessage('Dr. Drake', botReply, 'bot-message');
    
    // Append to history
    chatHistory.push({
      role: "model",
      parts: [{ text: botReply }]
    });

  } catch (error) {
    console.error(error);
    addChatMessage('System', "Connection to Dr. Drake lost. Try again.", 'bot-message');
  }

  chatInput.disabled = false;
  chatSend.disabled = false;
  chatInput.focus();
}

chatSend.addEventListener('click', handleChatSend);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleChatSend();
});

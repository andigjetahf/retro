const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'REROUTE - Game Presentation';

const BG   = "0B0F1A";
const CARD = "0D1520";
const CARD2= "111A33";
const TEAL = "B8FFF3";
const CYAN = "00E5FF";
const DIM  = "7EC8BB";
const PINK = "FF7EB3";
const WHT  = "FFFFFF";
const BDR  = "1C3050";

const mkShadow = () => ({ type:"outer", blur:8, offset:3, angle:135, color:"000000", opacity:0.4 });

// ── SLIDE 1 : TITLE ──────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  [[1.7],[2.0],[3.6],[3.9]].forEach(([y])=>{
    s.addShape(pres.shapes.LINE,{ x:0,y,w:10,h:0, line:{color:CYAN,width:0.5,transparency:75} });
  });

  s.addText("REROUTE",{
    x:0.5,y:1.2,w:9,h:1.6, margin:0,
    fontSize:80, bold:true, color:TEAL, fontFace:"Consolas", align:"center", charSpacing:14
  });

  s.addText("DIAGNOSE.  REPAIR.  SURVIVE.",{
    x:1,y:2.9,w:8,h:0.55, margin:0,
    fontSize:17, color:DIM, fontFace:"Consolas", align:"center", charSpacing:5
  });

  const tags = ["RPG","SCI-FI","PUZZLE","STRATEGY"];
  tags.forEach((t,i)=>{
    const x = 2.1 + i*1.55;
    s.addShape(pres.shapes.RECTANGLE,{ x,y:3.75,w:1.3,h:0.38, fill:{color:CARD2}, line:{color:CYAN,width:1} });
    s.addText(t,{ x,y:3.75,w:1.3,h:0.38, margin:0, fontSize:9, color:CYAN, fontFace:"Consolas", align:"center", valign:"middle", charSpacing:2 });
  });

  s.addText("An Electronic Engineering RPG",{
    x:1,y:4.9,w:8,h:0.35, margin:0,
    fontSize:12, color:DIM, fontFace:"Calibri", italic:true, align:"center"
  });
}

// ── SLIDE 2 : STORY ──────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("THE STORY",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  s.addText([
    {text:"A 19-year-old electronic engineering student.",options:{breakLine:true,bold:true,color:WHT}},
    {text:" ",options:{breakLine:true}},
    {text:"Sleep-deprived and behind on classes, you're pulled into a crisis: autonomous robots across the city are malfunctioning — sparking, overheating, freezing, crashing.",options:{breakLine:true,color:DIM}},
    {text:" ",options:{breakLine:true}},
    {text:"Armed with your knowledge of circuits, networking, and a worn field manual, you must diagnose each unit and apply the right components to bring them back online.",options:{color:DIM}}
  ],{ x:0.4,y:1.0,w:5.5,h:3.8, fontSize:14, fontFace:"Calibri" });

  const cards = [
    { label:"YEAR",    val:"4th Year Student" },
    { label:"AGE",     val:"19 Years Old"      },
    { label:"MISSION", val:"Repair the Robots" },
  ];
  cards.forEach((c,i)=>{
    const y = 1.0 + i*1.4;
    s.addShape(pres.shapes.RECTANGLE,{ x:6.3,y,w:3.3,h:1.15, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
    s.addShape(pres.shapes.RECTANGLE,{ x:6.3,y,w:0.07,h:1.15, fill:{color:CYAN}, line:{color:"000000",width:0} });
    s.addText(c.label,{ x:6.5,y:y+0.1, w:3.0,h:0.3,  margin:0, fontSize:10, color:CYAN, fontFace:"Consolas", bold:true });
    s.addText(c.val,  { x:6.5,y:y+0.45,w:3.0,h:0.45, margin:0, fontSize:16, color:WHT,  fontFace:"Calibri",  bold:true });
  });
}

// ── SLIDE 3 : WORLD ──────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("THE WORLD",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  const locs = [
    { name:"Studio Apartment", desc:"Your starting hub. Rest, plan, and gear up." },
    { name:"Forest Town",      desc:"Bar, Item Shop, Computer Room — central hub." },
    { name:"Snow Town",        desc:"Remote frozen settlement. Inn for recovery." },
    { name:"Demon Castle",     desc:"Dangerous boss area. Proceed with caution." },
    { name:"Floating Temple",  desc:"A mysterious elevated structure." },
    { name:"Underground",      desc:"Hidden passages connecting the world." },
  ];

  locs.forEach((l,i)=>{
    const col = i%3, row = Math.floor(i/3);
    const x = 0.35 + col*3.2, y = 1.05 + row*2.1;
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:3.0,h:1.8, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:3.0,h:0.06, fill:{color:CYAN}, line:{color:"000000",width:0} });
    s.addText(l.name,{ x:x+0.12,y:y+0.15,w:2.76,h:0.45, margin:0, fontSize:13, color:TEAL, fontFace:"Consolas", bold:true });
    s.addText(l.desc,{ x:x+0.12,y:y+0.65,w:2.76,h:0.9,  margin:0, fontSize:11, color:DIM,  fontFace:"Calibri" });
  });
}

// ── SLIDE 4 : CHARACTERS ─────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("CAST",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  const chars = [
    { name:"THE STUDENT",  role:"Protagonist",    color:CYAN, traits:["4th year engineer","Sleep-deprived hero","Carries a field manual","Resourceful problem solver"] },
    { name:"MARINA",       role:"Key NPC",         color:TEAL, traits:["Holds a critical passcode","Mysterious motives","Appears in Forest Town","Knows more than she says"] },
    { name:"DANIEL",       role:"Antagonist/Ally", color:PINK, traits:["Complex allegiances","Tied to the finale","Central to the mystery","Unpredictable"] },
  ];

  chars.forEach((c,i)=>{
    const x = 0.35 + i*3.2;
    s.addShape(pres.shapes.RECTANGLE,{ x,y:1.05,w:3.0,h:4.2, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
    s.addShape(pres.shapes.RECTANGLE,{ x,y:1.05,w:3.0,h:0.06, fill:{color:c.color}, line:{color:"000000",width:0} });
    s.addShape(pres.shapes.OVAL,{ x:x+1.0,y:1.2,w:1.0,h:1.0, fill:{color:CARD2}, line:{color:c.color,width:2} });
    s.addText(c.name.charAt(0),{ x:x+1.0,y:1.2,w:1.0,h:1.0, margin:0, fontSize:28, color:c.color, fontFace:"Consolas", bold:true, align:"center", valign:"middle" });
    s.addText(c.name,{ x:x+0.1,y:2.35,w:2.8,h:0.4, margin:0, fontSize:13, color:c.color, fontFace:"Consolas", bold:true, align:"center" });
    s.addText(c.role,{ x:x+0.1,y:2.75,w:2.8,h:0.3, margin:0, fontSize:10, color:DIM, fontFace:"Calibri", italic:true, align:"center" });
    s.addText(
      c.traits.map((t,ti)=>({ text:"• "+t, options:{ breakLine:ti<c.traits.length-1, color:WHT } })),
      { x:x+0.2,y:3.15,w:2.6,h:1.8, fontSize:11, fontFace:"Calibri" }
    );
  });
}

// ── SLIDE 5 : COMBAT ─────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("TURN-BASED COMBAT",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  s.addText([
    {text:"Classic turn-based RPG battles against malfunctioning robots.\n\n",options:{color:WHT,bold:true,breakLine:true}},
    {text:"Each robot has a specific malfunction that determines its behavior in combat. Win battles to collect electronic components used in the Repair System.\n\n",options:{color:DIM,breakLine:true}},
    {text:"CURRENCY",options:{bold:true,color:CYAN,breakLine:true}},
    {text:"Shillings — earned through battles and quests.",options:{color:DIM}},
  ],{ x:0.4,y:1.05,w:4.5,h:4.0, fontSize:13, fontFace:"Calibri" });

  s.addChart(pres.charts.BAR,[{
    name:"Power Rating",
    labels:["Dual Attack","Double Attack","Triple Attack","Escape"],
    values:[2,3,4,1]
  }],{
    x:5.2,y:1.0,w:4.5,h:4.2,
    barDir:"col",
    chartColors:["00E5FF","00B8D9","0082A0","00465A"],
    chartArea:{ fill:{color:CARD}, roundedCorners:false },
    catAxisLabelColor:DIM,
    valAxisLabelColor:DIM,
    valGridLine:{ color:BDR, size:0.5 },
    catGridLine:{ style:"none" },
    showValue:true,
    dataLabelColor:WHT,
    showLegend:false,
    showTitle:true,
    title:"Skill Power Ratings",
    titleColor:TEAL,
    titleFontSize:12,
  });
}

// ── SLIDE 6 : REPAIR SYSTEM ──────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("THE REPAIR SYSTEM",{ x:0.4,y:0.15,w:9.2,h:0.55, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addText("Diagnose the symptom — apply the right component",{
    x:0.4,y:0.72,w:9.2,h:0.3, margin:0, fontSize:12, color:DIM, fontFace:"Calibri", italic:true
  });

  const comps = [
    { name:"Battery",       symptom:"Power failure / flickering lights" },
    { name:"Capacitor",     symptom:"Power instability / voltage spikes" },
    { name:"Wire",          symptom:"Connection errors" },
    { name:"Diode",         symptom:"Signal direction errors" },
    { name:"Resistor",      symptom:"Overheating / signal level issues" },
    { name:"Microchip",     symptom:"Random / erratic behavior" },
    { name:"Sensor Module", symptom:"Sensor failures" },
    { name:"Actuator",      symptom:"Jerky / unresponsive movement" },
  ];

  comps.forEach((c,i)=>{
    const col = i%4, row = Math.floor(i/4);
    const x = 0.25 + col*2.4, y = 1.15 + row*2.1;
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:2.2,h:1.85, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:2.2,h:0.06, fill:{color:CYAN}, line:{color:"000000",width:0} });
    s.addText(c.name,{ x:x+0.1,y:y+0.15,w:2.0,h:0.4, margin:0, fontSize:12, color:CYAN, fontFace:"Consolas", bold:true });
    s.addText("→  "+c.symptom,{ x:x+0.1,y:y+0.62,w:2.0,h:1.0, margin:0, fontSize:10, color:DIM, fontFace:"Calibri" });
  });
}

// ── SLIDE 7 : ENEMIES ────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("HOSTILE UNITS",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  const enemies = [
    { name:"Robot",           mal:"Sparks crackling from joints" },
    { name:"Mechasphere",     mal:"Chaotic, unpredictable movements" },
    { name:"Machinerybee",    mal:"Critically low power reserves" },
    { name:"MechoScorpion",   mal:"Surges and stutters erratically" },
    { name:"Plasma",          mal:"Generates extreme heat" },
    { name:"Drone",           mal:"Only 3 of 4 rotors functioning" },
    { name:"Slaughter Robot", mal:"Weapon arm trembles, won't extend" },
    { name:"Wheel Robot",     mal:"Rolled into wall, unaware of surroundings" },
  ];

  enemies.forEach((e,i)=>{
    const col = i%2, row = Math.floor(i/2);
    const x = 0.4 + col*4.9, y = 1.05 + row*1.1;
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:4.6,h:0.9, fill:{color:CARD}, line:{color:BDR,width:1} });
    s.addShape(pres.shapes.RECTANGLE,{ x,y,w:0.06,h:0.9, fill:{color:PINK}, line:{color:"000000",width:0} });
    s.addText(e.name,{ x:x+0.18,y:y+0.08,w:4.2,h:0.33, margin:0, fontSize:13, color:PINK, fontFace:"Consolas", bold:true });
    s.addText(e.mal, { x:x+0.18,y:y+0.46,w:4.2,h:0.33, margin:0, fontSize:11, color:DIM,  fontFace:"Calibri" });
  });
}

// ── SLIDE 8 : ITEMS & ECONOMY ────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("INVENTORY & ECONOMY",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:32, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  s.addShape(pres.shapes.RECTANGLE,{ x:0.4,y:1.05,w:2.8,h:1.4, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
  s.addText("CURRENCY",{ x:0.5,y:1.15,w:2.6,h:0.35, margin:0, fontSize:11, color:CYAN, fontFace:"Consolas", bold:true });
  s.addText("Shillings",{ x:0.5,y:1.55,w:2.6,h:0.5,  margin:0, fontSize:22, color:"FFD600", fontFace:"Consolas", bold:true });
  s.addText("Earned through battles & quests",{ x:0.5,y:2.05,w:2.6,h:0.3, margin:0, fontSize:10, color:DIM, fontFace:"Calibri" });

  s.addText("RECOVERY ITEMS",{ x:3.5,y:1.0,w:3.0,h:0.35, margin:0, fontSize:12, color:CYAN, fontFace:"Consolas", bold:true });
  const recov = ["Potion","Super Potion","Full Potion","Magic Water","Stimulant","Elixir","Antidote","Miracle Drop"];
  s.addText(
    recov.map((r,i)=>({ text:r, options:{ bullet:true, breakLine:i<recov.length-1, color:WHT, fontSize:12 } })),
    { x:3.5,y:1.45,w:2.8,h:3.8, fontFace:"Calibri" }
  );

  s.addText("KEY ITEMS",{ x:6.7,y:1.0,w:3.0,h:0.35, margin:0, fontSize:12, color:PINK, fontFace:"Consolas", bold:true });
  const key = ["Basic Electronic Field Manual","Computer Networking Book","Sticky Notes","Hair Powder","Encounter Decreaser","Drop Increaser"];
  s.addText(
    key.map((k,i)=>({ text:k, options:{ bullet:true, breakLine:i<key.length-1, color:WHT, fontSize:12 } })),
    { x:6.7,y:1.45,w:3.0,h:3.8, fontFace:"Calibri" }
  );
}

// ── SLIDE 9 : UNIQUE FEATURES ────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  s.addText("WHY REROUTE STANDS OUT",{ x:0.4,y:0.2,w:9.2,h:0.6, margin:0, fontSize:28, bold:true, color:TEAL, fontFace:"Consolas" });
  s.addShape(pres.shapes.LINE,{ x:0.4,y:0.85,w:9.2,h:0, line:{color:BDR,width:1} });

  const feats = [
    { color:CYAN, title:"REAL ENGINEERING", body:"Actual OSPF routing protocols, GigabitEthernet interfaces, and Cisco CLI commands are woven into gameplay. Learn real networking while you play." },
    { color:TEAL, title:"REPAIR MECHANIC",  body:"No other RPG asks you to diagnose a robot's symptoms and select the correct electronic component to fix it. Each repair is a unique puzzle." },
    { color:PINK, title:"STORY-DRIVEN",     body:"Multiple towns, branching story switches, named characters, and a mystery that unfolds across Forest Town, Snow Town, and beyond." },
  ];

  feats.forEach((f,i)=>{
    const x = 0.35 + i*3.2;
    s.addShape(pres.shapes.RECTANGLE,{ x,y:1.05,w:3.0,h:4.2, fill:{color:CARD}, line:{color:BDR,width:1}, shadow:mkShadow() });
    s.addShape(pres.shapes.RECTANGLE,{ x,y:1.05,w:3.0,h:0.06, fill:{color:f.color}, line:{color:"000000",width:0} });
    s.addShape(pres.shapes.OVAL,{ x:x+1.0,y:1.25,w:1.0,h:1.0, fill:{color:CARD2}, line:{color:f.color,width:2} });
    const icons = ["E","R","S"];
    s.addText(icons[i],{ x:x+1.0,y:1.25,w:1.0,h:1.0, margin:0, fontSize:28, color:f.color, fontFace:"Consolas", bold:true, align:"center", valign:"middle" });
    s.addText(f.title,{ x:x+0.1,y:2.4,w:2.8,h:0.45, margin:0, fontSize:13, color:f.color, fontFace:"Consolas", bold:true, align:"center" });
    s.addText(f.body, { x:x+0.15,y:2.95,w:2.7,h:2.1, margin:0, fontSize:11, color:DIM, fontFace:"Calibri" });
  });
}

// ── SLIDE 10 : CLOSING ───────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: BG };

  [[1.2],[1.6],[4.0],[4.4]].forEach(([y])=>{
    s.addShape(pres.shapes.LINE,{ x:0,y,w:10,h:0, line:{color:CYAN,width:0.5,transparency:75} });
  });

  s.addText("READY TO",{
    x:0.5,y:1.0,w:9,h:0.9, margin:0,
    fontSize:48, bold:true, color:DIM, fontFace:"Consolas", align:"center", charSpacing:8
  });
  s.addText("REROUTE?",{
    x:0.5,y:1.9,w:9,h:1.3, margin:0,
    fontSize:80, bold:true, color:TEAL, fontFace:"Consolas", align:"center", charSpacing:14
  });

  s.addText("Available now on localhost",{
    x:1,y:3.35,w:8,h:0.45, margin:0,
    fontSize:16, color:DIM, fontFace:"Calibri", italic:true, align:"center"
  });

  const tags = ["RPG","SCI-FI","PUZZLE","STRATEGY"];
  tags.forEach((t,i)=>{
    const x = 2.1 + i*1.55;
    s.addShape(pres.shapes.RECTANGLE,{ x,y:4.15,w:1.3,h:0.38, fill:{color:CARD2}, line:{color:CYAN,width:1} });
    s.addText(t,{ x,y:4.15,w:1.3,h:0.38, margin:0, fontSize:9, color:CYAN, fontFace:"Consolas", align:"center", valign:"middle", charSpacing:2 });
  });

  s.addText("Built with RPG Maker MZ  ·  Hosted on XAMPP  ·  © REROUTE Team",{
    x:0.5,y:5.1,w:9,h:0.3, margin:0,
    fontSize:9, color:BDR, fontFace:"Calibri", align:"center"
  });
}

pres.writeFile({ fileName: "C:\\Users\\D'arc\\OneDrive\\Desktop\\VSCODE\\REROUTE_Presentation.pptx" })
  .then(()=> console.log("DONE: REROUTE_Presentation.pptx saved!"))
  .catch(e => console.error("ERROR:", e));

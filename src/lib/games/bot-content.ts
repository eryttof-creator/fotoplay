// Curated robot content; answers stay in server-side choices, not public room state.
export const BOT_PICTURES = [
  { path: "/images/robot-round-1.png", answer: "casa", hint: "Um lugar para morar" },
  { path: "/images/robot-round-2.png", answer: "flor", hint: "Pode nascer num jardim" },
  { path: "/images/robot-round-3.png", answer: "barco", hint: "Um meio de transporte" },
];
export const BOT_DRAWINGS = [
  { word: "casa", strokes: [[[.2,.5],[.5,.15],[.8,.5],[.2,.5]], [[.25,.5],[.25,.9],[.75,.9],[.75,.5]], [[.45,.9],[.45,.65],[.6,.65],[.6,.9]]] },
  { word: "barco", strokes: [[[.15,.65],[.3,.9],[.7,.9],[.85,.65],[.15,.65]], [[.5,.65],[.5,.1],[.75,.55],[.5,.55]]] },
  { word: "arvore", strokes: [[[.45,.9],[.45,.55],[.2,.55],[.35,.3],[.3,.3],[.5,.08],[.7,.3],[.65,.3],[.8,.55],[.55,.55],[.55,.9]]] },
];
const STOP_ROWS = [
  ["Ana","anta","abacaxi","Aracaju","anel"], ["Bia","baleia","banana","Brasília","bola"],
  ["Caio","cachorro","caju","Curitiba","copo"], ["Davi","dromedário","damasco","Diadema","dado"],
  ["Eva","elefante","embaúba","Estocolmo","escova"], ["Fábio","foca","figo","Fortaleza","faca"],
  ["Gabriel","girafa","goiaba","Goiânia","garfo"], ["Helena","hiena","hawthorn","Helsinque","harpa"],
  ["Igor","iguana","ingá","Itu","imã"], ["João","jacaré","jabuticaba","Joinville","jarra"],
  ["Lia","leão","laranja","Londrina","lápis"], ["Maria","macaco","manga","Manaus","mesa"],
  ["Nina","naja","nectarina","Natal","navalha"], ["Otávio","onça","oxycoco","Osasco","óculos"],
  ["Pedro","pato","pera","Palmas","panela"], ["Rita","rato","romã","Recife","régua"],
  ["Sara","sapo","sapoti","Salvador","sapato"], ["Theo","tatu","tangerina","Teresina","tesoura"],
  ["Ulisses","urubu","uva","Uberlândia","urna"], ["Vera","vaca","voavanga","Vitória","vaso"],
];
export function botStopAnswers(letter: string): string[] {
  return STOP_ROWS.find((row) => row[0]?.[0]?.toUpperCase() === letter.toUpperCase()) ?? Array(5).fill("");
}
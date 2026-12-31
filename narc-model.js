(function(root){
const questions=[
{axis:0,chapter:"스포트라이트",prompt:"내가 열심히 준비한 일을 아무도 알아주지 않으면, 그 일의 가치까지 작아진 것처럼 느껴져요.",scene:0},
{axis:1,chapter:"거울의 복도",prompt:"의견이 엇갈릴 때 상대의 사정을 듣기보다 내 입장을 먼저 이해시키고 싶어요.",scene:1},
{axis:0,chapter:"반사된 시선",prompt:"친구가 칭찬받는 모습을 보면 나도 인정받고 싶다는 마음이 커져요.",scene:2},
{axis:1,chapter:"빈 의자",prompt:"함께 결정할 일이 생기면 상대가 원하는 것보다 내가 생각한 방식이 더 중요하게 느껴져요.",scene:3},
{axis:0,chapter:"스포트라이트",prompt:"나를 좋게 보던 사람이 실망할까 봐 약한 모습을 숨기고 싶을 때가 많아요.",scene:0},
{axis:1,chapter:"거울의 복도",prompt:"내가 의도한 게 아니었다면 상대가 서운해해도 먼저 사과하기 어려워요.",scene:1},
{axis:0,chapter:"반사된 시선",prompt:"작은 지적을 받은 날에는 다른 좋은 일이 있어도 그 말이 오래 머물러요.",scene:2},
{axis:1,chapter:"빈 의자",prompt:"내가 도와준 사람이라면 나중에 내 부탁도 들어주는 게 당연하다고 느껴요.",scene:3},
{axis:0,chapter:"스포트라이트",prompt:"사람들이 나에게 관심을 보이지 않을 때 내가 특별하지 않은 사람처럼 느껴져요.",scene:0},
{axis:1,chapter:"거울의 복도",prompt:"대화가 다른 사람의 이야기로 길어지면 자연스럽게 내 이야기로 돌리고 싶어져요.",scene:1},
{axis:0,chapter:"반사된 시선",prompt:"성과가 기대보다 낮으면 결과뿐 아니라 나 자신도 부족하다고 느끼기 쉬워요.",scene:2},
{axis:1,chapter:"빈 의자",prompt:"내가 상대보다 상황을 잘 안다고 생각하면, 상대의 선택을 대신 정하고 싶어져요.",scene:3}
];
const profiles=[
{title:"고요한 거울",tag:"내 마음과 타인의 마음 사이",description:"다른 사람의 반응에만 기대지 않고 자신을 바라보려는 경향이 있어요. 내 생각을 지키면서 상대의 관점도 받아들이는 편이에요.",strength:"상대의 이야기를 듣고 서로 다른 의견을 조율하는 데 도움이 되는 태도예요.",caution:"다른 사람을 배려하다가 내 욕구를 너무 미루지는 않는지 돌아보세요.",tip:"불편한 일이 생기면 상대를 존중하며 내 바람도 구체적으로 이야기해 보세요."},
{title:"빛을 기다리는 거울",tag:"인정이라는 빛에 민감한 마음",description:"주변의 관심이나 평가가 마음의 온도에 영향을 주는 편이에요. 잘하고 싶은 마음이 크고, 인정받지 못하면 스스로를 낮게 느낄 때도 있어요.",strength:"다른 사람의 반응을 섬세하게 읽고 목표를 이루기 위해 노력할 수 있어요.",caution:"칭찬이 부족한 순간을 내 가치 전체에 대한 평가로 받아들이지 않아도 돼요.",tip:"하루가 끝날 때 다른 사람의 평가가 아닌 스스로 만족한 행동 하나를 기록해 보세요."},
{title:"닫힌 거울",tag:"내 관점을 먼저 지키는 마음",description:"내 기준과 생각을 분명히 지키려는 경향이 있어요. 갈등에서 자신의 입장을 설명하는 데 집중하다 보면 상대의 의도와 감정을 충분히 듣지 못할 수 있어요.",strength:"상황을 주도하고 자신의 선호를 분명히 표현할 수 있어요.",caution:"확신이 강한 순간에도 상대에게는 다른 경험과 선택권이 있다는 사실을 기억해 주세요.",tip:"의견을 말하기 전에 상대의 말을 한 문장으로 요약해 보고, 맞게 이해했는지 물어보세요."},
{title:"흔들리는 거울",tag:"인정과 자기 보호 사이",description:"다른 사람의 평가가 잘 신경 쓰이고, 동시에 내 관점을 보호하고 싶은 마음도 강해질 수 있어요. 상처를 받는 순간 상대의 의도를 확인하기 전에 방어적으로 반응할 때가 있을 수 있어요.",strength:"자신을 지키고 잘해 내고 싶은 에너지가 있어요. 그 에너지를 상호 이해로 돌릴 수 있어요.",caution:"불편한 평가나 갈등을 곧바로 공격으로 해석하지 않고 잠시 거리를 두어 보세요.",tip:"감정이 올라오면 잠깐 멈춘 뒤 사실, 내 감정, 상대에게 궁금한 점을 하나씩 구분해 이야기해 보세요."}
];
const axes=["타인의 평가에 영향을 받는 경향","내 관점을 우선하는 경향"];
const scale=["전혀 그렇지 않아요","별로 그렇지 않아요","보통이에요","꽤 그래요","매우 그래요"];
function summarize(a,b){if(![a,b].every(n=>Number.isInteger(n)&&n>=6&&n<=30))return null;return {id:Number(a>=21)+2*Number(b>=21),scores:[a,b]}}
function score(v){if(!Array.isArray(v)||v.length!==12||v.some(n=>!Number.isInteger(n)||n<1||n>5))return null;const s=[0,0];questions.forEach((q,i)=>s[q.axis]+=v[i]);return summarize(...s)}
function encode(r){return r.scores.join("-")}
function parse(s){if(typeof s!=="string"||!/^\d{1,2}-\d{1,2}$/.test(s))return null;return summarize(...s.split("-").map(Number))}
const api={questions,profiles,axes,scale,score,summarize,encode,parse};if(typeof module!=="undefined")module.exports=api;else root.NarcTest=api;
})(typeof window!=="undefined"?window:globalThis);

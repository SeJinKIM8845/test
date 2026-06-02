// 페이지가 로드되면 현재 시간대에 맞는 인사말을 표시합니다.
function getGreeting(hour) {
  if (hour < 12) return "좋은 아침이에요 ☀️";
  if (hour < 18) return "좋은 오후예요 🌤️";
  return "좋은 저녁이에요 🌙";
}

document.addEventListener("DOMContentLoaded", () => {
  const el = document.getElementById("greeting");
  const hour = new Date().getHours();
  el.textContent = getGreeting(hour);
});

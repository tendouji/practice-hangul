import { romanizeHangul } from "../src/helpers/app.js";

const samples = [
  "같이",
  "좋다",
  "한국어",
  "읽다",
  "신라",
  "앞문",
  "국물",
  "설날",
  "밥을",
  "독립",
];

console.log("Romanization smoke test\n");
for (const word of samples) {
  console.log(`${word} -> ${romanizeHangul(word)}`);
}

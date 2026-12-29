<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import LevelSelector from './components/LevelSelector.vue';
import OtherWordsDrawer from './components/OtherWordsDrawer.vue';
import CharacterSearch from "./components/CharacterSearch.vue";

/* NOTE: extra data * /
import * as KoreanDataNounSrc from './assets/data/extra/data-01-noun.json'; // 1560
import * as KoreanDataPronounLabelModifierSrc from './assets/data/extra/data-02-pronoun-label-modifier.json'; // 120
import * as KoreanDataVerb1Src from './assets/data/extra/data-03-verb-1.json'; // 643
import * as KoreanDataVerb2Src from './assets/data/extra/data-04-verb-2.json'; // 411
import * as KoreanDataDescriptiveSrc from './assets/data/extra/data-05-descriptive.json'; // 272
import * as KoreanDataNumberDateTimePlaceSrc from './assets/data/extra/data-06-number-date-time-place.json'; // 278
import * as KoreanDataFoodDrinkSrc from './assets/data/extra/data-07-food-drink.json'; // 117
import * as KoreanDataLanguageInterrogativeSrc from './assets/data/extra/data-08-language-interrogative.json'; // 85
*/
import * as Topik1Src from './assets/data/topik1.json';
import * as Topik2Src from './assets/data/topik2.json';
import { romanizeHangul } from "./helpers/app";

const storageKey = "hangulProgress";
const defaultLevel = "topik1-01";
const levelBreakDownList = {
  "topik1-01": {
    src: Topik1Src,
    startIndex: 1,
    endIndex: 154,
  },
  "topik1-02": {
    src: Topik1Src,
    startIndex: 155,
    endIndex: 308,
  },
  "topik1-03": {
    src: Topik1Src,
    startIndex: 309,
    endIndex: 462,
  },
  "topik1-04": {
    src: Topik1Src,
    startIndex: 463,
    endIndex: 616,
  },
  "topik1-05": {
    src: Topik1Src,
    startIndex: 617,
    endIndex: 770,
  },
  "topik1-06": {
    src: Topik1Src,
    startIndex: 771,
    endIndex: 924,
  },
  "topik1-07": {
    src: Topik1Src,
    startIndex: 925,
    endIndex: 1078,
  },
  "topik1-08": {
    src: Topik1Src,
    startIndex: 1079,
    endIndex: 1232,
  },
  "topik1-09": {
    src: Topik1Src,
    startIndex: 1233,
    endIndex: 1386,
  },
  "topik1-10": {
    src: Topik1Src,
    startIndex: 1387,
    endIndex: 1540,
  },
  "topik1-11": {
    src: Topik1Src,
    startIndex: 1541,
    endIndex: 1694,
  },
  "topik1-12": {
    src: Topik1Src,
    startIndex: 1695,
    endIndex: 1847,
  },
  "topik2-01": {
    src: Topik2Src,
    startIndex: 1,
    endIndex: 155
  },
  "topik2-02": {
    src: Topik2Src,
    startIndex: 156,
    endIndex: 310
  },
  "topik2-03": {
    src: Topik2Src,
    startIndex: 311,
    endIndex: 465
  },
  "topik2-04": {
    src: Topik2Src,
    startIndex: 466,
    endIndex: 620
  },
  "topik2-05": {
    src: Topik2Src,
    startIndex: 621,
    endIndex: 775
  },
  "topik2-06": {
    src: Topik2Src,
    startIndex: 776,
    endIndex: 930
  },
  "topik2-07": {
    src: Topik2Src,
    startIndex: 931,
    endIndex: 1085
  },
  "topik2-08": {
    src: Topik2Src,
    startIndex: 1086,
    endIndex: 1240
  },
  "topik2-09": {
    src: Topik2Src,
    startIndex: 1241,
    endIndex: 1395
  },
  "topik2-10": {
    src: Topik2Src,
    startIndex: 1396,
    endIndex: 1550
  },
  "topik2-11": {
    src: Topik2Src,
    startIndex: 1551,
    endIndex: 1705
  },
  "topik2-12": {
    src: Topik2Src,
    startIndex: 1706,
    endIndex: 1860
  },
  "topik2-13": {
    src: Topik2Src,
    startIndex: 1861,
    endIndex: 2015
  },
  "topik2-14": {
    src: Topik2Src,
    startIndex: 2016,
    endIndex: 2170
  },
  "topik2-15": {
    src: Topik2Src,
    startIndex: 2171,
    endIndex: 2325
  },
  "topik2-16": {
    src: Topik2Src,
    startIndex: 2326,
    endIndex: 2480
  },
  "topik2-17": {
    src: Topik2Src,
    startIndex: 2481,
    endIndex: 2635
  },
  "topik2-18": {
    src: Topik2Src,
    startIndex: 2636,
    endIndex: 2790
  },
  "topik2-19": {
    src: Topik2Src,
    startIndex: 2791,
    endIndex: 2945
  },
  "topik2-20": {
    src: Topik2Src,
    startIndex: 2946,
    endIndex: 3100
  },
  "topik2-21": {
    src: Topik2Src,
    startIndex: 3101,
    endIndex: 3255
  },
  "topik2-22": {
    src: Topik2Src,
    startIndex: 3256,
    endIndex: 3410
  },
  "topik2-23": {
    src: Topik2Src,
    startIndex: 3411,
    endIndex: 3565
  },
  "topik2-24": {
    src: Topik2Src,
    startIndex: 3566,
    endIndex: 3719
  },
  "topik2-25": {
    src: Topik2Src,
    startIndex: 3720,
    endIndex: 3873
  }
};

let totalFullList = {};
Object.keys(levelBreakDownList).forEach((key) => {
  const targetList = levelBreakDownList[key].src.default;
  const startIndex = targetList.findIndex((item) => `${item.id}` === `${levelBreakDownList[key].startIndex}`);
  const endIndex = targetList.findIndex((item) => `${item.id}` === `${levelBreakDownList[key].endIndex}`);
  const arrSlice = targetList.slice(startIndex, endIndex + 1);
  totalFullList[key] = [...mapList(arrSlice, key)];
});
console.log("Total full list:", totalFullList);

const level = ref("");
const counter = ref(null);
const character = ref(null);
const romanization = ref(null);
const meaning = ref(null);
const example = ref(null);
const currentListIndex = ref(0);

const isDefinition = ref(false);
const showOtherWords = ref(false);
const showLevelSelector = ref(false);
const searchKey = ref("");
const searchedList = ref({});
const levelSelectorRef = ref(null);
const selectedLevelList = ref([]);

const htmlifyExample = computed(() => {
  return example.value?.replace(/\n/g, "<br />");
});

let tempListData = JSON.parse(JSON.stringify(totalFullList)); // NOTE: duplicate a copy for dynamic use
let fullList = [];

const totalLevelList = Object.keys(totalFullList);

function mapList(list, level) {
  return list.map((item) => ({
    level,
    ...item,
  }));
}

function showDefinition(show = true) {
  isDefinition.value = show;
}

function showItem() {
  if (currentListIndex.value < fullList.length) {
    const targetItem = fullList[currentListIndex.value];
    counter.value = targetItem.id;
    level.value = targetItem.level;
    character.value = targetItem.word;
    romanization.value = romanizeHangul(targetItem.word);
    meaning.value = targetItem.meaning;
    example.value = targetItem.example;
  } else {
    alert("No more hangul");
  }
}

function nextItem() {
  isDefinition.value = false;
  if (currentListIndex.value !== fullList.length) {
    currentListIndex.value++;
  }
  console.log("Current list:", fullList);
  showItem();
}

function previousItem() {
  isDefinition.value = false;
  if (currentListIndex.value > 0) {
    currentListIndex.value--;
  }
  console.log("Current list:", fullList);
  showItem();
}

function levelListChangedHandler({ levelList }) {
  selectedLevelList.value = levelList;
  fullList = [];
  totalLevelList.forEach((levelName) => {
    if (levelList.indexOf(levelName) !== -1) {
      fullList = [
        ...fullList,
        ...tempListData[levelName],
      ]
    }
  });
  currentListIndex.value = 0;
  showItem();
}

function searchCharacterHandler(searchString) {
  checkOtherWords(searchString);
}

function checkOtherWords(character) {
  const tempList = {};
  Object.keys(totalFullList).forEach((key) => {
    const targetKey = properLevelName(key);
    const foundList = totalFullList[key].filter(
      (item) => item.word.includes(character)
    );
    if (tempList[targetKey] && tempList[targetKey].length > 0) {
      tempList[targetKey] = [
        ...tempList[targetKey],
        ...foundList,
      ];
    } else {
      tempList[targetKey] = foundList;
    }
  });
  searchKey.value = character;
  searchedList.value = tempList;
  showOtherWords.value = true;
  closeLevelSelector();
}

function closeCheckOtherWords() {
  showOtherWords.value = false;
}

function closeLevelSelector() {
  showLevelSelector.value = false;
}

function openLevelSelector() {
  showLevelSelector.value = true;
}

function properLevelName(level) {
  if (level.includes("-")) {
    return level.substring(0, level.indexOf("-"));
  }
  return level;
}

function storeProgress() {
  const information = {
    selectedLevelList: selectedLevelList.value,
    currentLevel: level.value, 
    currentNo: counter.value,
  };
  localStorage.setItem(storageKey, JSON.stringify(information));
}

function removeProgress() {
  localStorage.removeItem(storageKey);
}

function getStoredProgress() {
  const tempStorage = localStorage.getItem(storageKey);
  if (tempStorage) {
    const {
      selectedLevelList: _selectedLevelList,
      currentLevel,
      currentNo
    } = JSON.parse(tempStorage);
    if (
      _selectedLevelList && 
      _selectedLevelList.length > 0 && 
      currentLevel && 
      currentNo
    ) {
      selectedLevelList.value = _selectedLevelList;
      levelListChangedHandler({ levelList: selectedLevelList.value });
      const currentItemIndex = fullList.findIndex(
        (item) => item.id === currentNo && item.level === currentLevel
      );
      if (currentItemIndex >= 0) {
        currentListIndex.value = currentItemIndex;
        showItem();
      }
    } else {
      selectedLevelList.value = [defaultLevel];
      levelListChangedHandler({ levelList: selectedLevelList.value });
    }
  } else {
    selectedLevelList.value = [defaultLevel];
    levelListChangedHandler({ levelList: selectedLevelList.value });
  }
}

function randomiseList() {
  for (let i = fullList.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fullList[i], fullList[j]] = [fullList[j], fullList[i]];
  }
  showItem();
}

function blurButtonOnClick(e) {
  const targetButton = e.target.closest("button");
  if (targetButton) {
    e.target.blur();
    document.body.focus();
  }
}

function keyDownHandler(e) {
  if (e.code === "ArrowRight") {
    nextItem();
  }
  if (e.code === "ArrowLeft") {
    previousItem();
  }
  if (e.code === "Space") {
    if (!isDefinition.value) {
      showDefinition(true);
    }
  }
}

function keyUpHandler(e) {
  if (e.code === "Space") {
    if (isDefinition.value) {
      showDefinition(false);
    }
  }
}

onMounted(() => {
  getStoredProgress();
  showItem();
  document.addEventListener("click", blurButtonOnClick);
  document.addEventListener("keydown", keyDownHandler);
  document.addEventListener("keyup", keyUpHandler);
});

onUnmounted(() => {
  document.removeEventListener("click", blurButtonOnClick);
  document.removeEventListener("keydown", keyDownHandler);
  document.removeEventListener("keyup", keyUpHandler);
});
</script>

<template>
  <div class="display" :class="{ 'defined': isDefinition }">
    <div class="character">
      <div class="text-wrapper" :class="`n-${character?.length || 1}`">
        <button 
          v-for="c in character"
          @click="checkOtherWords(c)"
        >
          {{ c }}
        </button>
      </div>
    </div>
    <button class="definition" @click="showDefinition()">
      <div class="word">[{{ character }}]</div>
      <div class="romanization">{{ romanization }}</div>
      <div class="meaning">{{ meaning }}</div>
      <div class="example" v-html="htmlifyExample" />
    </button>
    <div class="level-indicator">
      <strong :class="`text-${properLevelName(level)}`">{{ properLevelName(level) }}</strong>
      (No: {{ counter }}) {{ fullList.length - currentListIndex }}/{{ fullList.length }}
    </div>
    <button class="btn save" @click="storeProgress" title="Bookmark">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        height="24px" 
        viewBox="0 -960 960 960" 
        width="24px" 
        fill="#fff"
      >
        <path d="M200-120v-640q0-33 23.5-56.5T280-840h240v80H280v518l200-86 200 86v-278h80v400L480-240 200-120Zm80-640h240-240Zm400 160v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80Z" />
      </svg>
    </button>
    <button class="btn unsave" @click="removeProgress" title="Clear Bookmark">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        height="24px" 
        viewBox="0 -960 960 960" 
        width="24px" 
        fill="#fff"
      >
        <path d="M840-680H600v-80h240v80ZM200-120v-640q0-33 23.5-56.5T280-840h240v80H280v518l200-86 200 86v-278h80v400L480-240 200-120Zm80-640h240-240Z" />
      </svg>
    </button>
    <button class="btn randomise" @click="randomiseList" title="Randomise">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        height="24px" 
        viewBox="0 -960 960 960" 
        width="24px" 
        fill="#fff"
      >
        <path d="M560-160v-80h104L537-367l57-57 126 126v-102h80v240H560Zm-344 0-56-56 504-504H560v-80h240v240h-80v-104L216-160Zm151-377L160-744l56-56 207 207-56 56Z" />
      </svg>
    </button>
    <CharacterSearch class="search" @search-triggered="searchCharacterHandler" />
  </div>
  <button class="btn define" @click="showDefinition(!isDefinition)" title="Define">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      height="48px" 
      viewBox="0 -960 960 960" 
      width="48px" 
      fill="#fff"
    >
      <path d="m298-262-56-56 121-122H80v-80h283L242-642l56-56 218 218-218 218Zm222-18v-80h360v80H520Zm0-320v-80h360v80H520Zm120 160v-80h240v80H640Z" />
    </svg>
  </button>
  <button class="btn previous" @click="previousItem()" title="Previous">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      height="48px" 
      viewBox="0 -960 960 960" 
      width="48px" 
      fill="#fff"
    >
      <path d="M220-240v-480h80v480h-80Zm520 0L380-480l360-240v480Zm-80-240Zm0 90v-180l-136 90 136 90Z" />
    </svg>
  </button>
  <button class="btn next" @click="nextItem()" title="Next">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      height="48px" 
      viewBox="0 -960 960 960" 
      width="48px" 
      fill="#fff"
    >
      <path d="M660-240v-480h80v480h-80Zm-440 0v-480l360 240-360 240Zm80-240Zm0 90 136-90-136-90v180Z" />
    </svg>
  </button>
  <LevelSelector 
    ref="levelSelectorRef" 
    :level-list="totalLevelList"
    :selected-level-list="selectedLevelList"
    :display="showLevelSelector" 
    @levelListChanged="levelListChangedHandler" 
    @close="closeLevelSelector" 
    @open="openLevelSelector" 
  />
  <OtherWordsDrawer 
    :display="showOtherWords" 
    :search-key="searchKey" 
    :data-list="searchedList" 
    @close="closeCheckOtherWords" 
  />
</template>

<style lang="scss" scoped>
.display {
  position: relative;
  height: calc(100vh - var(--button-height));

  .btn.save,
  .btn.unsave,
  .btn.randomise {
    position: absolute;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--mini-button-height);
    width: var(--mini-button-width);
    padding: var(--small-padding);
    font-size: 1.5rem;
    cursor: pointer;
  }
  
  .btn.save {
    top: 0;
  }

  .btn.unsave {
    top: var(--mini-button-height);
  }

  .btn.randomise {
    top: calc(var(--mini-button-height) * 2);
  }

  .search {
    position: absolute;
    top: calc(var(--mini-button-height) * 3);
    right: 0;
  }

  .level-indicator { 
    padding: var(--general-padding);
    pointer-events: none;
    text-align: center;
    
    > strong {
      text-transform: uppercase;
    }
  }

  .character,
  .definition {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .character {
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 13rem;

    .text-wrapper {
      text-align: center;

      > button {
        background: transparent;
        font-size: inherit;
        display: inline;
      }
  
      &.n-2 {
        font-size: 9rem;
      }
  
      &.n-3 {
        font-size: 8rem;
      }
  
      &.n-4 {
        font-size: 5rem;
      }
  
      &.n-5 {
        font-size: 5rem;
      }
  
      &.n-6 {
        font-size: 5rem;
      }
  
      &.n-7 {
        font-size: 5rem;
      }
  
      &.n-8 {
        font-size: 6rem;
      }
    }
  }

  .definition {
    display: none;
    padding: var(--general-padding);

    .word {
      margin-bottom: -0.5rem;
    }

    .romanization {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .meaning {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    .example {
      font-size: 1rem;
    }
  }

  &.defined {
    .character {
      display: none;
    }

    .definition {
      display: block;
    }
  }
}

.btn.previous,
.btn.next,
.btn.define {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--button-height);
}

.btn.previous {
  right: 35vw;
  width: 35vw;
  bottom: var(--free-site-bar-height);
}

.btn.next {
  right: 0;
  width: 35vw;
  bottom: var(--free-site-bar-height);
}

.btn.define {
  left: 0;
  width: 30vw;
  bottom: var(--free-site-bar-height);
}

.drawer {
  position: fixed;
  
  .search-key {
    height: var(--selector-height);
  }

  ul.entry-list {
    height: calc(100vh - var(--selector-height));
    list-style: none;
    padding: 0;
    margin: 0;
    overflow: auto;
    
    > li {
      display: block;
      
      > a {
        display: block;
        padding: var(--general-padding);
      }
    }
  }
}
</style>

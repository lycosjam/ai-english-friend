window.WORLD_DATA = {
  biomeId: "B02_NATURE",
  biomeName: "B02 숲과 바다 섬",
  stageMissions: {
    1: {
      text: "Stage 1: 섬을 돌아다니며 8개의 자연·동물 단어 스티커를 터치해 수집하세요!",
      tts: "Explore the island and tap the word stickers!"
    },
    2: {
      text: "Stage 2: 울타리, 연못, 거대 바위, 얼음 벽, 슬픈 곰에게 다가가 동사·마법봉을 써보세요!",
      tts: "Walk to the fence, pond, giant rock, ice wall, and bear to use action words and magic!"
    },
    3: {
      text: "Stage 3: 360도 카메라를 돌려 나무 뒤, 다리 아래, 바위 위 숨겨진 보물을 찾으세요!",
      tts: "Rotate the camera and find the hidden treasures behind the tree, under the bridge, and on the rock!"
    }
  },
  words: [
    // ===== STAGE 1: COLLECT (8 Concrete Nouns) =====
    {
      id: "w_tree",
      word: "tree",
      meaning: "나무",
      stage: 1,
      pattern: "COLLECT",
      pos: [-7.5, 0, -5.5],
      options: ["나무", "바위", "구름"],
      tts: "tree"
    },
    {
      id: "w_flower",
      word: "flower",
      meaning: "꽃",
      stage: 1,
      pattern: "COLLECT",
      pos: [-3.5, 0, 5.5],
      options: ["꽃", "나뭇잎", "별"],
      tts: "flower"
    },
    {
      id: "w_apple",
      word: "apple",
      meaning: "사과",
      stage: 1,
      pattern: "COLLECT",
      pos: [-9.5, 0, 2.0],
      options: ["사과", "바나나", "포도"],
      tts: "apple"
    },
    {
      id: "w_fish",
      word: "fish",
      meaning: "물고기",
      stage: 1,
      pattern: "COLLECT",
      pos: [12.5, 0, 6.0],
      options: ["물고기", "새", "개구리"],
      tts: "fish"
    },
    {
      id: "w_bird",
      word: "bird",
      meaning: "새",
      stage: 1,
      pattern: "COLLECT",
      pos: [6.0, 0, -8.5],
      options: ["새", "나비", "강아지"],
      tts: "bird"
    },
    {
      id: "w_frog",
      word: "frog",
      meaning: "개구리",
      stage: 1,
      pattern: "COLLECT",
      pos: [5.5, 0, 4.5],
      options: ["개구리", "거북이", "토끼"],
      tts: "frog"
    },
    {
      id: "w_sun",
      word: "sun",
      meaning: "태양",
      stage: 1,
      pattern: "COLLECT",
      pos: [0.5, 0, -11.5],
      options: ["태양", "달", "비"],
      tts: "sun"
    },
    {
      id: "w_cloud",
      word: "cloud",
      meaning: "구름",
      stage: 1,
      pattern: "COLLECT",
      pos: [11.0, 0, -4.5],
      options: ["구름", "바람", "눈"],
      tts: "cloud"
    },

    // ===== STAGE 2: TRIGGER_ZONE (Verbs) & MODIFIER_WAND (Adjectives) =====
    {
      id: "w_jump",
      word: "jump",
      meaning: "점프하다",
      stage: 2,
      pattern: "TRIGGER_ZONE",
      gimmick: "fence",
      pos: [-6.5, 0, 1.5],
      badge: "동사 액션",
      prompt: "나무 울타리를 넘으려면 어떤 동사가 필요할까요?",
      choices: [
        { word: "jump", ko: "점프하다" },
        { word: "sleep", ko: "자다" },
        { word: "eat", ko: "먹다" }
      ],
      tts: "Jump over the fence!"
    },
    {
      id: "w_swim",
      word: "swim",
      meaning: "수영하다",
      stage: 2,
      pattern: "TRIGGER_ZONE",
      gimmick: "pond",
      pos: [8.0, 0, 1.5],
      badge: "동사 액션",
      prompt: "반짝이는 연못을 건너려면 어떤 동사를 쓸까요?",
      choices: [
        { word: "cook", ko: "요리하다" },
        { word: "swim", ko: "수영하다" },
        { word: "read", ko: "읽다" }
      ],
      tts: "Swim in the pond!"
    },
    {
      id: "w_small",
      word: "small",
      meaning: "작은",
      stage: 2,
      pattern: "MODIFIER_WAND",
      gimmick: "giant_rock",
      pos: [-1.5, 0, -6.5],
      badge: "형용사 마법봉",
      prompt: "길을 막은 거대한 바위에 어떤 마법을 걸까요?",
      choices: [
        { word: "big", ko: "큰" },
        { word: "small", ko: "작은" },
        { word: "loud", ko: "시끄러운" }
      ],
      tts: "Make the big rock small!"
    },
    {
      id: "w_hot",
      word: "hot",
      meaning: "뜨거운",
      stage: 2,
      pattern: "MODIFIER_WAND",
      gimmick: "ice_wall",
      pos: [4.0, 0, -4.5],
      badge: "형용사 마법봉",
      prompt: "차가운 얼음 벽을 녹이려면 어떤 마법이 필요할까요?",
      choices: [
        { word: "cold", ko: "차가운" },
        { word: "wet", ko: "젖은" },
        { word: "hot", ko: "뜨거운" }
      ],
      tts: "Melt the ice with hot magic!"
    },
    {
      id: "w_happy",
      word: "happy",
      meaning: "행복한",
      stage: 2,
      pattern: "MODIFIER_WAND",
      gimmick: "sad_bear",
      pos: [-1.5, 0, 7.5],
      badge: "감정 마법봉",
      prompt: "먹구름이 낀 슬픈 곰 친구에게 어떤 마법을 걸까요?",
      choices: [
        { word: "happy", ko: "행복한" },
        { word: "angry", ko: "화난" },
        { word: "scared", ko: "무서운" }
      ],
      tts: "Make the bear happy!"
    },

    // ===== STAGE 3: SNAP_ZONE (3D Preposition Hide & Seek) =====
    {
      id: "w_behind",
      word: "behind",
      meaning: "~뒤에",
      stage: 3,
      pattern: "SNAP_ZONE",
      gimmick: "behind_tree",
      landmarkPos: [-10.5, 0, -8.5],
      pos: [-12.2, 1.1, -9.8],
      options: ["~뒤에", "~앞에", "~안에"],
      hint: "Find the star BEHIND the big pine tree!",
      tts: "Find the star behind the big tree!"
    },
    {
      id: "w_under",
      word: "under",
      meaning: "~아래에",
      stage: 3,
      pattern: "SNAP_ZONE",
      gimmick: "under_bridge",
      landmarkPos: [8.0, 0, 7.8],
      pos: [8.0, 0.45, 7.8],
      options: ["~위에", "~아래에", "~옆에"],
      hint: "Find the golden key UNDER the wooden bridge!",
      tts: "Find the golden key under the wooden bridge!"
    },
    {
      id: "w_on",
      word: "on",
      meaning: "~위에",
      stage: 3,
      pattern: "SNAP_ZONE",
      gimmick: "on_rock",
      landmarkPos: [10.8, 0, -9.5],
      pos: [10.8, 2.55, -9.5],
      options: ["~위에", "~사이에", "~밖에"],
      hint: "Find the treasure box ON the tall rock!",
      tts: "Find the treasure box on the tall rock!"
    }
  ]
};

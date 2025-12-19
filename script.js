// 全局变量
let wordList = [];
let currentWordIndex = -1;
let currentOptions = [];
let score = 0;
let totalQuestions = 0;
let isEnToCn = true; // 默认英译中模式
let wrongWords = []; // 存储错误的单词
let wordFiles = []; // 存储单词文件列表
let index = 0;

// DOM元素
const wordInputElem = document.getElementById('wordInput');
const loadWordsBtn = document.getElementById('loadWords');
const clearWordsBtn = document.getElementById('clearWords');
const loadSampleBtn = document.getElementById('loadSample');
const wordFileSelectElem = document.getElementById('wordFileSelect');
const loadFileWordsBtn = document.getElementById('loadFileWords');
const enToCnModeBtn = document.getElementById('enToCnMode');
const cnToEnModeBtn = document.getElementById('cnToEnMode');
const quizSectionElem = document.getElementById('quizSection');
const questionWordElem = document.getElementById('questionWord');
const optionsElem = document.getElementById('options');
const nextQuestionBtn = document.getElementById('nextQuestion');
const scoreDisplayElem = document.getElementById('scoreDisplay');
const progressBarElem = document.getElementById('progressBar');
const speakButtonElem = document.getElementById('speakButton');

// 事件监听器
loadWordsBtn.addEventListener('click', loadWords);
clearWordsBtn.addEventListener('click', clearWords);
loadSampleBtn.addEventListener('click', loadSample);
loadFileWordsBtn.addEventListener('click', loadFileWords);
enToCnModeBtn.addEventListener('click', () => switchMode(true));
cnToEnModeBtn.addEventListener('click', () => switchMode(false));
nextQuestionBtn.addEventListener('click', nextQuestion);

// 添加发音按钮事件监听器
speakButtonElem.addEventListener('click', () => {
    if (wordList.length > 0 && currentWordIndex >= 0 && isEnToCn) {
        // 在英译中模式下，点击按钮朗读当前英语单词
        speakWord(wordList[currentWordIndex].english);
    } else if (wordList.length > 0 && currentWordIndex >= 0 && !isEnToCn) {
        // 在中译英模式下，点击按钮朗读正确的英语答案
        speakWord(wordList[currentWordIndex].english);
    }
});

// 加载单词
function loadWords() {
    const input = wordInputElem.value.trim();
    if (!input) {
        alert('请输入单词列表！');
        return;
    }
    
    try {
        const lines = input.split('\n');
        wordList = [];
        
        for (const line of lines) {
            if (!line.trim()) continue;
            
            const parts = line.split('=');
            if (parts.length !== 2) {
                throw new Error(`格式错误: ${line}\n请使用"英文=中文"格式！`);
            }
            
            const english = parts[0].trim();
            const chinese = parts[1].trim();
            
            if (!english || !chinese) {
                throw new Error(`格式错误: ${line}\n英文或中文不能为空！`);
            }
            
            wordList.push({ english, chinese });
        }
        
        if (wordList.length === 0) {
            throw new Error('没有有效的单词！');
        }

        wordList = shuffleArray(wordList)
        index = 0
        
        // 保存到本地存储
        localStorage.setItem('wordList', input);
        
        // 显示测验区域
        quizSectionElem.classList.add('active');
        
        // 开始测验
        nextQuestion();
    } catch (error) {
        alert(error.message);
    }
}

function shuffleArray(array) {
    // 避免修改原数组，创建副本（可选）
    const result = [...array]; 
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)); // 生成 [0, i] 的随机索引
        [result[i], result[j]] = [result[j], result[i]]; // ES6 解构交换
    }
    return result;
}

// 清空单词
function clearWords() {
    wordInputElem.value = '';
    quizSectionElem.classList.remove('active');
    wordList = [];
    score = 0;
    totalQuestions = 0;
    wrongWords = []; // 清空错误单词列表
    updateWrongWordsList(); // 更新错误单词列表显示
    updateScore();
}

// 加载示例单词
function loadSample() {
    wordInputElem.value = 'apple=苹果\nbanana=香蕉\ncat=猫\ndog=狗\nelephant=大象\nfrog=青蛙\ngrape=葡萄\nhouse=房子\nice=冰\njacket=夹克';
}

// 切换模式（英译中/中译英）
function switchMode(enToCnMode) {
    isEnToCn = enToCnMode;
    
    if (enToCnMode) {
        enToCnModeBtn.classList.add('active');
        cnToEnModeBtn.classList.remove('active');
    } else {
        enToCnModeBtn.classList.remove('active');
        cnToEnModeBtn.classList.add('active');
    }
    
    if (wordList.length > 0) {
        nextQuestion();
    }
}

// 使用语音合成API朗读单词
function speakWord(word) {
    if ('speechSynthesis' in window) {
        // 创建一个新的SpeechSynthesisUtterance实例
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US'; // 设置语言为英语
        utterance.rate = 0.8; // 设置语速稍慢一点
        
        // 朗读文本
        window.speechSynthesis.speak(utterance);
    }
}

// 生成下一题
function nextQuestion() {
    if (wordList.length === 0) return;
    
    // 随机选择一个单词
    currentWordIndex = Math.floor(Math.random() * wordList.length);
    currentWordIndex = index;
    index++;
    if (currentWordIndex >= wordList.length) {
        index = 1
        currentWordIndex = 0
    }
    const currentWord = wordList[currentWordIndex];
    
    // 根据模式显示问题
    if (isEnToCn) {
        questionWordElem.textContent = currentWord.english;
        // 在英译中模式下自动朗读英语单词
        speakWord(currentWord.english);
    } else {
        questionWordElem.textContent = currentWord.chinese;
    }
    
    // 生成选项
    generateOptions();
}

// 生成选项
function generateOptions() {
    // 清空选项区域
    optionsElem.innerHTML = '';
    
    // 获取正确答案
    const correctWord = wordList[currentWordIndex];
    const correctAnswer = isEnToCn ? correctWord.chinese : correctWord.english;
    
    // 创建选项数组（包含正确答案和3个干扰项）
    const options = [correctAnswer];
    
    // 添加3个不重复的干扰项
    while (options.length < 4) {
        const randomIndex = Math.floor(Math.random() * wordList.length);
        if (randomIndex === currentWordIndex) continue;
        
        const distractorWord = wordList[randomIndex];
        const distractor = isEnToCn ? distractorWord.chinese : distractorWord.english;
        
        // 确保不重复
        if (!options.includes(distractor)) {
            options.push(distractor);
        }
    }
    
    // 打乱选项顺序
    shuffleArray(options);
    currentOptions = options;
    
    // 创建选项元素
    options.forEach((option, index) => {
        const optionElem = document.createElement('div');
        optionElem.className = 'option';
        optionElem.textContent = option;
        optionElem.dataset.index = index;
        
        optionElem.addEventListener('click', () => checkAnswer(option));
        
        optionsElem.appendChild(optionElem);
    });
}

// 检查答案
function checkAnswer(selectedOption) {
    const correctWord = wordList[currentWordIndex];
    const correctAnswer = isEnToCn ? correctWord.chinese : correctWord.english;
    
    // 禁用所有选项
    const optionElems = document.querySelectorAll('.option');
    optionElems.forEach(elem => {
        elem.style.pointerEvents = 'none';
        
        if (elem.textContent === correctAnswer) {
            elem.classList.add('correct');
        }
        
        if (elem.textContent === selectedOption && selectedOption !== correctAnswer) {
            elem.classList.add('incorrect');
        }
    });
    
    // 更新得分
    totalQuestions++;
    if (selectedOption === correctAnswer) {
        score++;
    } else {
        // 添加到错误单词列表
        if (!wrongWords.some(word => word.english === correctWord.english && word.chinese === correctWord.chinese)) {
            wrongWords.push(correctWord);
            updateWrongWordsList(); // 更新错误单词列表显示
        }
    }
    
    updateScore();
    
    // 2秒后自动进入下一题
    setTimeout(() => {
        nextQuestion();
    }, 300);
}

// 更新得分和进度
function updateScore() {
    scoreDisplayElem.textContent = `得分：${score} / ${totalQuestions}`;
    
    // 更新进度条
    if (totalQuestions > 0) {
        const percentage = (score / totalQuestions) * 100;
        progressBarElem.style.width = `${percentage}%`;
    } else {
        progressBarElem.style.width = '0%';
    }
}

// 工具函数：打乱数组
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// 更新错误单词列表
function updateWrongWordsList() {
    const wrongWordsListElem = document.getElementById('wrongWordsList');
    if (!wrongWordsListElem) return;
    
    // 清空列表
    wrongWordsListElem.innerHTML = '';
    
    // 添加标题
    if (wrongWords.length > 0) {
        const titleElem = document.createElement('div');
        titleElem.className = 'wrong-words-title';
        titleElem.textContent = '错误单词列表';
        wrongWordsListElem.appendChild(titleElem);
    }
    
    // 添加每个错误单词
    wrongWords.forEach(word => {
        const wordElem = document.createElement('div');
        wordElem.className = 'wrong-word-item';
        wordElem.textContent = `${word.english}=${word.chinese}`;
        wrongWordsListElem.appendChild(wordElem);
    });
    
    // 如果有错误单词，显示清空按钮
    if (wrongWords.length > 0) {
        const clearBtnContainer = document.createElement('div');
        clearBtnContainer.className = 'wrong-words-clear';
        
        const clearBtn = document.createElement('button');
        clearBtn.textContent = '清空错误列表';
        clearBtn.addEventListener('click', () => {
            wrongWords = [];
            updateWrongWordsList();
        });
        
        clearBtnContainer.appendChild(clearBtn);
        wrongWordsListElem.appendChild(clearBtnContainer);
    }
}

// 加载单词文件列表
async function loadWordFileList() {
    try {
        // 预定义的单词文件列表
        const predefinedFiles = [
            'c1',
            'c2',
            'c3',
            'c4',
            'c5',
            'c1-c5',
            'c6',
            'c7',
            'c8',
            'c9',
            'c10',
            'c6-c10',
            'unit1',
            'unit2',
            'unit3',
            'unit4',
            'unit5',
            'unit6',
            'unit7',
            'unit8',
            '1500',
            '1500-1',
            '1500-2',
            'all',
            'forget'
        ];

        // 清空下拉列表（保留默认选项）
        while (wordFileSelectElem.options.length > 1) {
            wordFileSelectElem.remove(1);
        }
        wordFiles = predefinedFiles;
        
        predefinedFiles.forEach(fileName => {
            // 添加到下拉列表
            const option = document.createElement('option');
            option.value = fileName;
            option.textContent = fileName;
            wordFileSelectElem.appendChild(option);
        });
    } catch (error) {
        console.error('加载单词文件列表失败:', error);
        alert('加载单词文件列表失败: ' + error.message);
    }
}

// 加载选中的单词文件
async function loadFileWords() {
    const selectedFile = wordFileSelectElem.value;
    if (!selectedFile) {
        alert('请选择一个单词文件');
        return;
    }
    
    try {
        const response = await fetch(`word/${selectedFile}`);
        if (!response.ok) {
            throw new Error(`无法加载文件 ${selectedFile}`);
        }
        
        const content = await response.text();
        wordInputElem.value = content;
        loadWords(); // 加载单词到程序中
    } catch (error) {
        console.error('加载单词文件失败:', error);
        alert('加载单词文件失败: ' + error.message);
    }
}

// 初始化
function init() {
    // 从本地存储加载单词列表（如果有）
    const savedWords = localStorage.getItem('wordList');
    if (savedWords) {
        wordInputElem.value = savedWords;
    } else {
        // 默认加载示例单词
        loadSample();
    }
    
    // 初始化错误单词列表
    updateWrongWordsList();
    
    // 加载单词文件列表
    loadWordFileList();
}

// 页面加载完成后初始化
window.addEventListener('load', init);
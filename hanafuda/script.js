// カード構成のデータ
const MONTHS = ['松', '梅', '桜', '藤', '菖蒲', '牡丹', '萩', '芒', '菊', '紅葉', '柳', '桐'];
const TYPES = {
    HIKARI: '光',
    TANE: 'タネ',
    TANZAKU: '短冊',
    KASU: 'カス'
};

const DECK_DATA = [
    { id: 1, month: 1, name: '鶴に松', type: TYPES.HIKARI, symbol: '鶴', picture: 'assets/cards/card_0.jpg' },
    { id: 2, month: 1, name: '赤短', type: TYPES.TANZAKU, symbol: '赤短', picture: 'assets/cards/card_1.jpg' },
    { id: 3, month: 1, name: '松のカス1', type: TYPES.KASU, symbol: '松', picture: 'assets/cards/card_2.jpg' },
    { id: 4, month: 1, name: '松のカス2', type: TYPES.KASU, symbol: '松', picture: 'assets/cards/card_3.jpg' },
    { id: 5, month: 2, name: '鶯に梅', type: TYPES.TANE, symbol: '鶯', picture: 'assets/cards/card_8.jpg' },
    { id: 6, month: 2, name: '赤短', type: TYPES.TANZAKU, symbol: '赤短', picture: 'assets/cards/card_9.jpg' },
    { id: 7, month: 2, name: '梅のカス1', type: TYPES.KASU, symbol: '梅', picture: 'assets/cards/card_10.jpg' },
    { id: 8, month: 2, name: '梅のカス2', type: TYPES.KASU, symbol: '梅', picture: 'assets/cards/card_11.jpg' },
    { id: 9, month: 3, name: '桜に幕', type: TYPES.HIKARI, symbol: '幕', picture: 'assets/cards/card_16.jpg' },
    { id: 10, month: 3, name: '赤短', type: TYPES.TANZAKU, symbol: '赤短', picture: 'assets/cards/card_17.jpg' },
    { id: 11, month: 3, name: '桜のカス1', type: TYPES.KASU, symbol: '桜', picture: 'assets/cards/card_18.jpg' },
    { id: 12, month: 3, name: '桜のカス2', type: TYPES.KASU, symbol: '桜', picture: 'assets/cards/card_19.jpg' },
    { id: 13, month: 4, name: '藤に不如帰', type: TYPES.TANE, symbol: '不如帰', picture: 'assets/cards/card_24.jpg' },
    { id: 14, month: 4, name: '短冊', type: TYPES.TANZAKU, symbol: '短冊', picture: 'assets/cards/card_25.jpg' },
    { id: 15, month: 4, name: '藤のカス1', type: TYPES.KASU, symbol: '藤', picture: 'assets/cards/card_26.jpg' },
    { id: 16, month: 4, name: '藤のカス2', type: TYPES.KASU, symbol: '藤', picture: 'assets/cards/card_27.jpg' },
    { id: 17, month: 5, name: '菖蒲に八橋', type: TYPES.TANE, symbol: '八橋', picture: 'assets/cards/card_32.jpg' },
    { id: 18, month: 5, name: '短冊', type: TYPES.TANZAKU, symbol: '短冊', picture: 'assets/cards/card_33.jpg' },
    { id: 19, month: 5, name: '菖蒲のカス1', type: TYPES.KASU, symbol: '菖蒲', picture: 'assets/cards/card_34.jpg' },
    { id: 20, month: 5, name: '菖蒲のカス2', type: TYPES.KASU, symbol: '菖蒲', picture: 'assets/cards/card_35.jpg' },
    { id: 21, month: 6, name: '牡丹に蝶', type: TYPES.TANE, symbol: '蝶', picture: 'assets/cards/card_40.jpg' },
    { id: 22, month: 6, name: '青短', type: TYPES.TANZAKU, symbol: '青短', picture: 'assets/cards/card_41.jpg' },
    { id: 23, month: 6, name: '牡丹のカス1', type: TYPES.KASU, symbol: '牡丹', picture: 'assets/cards/card_42.jpg' },
    { id: 24, month: 6, name: '牡丹のカス2', type: TYPES.KASU, symbol: '牡丹', picture: 'assets/cards/card_43.jpg' },
    { id: 25, month: 7, name: '萩に猪', type: TYPES.TANE, symbol: '猪', picture: 'assets/cards/card_4.jpg' },
    { id: 26, month: 7, name: '短冊', type: TYPES.TANZAKU, symbol: '短冊', picture: 'assets/cards/card_5.jpg' },
    { id: 27, month: 7, name: '萩のカス1', type: TYPES.KASU, symbol: '萩', picture: 'assets/cards/card_6.jpg' },
    { id: 28, month: 7, name: '萩のカス2', type: TYPES.KASU, symbol: '萩', picture: 'assets/cards/card_7.jpg' },
    { id: 29, month: 8, name: '芒に月', type: TYPES.HIKARI, symbol: '月', picture: 'assets/cards/card_12.jpg' },
    { id: 30, month: 8, name: '芒に雁', type: TYPES.TANE, symbol: '雁', picture: 'assets/cards/card_13.jpg' },
    { id: 31, month: 8, name: '芒のカス1', type: TYPES.KASU, symbol: '芒', picture: 'assets/cards/card_14.jpg' },
    { id: 32, month: 8, name: '芒のカス2', type: TYPES.KASU, symbol: '芒', picture: 'assets/cards/card_15.jpg' },
    { id: 33, month: 9, name: '菊に盃', type: TYPES.TANE, symbol: '盃', picture: 'assets/cards/card_20.jpg' },
    { id: 34, month: 9, name: '青短', type: TYPES.TANZAKU, symbol: '青短', picture: 'assets/cards/card_21.jpg' },
    { id: 35, month: 9, name: '菊のカス1', type: TYPES.KASU, symbol: '菊', picture: 'assets/cards/card_22.jpg' },
    { id: 36, month: 9, name: '菊のカス2', type: TYPES.KASU, symbol: '菊', picture: 'assets/cards/card_23.jpg' },
    { id: 37, month: 10, name: '紅葉に鹿', type: TYPES.TANE, symbol: '鹿', picture: 'assets/cards/card_28.jpg' },
    { id: 38, month: 10, name: '青短', type: TYPES.TANZAKU, symbol: '青短', picture: 'assets/cards/card_29.jpg' },
    { id: 39, month: 10, name: '紅葉のカス1', type: TYPES.KASU, symbol: '紅葉', picture: 'assets/cards/card_30.jpg' },
    { id: 40, month: 10, name: '紅葉のカス2', type: TYPES.KASU, symbol: '紅葉', picture: 'assets/cards/card_31.jpg' },
    { id: 41, month: 11, name: '小野道風', type: TYPES.HIKARI, symbol: '道風', picture: 'assets/cards/card_36.jpg' },
    { id: 42, month: 11, name: '柳に燕', type: TYPES.TANE, symbol: '燕', picture: 'assets/cards/card_37.jpg' },
    { id: 43, month: 11, name: '短冊', type: TYPES.TANZAKU, symbol: '短冊', picture: 'assets/cards/card_38.jpg' },
    { id: 44, month: 11, name: '柳の雷雨', type: TYPES.KASU, symbol: '雷雨', picture: 'assets/cards/card_39.jpg' },
    { id: 45, month: 12, name: '桐に鳳凰', type: TYPES.HIKARI, symbol: '鳳凰', picture: 'assets/cards/card_44.jpg' },
    { id: 46, month: 12, name: '桐のカス1', type: TYPES.KASU, symbol: '桐', picture: 'assets/cards/card_45.jpg' },
    { id: 47, month: 12, name: '桐のカス2', type: TYPES.KASU, symbol: '桐', picture: 'assets/cards/card_46.jpg' },
    { id: 48, month: 12, name: '桐のカス3', type: TYPES.KASU, symbol: '桐', picture: 'assets/cards/card_47.jpg' },
];

let gameState = {
    deck: [],
    field: [],
    userHand: [],
    cpuHand: [],
    userCaptured: [],
    cpuCaptured: [],
    userScore: 0,
    cpuScore: 0,
    userYaku: [],
    cpuYaku: [],
    turn: 'user', // 'user' or 'cpu'
    phase: 'hand', // 'hand' or 'deck' or 'koikoi'
    selectedCard: null
};

// DOM要素の取得
const el = {
    userHand: document.getElementById('user-hand'),
    cpuHand: document.getElementById('cpu-hand'),
    field: document.getElementById('field'),
    userCaptured: document.querySelector('#user-captured .captured-cards'),
    cpuCaptured: document.querySelector('#cpu-captured .captured-cards'),
    userScore: document.getElementById('user-score'),
    cpuScore: document.getElementById('cpu-score'),
    actionMessage: document.getElementById('action-message'),
    overlay: document.getElementById('overlay'),
    choiceModal: document.getElementById('choice-modal'),
    btnKoikoi: document.getElementById('btn-koikoi'),
    btnShobu: document.getElementById('btn-shobu'),
    btnStart: document.getElementById('btn-start'),
    resultText: document.getElementById('result-text'),
    yakuName: document.getElementById('yaku-name')
};

// シャッフル
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// ゲーム初期化
function initGame() {
    gameState.deck = shuffle([...DECK_DATA]);
    gameState.field = [];
    gameState.userHand = [];
    gameState.cpuHand = [];
    gameState.userCaptured = [];
    gameState.cpuCaptured = [];
    gameState.userScore = 0;
    gameState.cpuScore = 0;
    gameState.userYaku = [];
    gameState.cpuYaku = [];
    gameState.turn = 'user';
    gameState.phase = 'hand';

    // 札を配る (場8, 手札各8)
    for (let i = 0; i < 8; i++) {
        gameState.userHand.push(gameState.deck.pop());
        gameState.cpuHand.push(gameState.deck.pop());
        gameState.field.push(gameState.deck.pop());
    }

    renderAll();
    el.overlay.classList.add('hidden');
    showMessage('あなたの番です', 1500);
}

// レンダリング全般
function renderAll() {
    renderCards(gameState.userHand, el.userHand, true, 'hand');
    renderCards(gameState.cpuHand, el.cpuHand, false, 'hand');
    renderCards(gameState.field, el.field, true, 'field');
    renderCards(gameState.userCaptured, el.userCaptured, true, 'captured');
    renderCards(gameState.cpuCaptured, el.cpuCaptured, true, 'captured');
    el.userScore.textContent = gameState.userScore;
    el.cpuScore.textContent = gameState.cpuScore;
}

// カードの描画
function renderCards(cards, container, isFaceUp, type) {
    container.innerHTML = '';
    cards.forEach(cardData => {
        const cardObj = document.createElement('div');
        cardObj.className = `card`;

        if (!isFaceUp) {
            cardObj.classList.add('hidden-card');
            cardObj.textContent = '?';
        } else {
            // スタイル付与
            if (cardData.type === TYPES.HIKARI) cardObj.classList.add('type-hikari');
            if (cardData.type === TYPES.TANE) cardObj.classList.add('type-tane');
            if (cardData.type === TYPES.TANZAKU) cardObj.classList.add('type-tanzaku');

            cardObj.innerHTML = `
                <img src="${cardData.picture}" class="card-image" alt="${cardData.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px; position: absolute; top: 0; left: 0;">
                <div class="month" style="z-index: 10; font-size: 0.6em; background: rgba(0,0,0,0.5); padding: 2px;">${cardData.month}月</div>
                <div class="type" style="z-index: 10; font-size: 0.6em; background: rgba(0,0,0,0.5); padding: 2px;">${cardData.type}</div>
            `;
        }

        // イベント設定
        if (gameState.turn === 'user') {
            if (type === 'hand' && isFaceUp && gameState.phase === 'hand') {
                cardObj.onclick = () => {
                    const hasMatch = gameState.field.some(fc => fc.month === cardData.month);
                    if (gameState.selectedCard && gameState.selectedCard.id === cardData.id) {
                        // すでに選択されている場合は強制的に場に出す
                        processMatch(cardData, null);
                    } else if (!hasMatch) {
                        // ペアがない場合は1クリックで自動的に場に出す
                        processMatch(cardData, null);
                    } else {
                        // ペアがある場合は選択状態にする
                        selectUserCard(cardData);
                    }
                };
            }
            if (type === 'field' && gameState.turn === 'user' && (gameState.phase === 'hand' && gameState.selectedCard || gameState.phase === 'deck' && gameState.currentDrawnCard)) {
                cardObj.onclick = () => {
                    const playedCard = gameState.phase === 'hand' ? gameState.selectedCard : gameState.currentDrawnCard;
                    processMatch(playedCard, cardData);
                };
            }
        }

        // 選択中のカードを強調
        if (gameState.selectedCard && gameState.selectedCard.id === cardData.id) {
            cardObj.classList.add('selected');
        }

        // ペアのヒント表示
        if (gameState.turn === 'user') {
            if (type === 'hand' && isFaceUp) {
                // 自分の手札：場に一致するカードがあれば強調（フェーズを問わず自分の番なら表示）
                const hasMatch = gameState.field.some(fc => fc.month === cardData.month);
                if (hasMatch) cardObj.classList.add('match-glow');
            } else if (gameState.phase === 'hand' && type === 'field' && gameState.selectedCard) {
                // 場札：選択中の手札と一致すれば強調
                if (cardData.month === gameState.selectedCard.month) {
                    cardObj.classList.add('match-glow');
                }
            } else if (gameState.phase === 'deck' && type === 'field' && gameState.currentDrawnCard) {
                // 山札フェーズ：引いたカードと一致する場札を強調
                if (cardData.month === gameState.currentDrawnCard.month) {
                    cardObj.classList.add('match-glow');
                }
            }
        }

        container.appendChild(cardObj);
    });
}

// メッセージ表示
function showMessage(text, ms = 2000) {
    el.actionMessage.textContent = text;
    el.actionMessage.classList.add('show');
    setTimeout(() => {
        el.actionMessage.classList.remove('show');
    }, ms);
}

// --- ゲーム進行ロジック ---

function selectUserCard(cardData) {
    gameState.selectedCard = cardData;
    renderAll();
}

function processMatch(playedCard, targetCard = null) {
    let isMatched = false;
    let turnOwnerCaptured = gameState.turn === 'user' ? gameState.userCaptured : gameState.cpuCaptured;

    // 場札から一致するものを探す
    let matches = gameState.field.filter(c => c.month === playedCard.month);

    if (matches.length > 0) {
        if (matches.length === 3) {
            // 3枚ある場合は全部取れる
            turnOwnerCaptured.push(playedCard, ...matches);
            gameState.field = gameState.field.filter(c => c.month !== playedCard.month);
            showMessage('総取り！', 1000);
            isMatched = true;
        } else if (targetCard && targetCard.month === playedCard.month) {
            turnOwnerCaptured.push(playedCard, targetCard);
            gameState.field = gameState.field.filter(c => c.id !== targetCard.id);
            isMatched = true;
        } else if (!targetCard && matches.length === 1) {
            // 自動マッチ
            turnOwnerCaptured.push(playedCard, matches[0]);
            gameState.field = gameState.field.filter(c => c.id !== matches[0].id);
            isMatched = true;
        } else if (!targetCard && matches.length === 2) {
            // 対象を選ばせる（UIではクリック強制とするのでここはエラー防止）
            showMessage('取る札を選んでください', 1000);
            return;
        }
    } else {
        // マッチしない場合は場に出す
        gameState.field.push(playedCard);
    }

    // 手札から削除
    if (gameState.phase === 'hand') {
        if (gameState.turn === 'user') {
            gameState.userHand = gameState.userHand.filter(c => c.id !== playedCard.id);
        } else {
            gameState.cpuHand = gameState.cpuHand.filter(c => c.id !== playedCard.id);
        }
    }

    gameState.selectedCard = null;
    renderAll();

    // 役チェック（ここでこいこい判定）
    setTimeout(() => {
        checkYaku();
        if (gameState.phase === 'koikoi') return; // モーダル待ち

        if (gameState.phase === 'hand') {
            gameState.phase = 'deck';
            drawFromDeck();
        } else if (gameState.phase === 'deck') {
            endTurn();
        }
    }, 500);
}

function drawFromDeck() {
    if (gameState.deck.length === 0) {
        endTurn();
        return;
    }
    let drawnCard = gameState.deck.pop();
    gameState.currentDrawnCard = drawnCard;
    renderAll(); // 場札を光らせるために再描画

    // 山札から何を引いたか明確にするため、常に拡大表示（7秒間）を行う
    showEnlargedCard(drawnCard, () => {
        processMatch(drawnCard, null);
        // processMatch内でフェーズが進まなかった（複数マッチで選択待ち）場合を除き、drawnCardをクリア
        if (gameState.phase !== 'deck' || !gameState.currentDrawnCard) {
            gameState.currentDrawnCard = null;
        }
    });
}

function showEnlargedCard(cardData, callback) {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.85)';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '9999';
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.3s';

    const title = document.createElement('h2');
    const turnLabel = gameState.turn === 'user' ? 'あなた' : 'CPU';
    title.textContent = `${turnLabel}の引き: ${cardData.name}`;
    title.style.color = '#fff';
    title.style.marginBottom = '20px';
    title.style.fontSize = '2rem';
    title.style.textShadow = '2px 2px 10px rgba(0,0,0,0.8)';

    const cardContainer = document.createElement('div');
    cardContainer.style.width = '240px';
    cardContainer.style.height = '360px';
    cardContainer.style.backgroundColor = 'var(--card-bg)';
    cardContainer.style.border = '4px solid #fff';
    cardContainer.style.borderRadius = '10px';
    cardContainer.style.position = 'relative';
    cardContainer.style.overflow = 'hidden';
    cardContainer.style.boxShadow = '0 10px 40px rgba(0,0,0,0.8)';
    cardContainer.style.transform = 'scale(0.5) translateY(50px)';
    cardContainer.style.transition = 'transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

    // 自分の番で、山札のカードが場札とマッチする場合のみ、黄色く光らせる
    const hasMatch = gameState.field.some(c => c.month === cardData.month);
    if (gameState.turn === 'user' && hasMatch) {
        cardContainer.style.borderColor = '#ffff00';
        cardContainer.style.boxShadow = '0 0 30px #ffff00, 0 10px 40px rgba(0,0,0,0.8)';
        cardContainer.style.animation = 'pulse-yellow 1.5s infinite';
    }

    cardContainer.innerHTML = `
        <img src="${cardData.picture}" alt="${cardData.name}" style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0;">
        <div style="z-index: 10; position: absolute; top: 10px; left: 10px; font-size: 1.2rem; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 5px;">${cardData.month}月</div>
        <div style="z-index: 10; position: absolute; bottom: 10px; right: 10px; font-size: 1.2rem; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 5px;">${cardData.type}</div>
    `;

    const skipHint = document.createElement('p');
    skipHint.textContent = '※画面クリックでスキップできます';
    skipHint.style.color = 'rgba(255,255,255,0.6)';
    skipHint.style.marginTop = '20px';

    overlay.appendChild(title);
    overlay.appendChild(cardContainer);
    overlay.appendChild(skipHint);
    document.body.appendChild(overlay);

    overlay.offsetHeight; // reflow
    overlay.style.opacity = '1';
    cardContainer.style.transform = 'scale(1) translateY(0)';

    let isDone = false;
    const finish = () => {
        if (isDone) return;
        isDone = true;
        overlay.style.opacity = '0';
        cardContainer.style.transform = 'scale(0.8) translateY(-50px)';
        setTimeout(() => {
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
            }
            callback();
        }, 300);
    };

    setTimeout(finish, 7000);
    overlay.addEventListener('click', finish);
}

function endTurn() {
    if (gameState.userHand.length === 0 && gameState.cpuHand.length === 0) {
        endGame('流局（引き分け）', 'お互いに手札がなくなりました', '0点');
        return;
    }

    gameState.turn = gameState.turn === 'user' ? 'cpu' : 'user';
    gameState.phase = 'hand';
    gameState.currentDrawnCard = null;
    gameState.selectedCard = null;
    if (gameState.turn === 'user') {
        showMessage('あなたの番です', 1000);
        renderAll();
    } else {
        showMessage('CPUの番', 1000);
        setTimeout(playCPU, 1500);
    }
}

// CPUの簡易ロジック
function playCPU() {
    let playCard = gameState.cpuHand[0];
    let targetMatch = null;

    // 場と一致するカードを探す
    for (let card of gameState.cpuHand) {
        let fieldMatch = gameState.field.find(c => c.month === card.month);
        if (fieldMatch) {
            playCard = card;
            targetMatch = fieldMatch;
            break;
        }
    }

    // プレイ
    processMatch(playCard, targetMatch);
}

// --- 役の判定 (簡易版) ---
const YAKU_LIST = [
    { name: '五光', type: '光', count: 5, point: 10 },
    { name: '四光', type: '光', count: 4, point: 8 },
    { name: '三光', type: '光', count: 3, point: 5 },
    { name: '猪鹿蝶', type: '猪鹿蝶', count: 3, point: 5 },
    { name: '赤短', type: '赤短', count: 3, point: 5 },
    { name: '青短', type: '青短', count: 3, point: 5 },
    { name: 'タネ', type: 'タネ', count: 5, point: 1 },
    { name: '短冊', type: '短冊', count: 5, point: 1 },
    { name: 'カス', type: 'カス', count: 10, point: 1 }
];

function checkYaku() {
    let captured = gameState.turn === 'user' ? gameState.userCaptured : gameState.cpuCaptured;
    let preYaku = gameState.turn === 'user' ? gameState.userYaku : gameState.cpuYaku;
    let newFound = [];
    let scoreObj = calculateScore(captured);

    scoreObj.yaku.forEach(y => {
        if (!preYaku.includes(y.name)) {
            newFound.push(y);
            preYaku.push(y.name);
        }
    });

    if (gameState.turn === 'user') {
        gameState.userScore = scoreObj.total;
        el.userScore.textContent = gameState.userScore;
    } else {
        gameState.cpuScore = scoreObj.total;
        el.cpuScore.textContent = gameState.cpuScore;
    }

    if (newFound.length > 0) {
        let yakuNames = newFound.map(y => `${y.name}(${y.point}点)`).join(', ');
        if (gameState.turn === 'user') {
            gameState.phase = 'koikoi';
            el.yakuName.textContent = yakuNames;
            el.choiceModal.classList.remove('hidden');
        } else {
            // CPUはとりあえず勝負する（簡易AI）
            showMessage(`CPU: 役完成 ${yakuNames}`, 2000);
            setTimeout(() => {
                // CPUが獲得した全役の一覧を作成
                const allYaku = calculateScore(gameState.cpuCaptured).yaku;
                const detailStr = allYaku.map(y => `${y.name} (${y.point}点)`).join('<br>');
                endGame('CPUの勝ち！', detailStr, `${gameState.cpuScore}点`);
            }, 2500);
        }
    }
}

function calculateScore(cards) {
    let hikari = cards.filter(c => c.type === TYPES.HIKARI);
    let tane = cards.filter(c => c.type === TYPES.TANE);
    let tanzaku = cards.filter(c => c.type === TYPES.TANZAKU);
    let kasu = cards.filter(c => c.type === TYPES.KASU);

    let akatan = tanzaku.filter(c => c.name === '赤短').length >= 3;
    let aotan = tanzaku.filter(c => c.name === '青短').length >= 3;
    let inoshikacho = ['猪', '鹿', '蝶'].every(sym => tane.some(c => c.symbol === sym));
    let hasMichikaze = hikari.some(c => c.name === '小野道風');

    let yaku = [];
    let total = 0;

    if (hikari.length === 5) yaku.push({ name: '五光', point: 10 });
    else if (hikari.length === 4 && hasMichikaze) yaku.push({ name: '雨四光', point: 7 });
    else if (hikari.length === 4) yaku.push({ name: '四光', point: 8 });
    else if (hikari.length === 3 && !hasMichikaze) yaku.push({ name: '三光', point: 5 });

    if (inoshikacho) yaku.push({ name: '猪鹿蝶', point: 5 });
    if (akatan) yaku.push({ name: '赤短', point: 5 });
    if (aotan) yaku.push({ name: '青短', point: 5 });

    if (tane.length >= 5) yaku.push({ name: 'タネ', point: 1 + (tane.length - 5) });
    if (tanzaku.length >= 5) yaku.push({ name: '短冊', point: 1 + (tanzaku.length - 5) });
    if (kasu.length >= 10) yaku.push({ name: 'カス', point: 1 + (kasu.length - 10) });

    yaku.forEach(y => total += y.point);
    return { yaku, total };
}

// ユーザーのアクション
el.btnKoikoi.addEventListener('click', () => {
    el.choiceModal.classList.add('hidden');
    showMessage('こいこい！', 1500);
    gameState.phase = 'hand'; // フェーズを戻す（厳密にはdeckフェーズの途中かもしれないので処理が必要）
    setTimeout(() => {
        // 次の処理へ
        if (gameState.selectedCard === null) {
            gameState.phase = 'deck';
            drawFromDeck();
        } else {
            endTurn();
        }
    }, 1000);
});

el.btnShobu.addEventListener('click', () => {
    el.choiceModal.classList.add('hidden');
    // ユーザーが獲得した全役の一覧を作成
    const allYaku = calculateScore(gameState.userCaptured).yaku;
    const detailStr = allYaku.map(y => `${y.name} (${y.point}点)`).join('<br>');
    endGame('あなたの勝ち！', detailStr, `${gameState.userScore}点`);
});

// 場（背景）をクリックした時に選択中のカードを場に出す（ペアがない時用）
el.field.addEventListener('click', (e) => {
    if (e.target === el.field && gameState.turn === 'user' && gameState.phase === 'hand' && gameState.selectedCard) {
        processMatch(gameState.selectedCard, null);
    }
});

function endGame(title, subtitle = '', points = '') {
    el.resultText.innerHTML = `
        <h2 style="font-size: 2.2rem; margin: 0 0 10px; color: var(--primary-color);">${title}</h2>
        <div style="margin: 20px 0; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 10px;">
            <p style="font-size: 1rem; color: #ccc; margin-bottom: 5px;">成立した役</p>
            <p style="font-size: 1.3rem; color: #fff; line-height: 1.6;">${subtitle}</p>
        </div>
        ${points ? `<p style="font-size: 1rem; color: #ccc; margin-bottom: 5px;">合計得点</p><h3 style="font-size: 2.5rem; margin: 0; color: var(--highlight);">${points}</h3>` : ''}
    `;
    el.resultText.classList.remove('hidden');

    // 勝利時のタイトル（花札こいこい等）を隠して結果を見やすくする
    const gameTitle = el.overlay.querySelector('.game-title');
    const desc = el.overlay.querySelector('.description');
    if (gameTitle) gameTitle.style.display = 'none';
    if (desc) desc.style.display = 'none';

    el.overlay.classList.remove('hidden');
    el.btnStart.textContent = 'もう一度プレイ';
}

el.btnStart.addEventListener('click', () => {
    // リセット時にタイトルを再表示する
    const gameTitle = el.overlay.querySelector('.game-title');
    const desc = el.overlay.querySelector('.description');
    if (gameTitle) gameTitle.style.display = 'block';
    if (desc) desc.style.display = 'block';

    initGame();
});

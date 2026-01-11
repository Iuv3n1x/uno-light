const colors = ['red', 'blue', 'yellow', 'green'];
const values = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

class Card {
    constructor(color, value) {
        this.color = color;
        this.value = value;
    }
}

class Player {
    constructor(name) {
        this.name = name;
        this.cards = [];
    }

    removeCard(card, game) {
        if (game.gameOver) return;
        const index = this.cards.indexOf(card);
        if (index > -1) {
            this.cards.splice(index, 1);
        }

        game.discardPile.discardCard(card);

        game.render.renderDiscardPile(game);
        game.render.renderPlayerHand(game, this);
        game.checkForWin(this.cards, this.name);
    }

    makeMove(game) {
        if (game.gameOver) return;

        setTimeout(() => {
            for (let i = 0; i < this.cards.length; i++) {
                if (game.turn === 'player') return;
                const card = this.cards[i];
                setTimeout(5000);
                if (game.discardPile.topCard.color === card.color || game.discardPile.topCard.value === card.value) {
                    this.removeCard(card, game);
                    game.turn = 'player';
                    return;
                }
            }
            giveCard(game);   
        }, 700);
    }
}

class CardPile {
    constructor() {
        this.cards = [];
    }

    giveCard(randomColor, randomValue) {
        const newCard = new Card(colors[randomColor], values[randomValue]);
        return newCard;
    }
}

class DiscardPile {
    constructor() {
        this.topCard = null;
    }

    discardCard(card) {
        this.topCard = card;
    }
}

class Render {
    renderDiscardPile(game) {
        if (game.gameOver) return;

        const discardPile = document.getElementById('discardPile');
        discardPile.innerHTML = '';

        const unoCard = document.createElement('div');
        unoCard.className = `uno-card ${game.discardPile.topCard.color}`;

        const upperNumber = document.createElement('span');
        upperNumber.className = 'corner top-left';
        upperNumber.textContent = game.discardPile.topCard.value;

        const lowerNumber = document.createElement('span');
        lowerNumber.className = 'corner bottom-right';
        lowerNumber.textContent = game.discardPile.topCard.value;

        const middleNumber = document.createElement('span');
        middleNumber.className = 'center';
        middleNumber.textContent = game.discardPile.topCard.value;

        unoCard.appendChild(upperNumber);
        unoCard.appendChild(lowerNumber);
        unoCard.appendChild(middleNumber);

        discardPile.appendChild(unoCard);
    }

    renderPlayerHand(game, player) {
        if(game.gameOver) return;
        if (player.name === 'player') {
            const playerPile = document.getElementById('playerCards');
            playerPile.innerHTML = '';

            player.cards.forEach(card => {
                const unoCard = document.createElement('div');
                unoCard.className = `uno-card ${card.color}`;

                const upperNumber = document.createElement('span');
                upperNumber.className = 'corner top-left';
                upperNumber.textContent = card.value;

                const lowerNumber = document.createElement('span');
                lowerNumber.className = 'corner bottom-right';
                lowerNumber.textContent = card.value;

                const middleNumber = document.createElement('span');
                middleNumber.className = 'center';
                middleNumber.textContent = card.value;

                unoCard.appendChild(upperNumber);
                unoCard.appendChild(lowerNumber);
                unoCard.appendChild(middleNumber);

                playerPile.appendChild(unoCard);

                unoCard.addEventListener('click', () => {
                    if (game.turn === 'player') {
                        if (card.value === game.discardPile.topCard.value || card.color === game.discardPile.topCard.color) {
                            player.removeCard(card, game);
                            game.turn = 'bot';
                            game.player[1].makeMove(game);
                        }
                    }
                });
            });
        }
        if (player.name === 'bot') {
            const botPile = document.getElementById('botCards');
            botPile.innerHTML = '';

            player.cards.forEach( () => {
                const unoCard = document.createElement('img');
                unoCard.src = './src/backside.svg';

                botPile.appendChild(unoCard);
            });
        }
    }
}

class Game {
    constructor() {
        this.turn = 'player';
        this.gameOver = false;
        this.deck = new CardPile();
        this.discardPile = new DiscardPile();
        this.player = [new Player('player'), new Player('bot')];
        this.render = new Render();
    }

    checkForWin(cards, name) {
        if (this.gameOver) return;

        if (cards.length <= 0) {
            this.gameOver = true;
            document.body.innerHTML = '';
            
            const message = document.createElement('h1');
            message.style.color = '#ffffff';
            message.style.fontFamily = '"Courier New", serif';
            message.style.fontSize = '48px';
            if (name === 'player') {
                name = 'Spieler';
            } else {
                name = 'Computer'
            }
            message.textContent = `${name} hat gewonnen!`;

            document.body.appendChild(message);
        }
    }
}

function setFirstCard(game) {
    let randomColor = Math.floor(Math.random() * colors.length);
    let randomValue = Math.floor(Math.random() * values.length);

    let firstCard = game.deck.giveCard(randomColor, randomValue);
    game.discardPile.discardCard(firstCard);
    game.render.renderDiscardPile(game);
}

function giveFirstCards(game, many) {
    for (let i = 0; i < game.player.length; i++) {
        game.player[i].cards = [];
        for (let j = 0; j < many; j++) {
            let randomColor = Math.floor(Math.random() * colors.length);
            let randomValue = Math.floor(Math.random() * values.length);

            let newCard = game.deck.giveCard(randomColor, randomValue);
            game.player[i].cards.push(newCard);
        }
        game.render.renderPlayerHand(game, game.player[i]);
    }
}

function giveCard(game) {
    let randomColor = Math.floor(Math.random() * colors.length);
    let randomValue = Math.floor(Math.random() * values.length);

    let newCard = game.deck.giveCard(randomColor, randomValue);

    if (game.turn === 'player') {
        game.player[0].cards.push(newCard);

        game.render.renderPlayerHand(game, game.player[0]);
        game.turn = 'bot';
        game.player[1].makeMove(game);
    }
    else if (game.turn === 'bot') {
        game.player[1].cards.push(newCard);

        game.render.renderPlayerHand(game, game.player[1]);
        game.turn = 'player';
    }
}

function gameLoop() {
    const uno = new Game();
    if (uno.gameOver) return;

    setFirstCard(uno);
    giveFirstCards(uno, 3);

    const cardPileIMG = document.getElementById('cardPileIMG');
    cardPileIMG.addEventListener('click', () => {
        if (uno.turn === 'player') {
            giveCard(uno);
        }
    });
}
gameLoop();
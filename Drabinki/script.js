const inputsContainer = document.getElementById('players-inputs-container');
const addPlayerBtn = document.getElementById('add-player-btn');
const generateBtn = document.getElementById('generate-btn');
const bracketContainer = document.getElementById('bracket-container');
const winnerBox = document.getElementById('winner-announcement');
const winnerNameSpan = document.getElementById('winner-name');

let tournamentState = [];
let champion = null;


function createPlayerInput() {
    const group = document.createElement('div');
    group.className = 'input-group';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'player-input';
    input.placeholder = `Gracz ${document.querySelectorAll('.player-input').length + 1}`;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.innerHTML = '&times;';
    removeBtn.onclick = () => group.remove();

    group.appendChild(input);
    group.appendChild(removeBtn);
    return group;
}

addPlayerBtn.addEventListener('click', () => {
    inputsContainer.appendChild(createPlayerInput());
    inputsContainer.scrollTop = inputsContainer.scrollHeight;
});

generateBtn.addEventListener('click', () => {
    const players = Array.from(document.querySelectorAll('.player-input'))
        .map(input => input.value.trim())
        .filter(name => name !== '');

    if (players.length < 2) {
        alert('Podaj co najmniej 2 graczy!');
        return;
    }

    champion = null;
    winnerBox.classList.add('hidden');
    

    const nextPower = Math.pow(2, Math.ceil(Math.log2(players.length)));
    while (players.length < nextPower) {
        players.push('BYE');
    }

    initTournament(players);
    renderBracket();
});

function initTournament(players) {
    tournamentState = [];
    const numRounds = Math.log2(players.length);

    let roundOne = [];
    for (let i = 0; i < players.length; i += 2) {
        roundOne.push([players[i], players[i + 1]]);
    }
    tournamentState.push(roundOne);

    for (let i = 1; i < numRounds; i++) {
        let nextRound = [];
        for (let j = 0; j < players.length / Math.pow(2, i + 1); j++) {
            nextRound.push([null, null]);
        }
        tournamentState.push(nextRound);
    }
}

function advancePlayer(roundIndex, matchIndex, playerIndex, playerName) {
    if (!playerName || playerName === 'BYE' || champion) return;

    if (roundIndex === tournamentState.length - 1) {
        champion = playerName;
        winnerNameSpan.textContent = playerName;
        winnerBox.classList.remove('hidden');
    } else {
        const nextRoundIndex = roundIndex + 1;
        const nextMatchIndex = Math.floor(matchIndex / 2);
        const slotIndex = matchIndex % 2;
        tournamentState[nextRoundIndex][nextMatchIndex][slotIndex] = playerName;
    }
    renderBracket();
}

function renderBracket() {
    bracketContainer.innerHTML = '';
    tournamentState.forEach((round, roundIndex) => {
        const roundDiv = document.createElement('div');
        roundDiv.className = 'round';

        round.forEach((match, matchIndex) => {
            const matchDiv = document.createElement('div');
            matchDiv.className = 'match';

            match.forEach((player, playerIndex) => {
                const playerDiv = document.createElement('div');
                playerDiv.className = 'player';
                
                if (!player) {
                    playerDiv.textContent = 'TBD';
                    playerDiv.classList.add('empty');
                } else if (player === 'BYE') {
                    playerDiv.textContent = 'Wolny los';
                    playerDiv.classList.add('empty');
                } else {
                    playerDiv.textContent = player;
                    if (tournamentState[roundIndex + 1] && 
                        tournamentState[roundIndex + 1][Math.floor(matchIndex / 2)].includes(player)) {
                        playerDiv.classList.add('advanced');
                    }
                    if (player === champion) playerDiv.classList.add('winner-final');
                }

                playerDiv.onclick = () => advancePlayer(roundIndex, matchIndex, playerIndex, player);
                matchDiv.appendChild(playerDiv);
            });
            roundDiv.appendChild(matchDiv);
        });
        bracketContainer.appendChild(roundDiv);
    });
}
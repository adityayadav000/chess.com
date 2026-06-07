
const socket=io();
const chess=new Chess();
const boardElement=document.querySelector(".chessboard");
const resultBox = document.getElementById("gameResult");


let draggedPiece= null;
let sourceSquare= null;
let playerRole= null;

socket.on("playerRole", function(role){
    playerRole = role;

    console.log("My role:", role);

    renderBoard();
});

const renderBoard=function(){
    
    let board = chess.board();

    if(playerRole === "b"){
        board = [...board].reverse();
    }

    boardElement.innerHTML="";
    

    board.forEach((row, rowIndex) => {

        const displayRow =
            playerRole === "b"
                ? [...row].reverse()
                : row;

        displayRow.forEach((square, colIndex) => {

            const squareElement = document.createElement("div");

            squareElement.addEventListener("dragover", function(e){
             e.preventDefault();
});

            squareElement.classList.add("square");

            if ((rowIndex + colIndex) % 2 === 0) {
                squareElement.classList.add("light");
            } else {
                squareElement.classList.add("dark");
            }


            squareElement.addEventListener("drop", function(){

    const targetSquare = {
       row: playerRole === "b" ? 7 - rowIndex : rowIndex,
    col: playerRole === "b" ? 7 - colIndex : colIndex
    };

    const move = {
    from: squareToNotation(
        sourceSquare.row,
        sourceSquare.col
    ),
    to: squareToNotation(
        targetSquare.row,
        targetSquare.col
    )
};

console.log(move);

socket.emit("move", move);
});


            if (square) {
                squareElement.textContent =
                   getPieceUnicode(square);

                   squareElement.draggable =
    (playerRole === "w" && square.color === "w") ||
    (playerRole === "b" && square.color === "b");

                   squareElement.addEventListener("dragstart", function () {

        draggedPiece = square;

        sourceSquare = {
       row: playerRole === "b" ? 7 - rowIndex : rowIndex,
    col: playerRole === "b" ? 7 - colIndex : colIndex
    };

    console.log("Dragging:", draggedPiece);
    console.log("From:", sourceSquare);
});


            }

            boardElement.appendChild(squareElement);
        });
    });
}



const handleMove=function(){};
const getPieceUnicode=function(piece){
    const pieces = {
        wp: "♙",
        wr: "♖",
        wn: "♘",
        wb: "♗",
        wq: "♕",
        wk: "♔",

        bp: "♟",
        br: "♜",
        bn: "♞",
        bb: "♝",
        bq: "♛",
        bk: "♚"
    };

    return pieces[piece.color + piece.type];

    
    
};

function squareToNotation(row, col){
    const files = "abcdefgh";
    return files[col] + (8 - row);
}

socket.on("boardState", function(fen){
    chess.load(fen);
    console.log("received FEN:", fen);
    renderBoard();
})



socket.on("check", function(){
    console.log("CHECK!");
});

socket.on("gameOver", function(data){

    resultBox.classList.remove("hidden");

    resultBox.innerHTML = `
    <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrrGBFbH53HD75SGGZVzynZb5cybnOmhSR1VBMtWHIDaQfoa1ucSgmyEImZlQjj-f3WkWHh4sUXTq5O_93unagProy63BzhTTTADeTgcaS&s=10" class="result-image">
        <h2>${data.winner} Wins! 🏆</h2>
        `;

});

    socket.on("gameDraw", function(){

    resultBox.classList.remove("hidden");

    resultBox.textContent =
        "Draw 🤝";

});

renderBoard();

const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

const rooms = {}; // roomId -> array di connessioni (massimo 2)

function generateRoomId() {
    let id;
    do { id = Math.random().toString(36).substring(2, 6).toUpperCase(); } while (rooms[id]);
    return id;
}

wss.on('connection', function connection(ws) {
    ws.roomId = null;
    ws.on('message', function incoming(message) {
        const str = message.toString();
        
        if (str === 'CREATE_ROOM') {
            const id = generateRoomId();
            rooms[id] = [ws];
            ws.roomId = id;
            ws.send(`ROOM_CREATED|${id}`);
            console.log(`[LOBBY] Room created: ${id}`);
            return;
        }

        if (str.startsWith('JOIN_ROOM|')) {
            const id = str.split('|')[1];
            if (rooms[id] && rooms[id].length === 1) {
                rooms[id].push(ws);
                ws.roomId = id;
                ws.send('ROOM_JOINED');
                // Avvisa l'host che qualcuno è entrato
                rooms[id][0].send('JOIN|HELLO');
                console.log(`[LOBBY] Player joined room: ${id}`);
            } else {
                ws.send('ERROR|Stanza piena o inesistente');
            }
            return;
        }

        // Se riceve un messaggio di gameplay, lo inoltra all'altro giocatore nella stanza
        if (ws.roomId && rooms[ws.roomId]) {
            const room = rooms[ws.roomId];
            const other = room.find(client => client !== ws);
            if (other && other.readyState === WebSocket.OPEN) {
                other.send(str);
            }
        }
    });

    ws.on('close', () => {
        if (ws.roomId && rooms[ws.roomId]) {
            const room = rooms[ws.roomId];
            const other = room.find(client => client !== ws);
            if (other && other.readyState === WebSocket.OPEN) {
                other.send('PEER_DISCONNECTED');
            }
            console.log(`[LOBBY] Room destroyed: ${ws.roomId}`);
            delete rooms[ws.roomId];
        }
    });
});

console.log("WebSocket Relay Server started on port " + (process.env.PORT || 8080));

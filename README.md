# WebSocket relay server for two-player games

![Node.js](https://img.shields.io/badge/Node.js-WebSocket-339933)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A tiny Node.js server that connects two players through a private room. One creates the room and gets a code of four characters, the other joins with the code, and from then on every message goes from one to the other. The server does not know the rules of the game, so any two-player game can use it.

It was written for the duel of [Dread Light](https://github.com/tiadiff/dread-light), a retro FPS in C#.

## Run it

You need [Node.js](https://nodejs.org).

```sh
git clone https://github.com/tiadiff/3dengine-server.git
cd 3dengine-server
npm install
npm start
```

The server listens on port 8080, or on the one in the `PORT` environment variable, as most hosting services expect.

To play Dread Light through it, set the address before starting the game:

```powershell
$env:DREADLIGHT_RELAY_URL = 'ws://192.168.1.20:8080'
.\3dengine.exe
```

## Protocol

Every message is a line of text.

| From | Message | Meaning |
| :--- | :--- | :--- |
| Client | `CREATE_ROOM` | Create a room |
| Server | `ROOM_CREATED\|8G2V` | The room is ready, with its code |
| Client | `JOIN_ROOM\|8G2V` | Enter a room |
| Server | `ROOM_JOINED` | To the player who has joined |
| Server | `JOIN\|HELLO` | To the player who was waiting |
| Server | `ERROR\|...` | The room is full or does not exist |
| Client | anything else | Sent as it is to the other player |
| Server | `PEER_DISCONNECTED` | The other player has left, and the room is closed |

## Good to know

- A room has two players and disappears when one of them leaves.
- There are no accounts, no encryption and no limits on the traffic. A room code keeps strangers out by chance, not by security. On the internet, put the server behind a proxy with TLS and use `wss://`.
- Rooms are kept in memory: a restart closes them all.

## License

[MIT](LICENSE)

*Silence is golden.*

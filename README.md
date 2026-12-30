[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/buliang8420/aurora-curl/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/buliang8420/aurora-curl/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

# Aurora Curl

Play four ends of curling against Aurora on a desktop browser. Each team throws eight stones per end. The higher total after four ends wins, and equal totals finish in a tie.

## Start a match

Open `game/index.html` directly to play offline. For a local server, use Node.js 22.18 or newer and run this command from the project directory.

```sh
node serve.ts
```

Open [localhost:8080](http://localhost:8080) and start the match. Aurora throws first. Watch where the stone stops, then use the preview line to plan your reply.

## Throw a stone

1. **Call your shot.** Press **1** for a draw into the rings, **2** for a guard that blocks a lane, or **3** for a takeout to knock another stone away. The preview shows your call and Aurora comments below the scoreboard. Each end starts on Draw. The call leaves aim, power and curl in your hands.
2. **Aim with the mouse.** Move sideways to change the starting line. Use **A / D** or **← / →** to adjust curl. You can still aim while charging.
3. **Hold the left mouse button** to fill the power meter. Release to deliver the stone. Full power takes about two seconds.
4. **Sweep** by holding **Space** or moving the mouse quickly while your stone travels. Sweeping helps it travel farther and curl less. Ease off if you need more bend.

Press **H** for help or **Esc** to close it. Click the music note to toggle sound.

## Read the ice and score

The rings form the **house**. The small target at its center is the **button**. Only stones touching or inside the house can score. The team closest to the button earns one point for each stone closer than the opponent’s best. If neither team has a stone in the house or the closest distances tie, the end is blank.

The **hammer** ♦ gives a team the last throw of an end. You start with it. After a scoring end, the other team gets the hammer. A blank end leaves it with the current holder.

- **Hog line** — Your stone must finish fully beyond the far hog line unless it hit another stone.
- **Free guard zone (FGZ)** — The badge marks the first five throws of each end, counting both teams together. Opposing stones between the hog line and the tee line through the button, outside the house, are protected. In Aurora Curl, even a glancing hit on a protected guard costs you the throw. The game removes your stone and restores the previous positions. From throw six onward, you can take out guards.

## Build a bundle

The build uses Node.js and the included Makefun library. No package installation is needed. From the project directory, choose a fresh output directory and run the build.

```sh
out=$(mktemp -d)
MAKEFUN_OUTPUT_DIR="$out" node main.ts
```

The build checks that `game/index.html` is a regular file of at least 1 KiB, copies `game/` and `screenshots/`, then generates `dossier.json`. Open `$out/game/index.html` to play the packaged copy. If you omit `MAKEFUN_OUTPUT_DIR`, the build writes to `/output`.

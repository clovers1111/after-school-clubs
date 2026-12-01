# after-school-clubs

This is the GitHub repo for our group to track changes to our final project for CS405G.

# Diagram

![ER Diagram](./club_er.svg)

## Installations and Setup

1. Install required Python packages:

```sh
python -m pip install -r requirements.txt
```

2. Download node js at https://nodejs.org/en/download.

3. In a terminal in the frontend directory, run:

```sh
npm install
```

4. Update backend/config.ini with your database credentials.

5. Open your VM directly and run the code in backend/example.sql.

Optional: also run backend/test-data.sql in the VM for preset data.

### If you are making changes

Run this command from the repo root so that you can put your username and password in config.ini without git recognizing the changes and risk committing them.

```sh
git update-index --skip-worktree .\backend\config.ini
```

## Running

1. In a Windows terminal, open the SSH tunnel and leave it running. Replace `YOUR_SSH_USERNAME` with your Rose login, and enter your SSH password when prompted.

```sh
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:3307:mysql.cs.uky.edu:3306 YOUR_SSH_USERNAME@rose.cs.uky.edu
```

2. In a second terminal, run Flask from the repo root. In `backend/config.ini`, use `host = 127.0.0.1` and `port = 3307` with your MySQL credentials and database name. Flask listens on port `5050`.

```sh
python -B .\backend\app\main.py
```

3. In a third terminal, run `ng serve` from the `frontend` directory. If `ng` is unavailable on your PATH, use `npm.cmd start` from the same directory.

```sh
cd .\frontend
ng serve
```

Open http://localhost:4200.

4. In a separate terminal, test Flask and MySQL. The first command should return `404 Not Found`, which confirms Flask is reachable without querying MySQL. The second should return `200 OK` with JSON if Flask can query MySQL.

```sh
curl.exe --noproxy "*" -i --connect-timeout 3 http://127.0.0.1:5050/
curl.exe --noproxy "*" -i --max-time 15 "http://127.0.0.1:5050/v1/clubs?year=2026"
```
const { useState, useEffect, useRef, useCallback } = React;

const API_URL = 'http://localhost:8080/api/users';

function App() {
    const [user, setUser] = useState(null);

    if (!user) {
        return <Login setUser={setUser} />;
    }

    return <Game user={user} setUser={setUser} />;
}

function Login({ setUser }) {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username.trim()) return;
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_URL}/${username}`, {
                method: 'POST',
            });
            if (!response.ok) throw new Error('Failed to login');
            const data = await response.json();
            setUser(data);
        } catch (err) {
            setError('Could not connect to the server. Make sure the backend is running.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <h1>Neon Catcher</h1>
            <form className="login-form" onSubmit={handleLogin}>
                <input 
                    type="text" 
                    placeholder="Enter Username..." 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    autoFocus
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Connecting...' : 'Start Game'}
                </button>
                {error && <p style={{color: '#ff0055'}}>{error}</p>}
            </form>
        </div>
    );
}

function Game({ user, setUser }) {
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [gameOver, setGameOver] = useState(false);
    const [leaderboard, setLeaderboard] = useState([]);
    const [paddleX, setPaddleX] = useState(300);
    const [balls, setBalls] = useState([]);
    
    const gameAreaRef = useRef(null);
    const requestRef = useRef();
    const lastSpawnRef = useRef(0);
    
    const fetchLeaderboard = async () => {
        try {
            const res = await fetch(`${API_URL}/leaderboard`);
            const data = await res.json();
            setLeaderboard(data);
        } catch (e) {
            console.error(e);
        }
    };

    const saveScore = async (finalScore) => {
        try {
            const res = await fetch(`${API_URL}/${user.username}/score`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalScore)
            });
            const data = await res.json();
            setUser(data); // update high score if changed
            fetchLeaderboard();
        } catch (e) {
            console.error(e);
        }
    };

    const handleMouseMove = (e) => {
        if (gameOver || !gameAreaRef.current) return;
        const rect = gameAreaRef.current.getBoundingClientRect();
        let x = e.clientX - rect.left;
        x = Math.max(50, Math.min(rect.width - 50, x));
        setPaddleX(x);
    };

    const startGame = () => {
        setScore(0);
        setLives(3);
        setBalls([]);
        setGameOver(false);
    };

    const updateGame = useCallback((time) => {
        if (gameOver) return;

        // Spawn ball
        if (time - lastSpawnRef.current > Math.max(500, 2000 - score * 50)) {
            const newBall = {
                id: Math.random().toString(36).substr(2, 9),
                x: Math.random() * (gameAreaRef.current?.getBoundingClientRect().width - 20) + 10,
                y: 0,
                speed: 3 + score * 0.2
            };
            setBalls(prev => [...prev, newBall]);
            lastSpawnRef.current = time;
        }

        setBalls(prevBalls => {
            let newBalls = [];
            let missed = 0;
            let caught = 0;

            prevBalls.forEach(ball => {
                const nextY = ball.y + ball.speed;
                // Collision detection
                if (nextY > 465 && nextY < 485 && Math.abs(ball.x - paddleX) < 60) {
                    caught++;
                } else if (nextY > 500) {
                    missed++;
                } else {
                    newBalls.push({ ...ball, y: nextY });
                }
            });

            if (caught > 0) {
                setScore(s => s + caught * 10);
            }
            if (missed > 0) {
                setLives(l => {
                    const nextLives = l - missed;
                    if (nextLives <= 0) {
                        setGameOver(true);
                    }
                    return nextLives;
                });
            }
            return newBalls;
        });

        requestRef.current = requestAnimationFrame(updateGame);
    }, [gameOver, paddleX, score]);

    useEffect(() => {
        if (gameOver) {
            saveScore(score);
            cancelAnimationFrame(requestRef.current);
        } else {
            requestRef.current = requestAnimationFrame(updateGame);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [gameOver, updateGame]);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    return (
        <div className="app-container" style={{maxWidth: '800px'}}>
            <div className="game-header">
                <div>Player: {user.username}</div>
                <div>Score: {score}</div>
                <div>Lives: {'❤️'.repeat(Math.max(0, lives))}</div>
                <div>High Score: {user.highScore}</div>
            </div>
            
            <div 
                className="game-area" 
                ref={gameAreaRef} 
                onMouseMove={handleMouseMove}
                onTouchMove={(e) => {
                    if (gameOver || !gameAreaRef.current) return;
                    const rect = gameAreaRef.current.getBoundingClientRect();
                    let x = e.touches[0].clientX - rect.left;
                    x = Math.max(50, Math.min(rect.width - 50, x));
                    setPaddleX(x);
                }}
            >
                {balls.map(ball => (
                    <div 
                        key={ball.id} 
                        className="ball" 
                        style={{ left: ball.x, top: ball.y }} 
                    />
                ))}
                
                <div 
                    className="paddle" 
                    style={{ left: paddleX }} 
                />

                {gameOver && (
                    <div className="game-over">
                        <h2>GAME OVER</h2>
                        <p>Final Score: {score}</p>
                        <button onClick={startGame}>Play Again</button>
                        
                        <div className="leaderboard">
                            <h3 style={{color: '#66fcf1'}}>Top Players</h3>
                            {leaderboard.map((lbUser, idx) => (
                                <div key={lbUser.username} className="leaderboard-item">
                                    <span>{idx + 1}. {lbUser.username}</span>
                                    <span>{lbUser.highScore}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
